const fs = require('node:fs/promises')
const path = require('node:path')
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const multer = require('multer')
const jwt = require('jsonwebtoken')
const { createConfig } = require('./config')
const { DataStore } = require('./dataStore')

function parseBoolean(value) {
  return value === true || value === 'true'
}

function createToken(user, config) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      email: user.email,
      name: user.name,
    },
    config.jwtSecret,
    { expiresIn: '7d' },
  )
}

function createApp(options = {}) {
  const config = createConfig(options)
  const app = express()
  const store = new DataStore(config)
  const upload = multer({
    dest: config.uploadsDir,
    limits: {
      fileSize: 5 * 1024 * 1024,
    },
    fileFilter: (req, file, cb) => {
      if (!file.mimetype.startsWith('image/')) {
        cb(new Error('Only image uploads are allowed'))
        return
      }

      cb(null, true)
    },
  })

  app.locals.store = store
  app.locals.config = config

  const ready = (async () => {
    await fs.mkdir(config.uploadsDir, { recursive: true })
    await store.ready
  })()

  const authenticate = async (req, res, next) => {
    try {
      await ready
      const header = req.headers.authorization || ''
      const token = header.startsWith('Bearer ') ? header.slice(7) : ''

      if (!token) {
        return res.status(401).json({ message: 'Authentication required' })
      }

      const payload = jwt.verify(token, config.jwtSecret)
      const user = await store.getUserById(payload.sub)

      if (!user) {
        return res.status(401).json({ message: 'User not found' })
      }

      req.user = user
      return next()
    } catch (error) {
      return res.status(401).json({ message: 'Invalid or expired token' })
    }
  }

  const requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' })
    }

    return next()
  }

  const validateProductPayload = (payload) => {
    if (!payload.name || !payload.description || !payload.category) {
      return 'Name, description, and category are required'
    }

    if (Number.isNaN(Number(payload.price)) || Number(payload.price) <= 0) {
      return 'Price must be a positive number'
    }

    if (Number.isNaN(Number(payload.stock)) || Number(payload.stock) < 0) {
      return 'Stock must be zero or a positive number'
    }

    return null
  }

  app.use(helmet())
  app.use(
    cors({
      origin: true,
      credentials: true,
    }),
  )
  app.use(express.json())
  app.use(morgan('dev'))
  app.use('/uploads', express.static(config.uploadsDir))

  app.get('/', async (req, res) => {
    await ready
    res.status(200).json({
      name: 'Capstone Commerce API',
      status: 'ok',
      docs: {
        health: '/health',
        auth: '/api/auth/login',
        products: '/api/products',
        cart: '/api/cart',
      },
    })
  })

  app.get('/health', async (req, res) => {
    await ready
    res.status(200).json({ status: 'ok', mode: store.mode })
  })

  app.get('/api/meta', async (req, res) => {
    await ready
    const categories = await store.getCategories()
    res.json({
      categories,
      featuredSortOptions: [
        { value: 'featured', label: 'Featured' },
        { value: 'newest', label: 'Newest' },
        { value: 'price_asc', label: 'Price: Low to High' },
        { value: 'price_desc', label: 'Price: High to Low' },
        { value: 'rating_desc', label: 'Top Rated' },
        { value: 'name_asc', label: 'Name: A to Z' },
      ],
      testAccounts: [
        { role: 'admin', email: 'admin@example.com', password: 'Admin123!' },
        { role: 'customer', email: 'customer@example.com', password: 'Customer123!' },
      ],
    })
  })

  app.post('/api/auth/register', async (req, res) => {
    await ready

    const { name, email, password } = req.body || {}
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' })
    }

    try {
      const user = await store.registerUser({
        name: String(name).trim(),
        email: String(email).trim().toLowerCase(),
        password: String(password),
      })
      const token = createToken(user, config)
      return res.status(201).json({ user, token })
    } catch (error) {
      return res.status(409).json({ message: error.message })
    }
  })

  app.post('/api/auth/login', async (req, res) => {
    await ready

    const { email, password } = req.body || {}
    const user = await store.authenticateUser(
      String(email || '').trim().toLowerCase(),
      String(password || ''),
    )

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    return res.json({
      user,
      token: createToken(user, config),
    })
  })

  app.get('/api/auth/me', authenticate, async (req, res) => {
    res.json({ user: store.sanitizeUser(req.user) })
  })

  app.get('/api/products', async (req, res) => {
    await ready
    const result = await store.listProducts(req.query || {})
    res.json(result)
  })

  app.get('/api/products/:productId', async (req, res) => {
    await ready
    const product = await store.getProductById(req.params.productId)

    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }

    return res.json({ product })
  })

  app.get('/api/cart', authenticate, async (req, res) => {
    const cart = await store.getCart(req.user.id)
    res.json(cart)
  })

  app.post('/api/cart/items', authenticate, async (req, res) => {
    try {
      const cart = await store.addCartItem(
        req.user.id,
        req.body.productId,
        Number(req.body.quantity) || 1,
      )
      return res.status(201).json(cart)
    } catch (error) {
      return res.status(404).json({ message: error.message })
    }
  })

  app.patch('/api/cart/items/:itemId', authenticate, async (req, res) => {
    const cart = await store.updateCartItem(
      req.user.id,
      req.params.itemId,
      Number(req.body.quantity) || 1,
    )

    if (!cart) {
      return res.status(404).json({ message: 'Cart item not found' })
    }

    res.json(cart)
  })

  app.delete('/api/cart/items/:itemId', authenticate, async (req, res) => {
    const cart = await store.removeCartItem(req.user.id, req.params.itemId)

    if (!cart) {
      return res.status(404).json({ message: 'Cart item not found' })
    }

    res.json(cart)
  })

  app.delete('/api/cart/items', authenticate, async (req, res) => {
    const cart = await store.clearCart(req.user.id)
    res.json(cart)
  })

  app.get('/api/admin/summary', authenticate, requireAdmin, async (req, res) => {
    const summary = await store.getDashboardSummary()
    res.json(summary)
  })

  app.post(
    '/api/admin/products',
    authenticate,
    requireAdmin,
    upload.single('image'),
    async (req, res) => {
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.imageUrl
      const payload = {
        ...req.body,
        imageUrl,
        featured: parseBoolean(req.body.featured),
        rating: req.body.rating ? Number(req.body.rating) : 4.5,
      }

      const validationError = validateProductPayload(payload)
      if (validationError) {
        return res.status(400).json({ message: validationError })
      }

      const product = await store.createProduct(payload)
      return res.status(201).json({ product })
    },
  )

  app.put(
    '/api/admin/products/:productId',
    authenticate,
    requireAdmin,
    upload.single('image'),
    async (req, res) => {
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.imageUrl
      const payload = {
        ...req.body,
        imageUrl: imageUrl || undefined,
        featured:
          req.body.featured === undefined ? undefined : parseBoolean(req.body.featured),
        rating: req.body.rating === undefined ? undefined : Number(req.body.rating),
      }

      const product = await store.updateProduct(req.params.productId, payload)
      if (!product) {
        return res.status(404).json({ message: 'Product not found' })
      }

      return res.json({ product })
    },
  )

  app.delete('/api/admin/products/:productId', authenticate, requireAdmin, async (req, res) => {
    const deleted = await store.deleteProduct(req.params.productId)
    if (!deleted) {
      return res.status(404).json({ message: 'Product not found' })
    }

    res.status(204).send()
  })

  app.use((error, req, res, next) => {
    res.status(500).json({
      message: error.message || 'Unexpected server error',
    })
  })

  app.ready = ready
  app.createToken = (user) => createToken(user, config)

  return app
}

module.exports = {
  createApp,
}
