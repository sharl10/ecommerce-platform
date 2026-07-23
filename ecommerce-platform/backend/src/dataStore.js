const fs = require('node:fs/promises')
const path = require('node:path')
const crypto = require('node:crypto')
const bcrypt = require('bcrypt')
const mysql = require('mysql2/promise')
const { buildSeedData } = require('./seed')
const {
  normalizeProducts,
  filterProducts,
  paginateProducts,
  sortProducts,
} = require('./utils/productUtils')
const { summarizeCart } = require('./utils/cartUtils')

class DataStore {
  constructor(config) {
    this.config = config
    this.mode = config.dbHost ? 'mysql' : 'file'
    this.state = {
      users: [],
      products: [],
      cartItems: [],
    }
    this.pool = null
    this.ready = this.initialize()
  }

  async initialize() {
    if (this.mode === 'mysql') {
      try {
        await this.initializeMySql()
        return
      } catch (error) {
        this.mode = 'file'
      }
    }

    await this.initializeFileStore()
  }

  async initializeFileStore() {
    await fs.mkdir(path.dirname(this.config.dataFile), { recursive: true })

    try {
      const raw = await fs.readFile(this.config.dataFile, 'utf8')
      const parsed = JSON.parse(raw)
      this.state = {
        users: parsed.users || [],
        products: parsed.products || [],
        cartItems: parsed.cartItems || [],
      }
    } catch (error) {
      this.state = await buildSeedData()
      await this.persistFileStore()
    }
  }

  async persistFileStore() {
    await fs.writeFile(this.config.dataFile, JSON.stringify(this.state, null, 2))
  }

  async initializeMySql() {
    this.pool = await mysql.createPool({
      host: this.config.dbHost,
      port: this.config.dbPort,
      database: this.config.dbName,
      user: this.config.dbUser,
      password: this.config.dbPassword,
      waitForConnections: true,
      connectionLimit: 10,
    })

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(160) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL,
        created_at DATETIME NOT NULL
      )
    `)

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(160) NOT NULL,
        description TEXT NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        category VARCHAR(80) NOT NULL,
        stock INT NOT NULL,
        image_url TEXT NOT NULL,
        featured TINYINT(1) NOT NULL DEFAULT 0,
        rating DECIMAL(3, 2) NOT NULL DEFAULT 4.0,
        created_at DATETIME NOT NULL
      )
    `)

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS cart_items (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL,
        product_id VARCHAR(64) NOT NULL,
        quantity INT NOT NULL,
        created_at DATETIME NOT NULL,
        CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `)

    const [userRows] = await this.pool.query('SELECT COUNT(*) AS count FROM users')
    if (userRows[0].count === 0) {
      const seed = await buildSeedData()

      for (const user of seed.users) {
        await this.pool.query(
          'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
          [user.id, user.name, user.email, user.passwordHash, user.role, new Date()],
        )
      }

      for (const product of seed.products) {
        await this.pool.query(
          'INSERT INTO products (id, name, description, price, category, stock, image_url, featured, rating, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [
            product.id,
            product.name,
            product.description,
            product.price,
            product.category,
            product.stock,
            product.imageUrl,
            product.featured ? 1 : 0,
            product.rating,
            product.createdAt,
          ],
        )
      }
    }
  }

  generateId(prefix) {
    return `${prefix}-${crypto.randomUUID()}`
  }

  sanitizeUser(user) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    }
  }

  normalizeProduct(product) {
    return normalizeProducts([
      {
        ...product,
        imageUrl: product.imageUrl || product.image_url,
        createdAt: product.createdAt || product.created_at,
      },
    ])[0]
  }

  async listProducts(query) {
    await this.ready

    const allProducts = await this.getAllProducts()
    const filtered = filterProducts(allProducts, query)
    const sorted = sortProducts(filtered, query.sort)
    return paginateProducts(sorted, query.page, query.limit)
  }

  async getCategories() {
    const products = await this.getAllProducts()
    return [...new Set(products.map((product) => product.category))].sort()
  }

  async getAllProducts() {
    await this.ready

    if (this.mode === 'mysql') {
      const [rows] = await this.pool.query('SELECT * FROM products')
      return rows.map((row) => this.normalizeProduct(row))
    }

    return normalizeProducts(this.state.products)
  }

  async getProductById(productId) {
    const products = await this.getAllProducts()
    return products.find((product) => product.id === productId) || null
  }

  async getUserByEmail(email) {
    await this.ready

    if (this.mode === 'mysql') {
      const [rows] = await this.pool.query('SELECT * FROM users WHERE email = ?', [email])
      const user = rows[0]
      return user
        ? {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            passwordHash: user.password_hash,
          }
        : null
    }

    return this.state.users.find((user) => user.email === email) || null
  }

  async getUserById(userId) {
    await this.ready

    if (this.mode === 'mysql') {
      const [rows] = await this.pool.query('SELECT * FROM users WHERE id = ?', [userId])
      const user = rows[0]
      return user
        ? {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            passwordHash: user.password_hash,
          }
        : null
    }

    return this.state.users.find((user) => user.id === userId) || null
  }

  async registerUser(payload) {
    await this.ready

    const existing = await this.getUserByEmail(payload.email)
    if (existing) {
      throw new Error('Email already exists')
    }

    const user = {
      id: this.generateId('user'),
      name: payload.name,
      email: payload.email,
      role: 'customer',
      passwordHash: await bcrypt.hash(payload.password, 10),
    }

    if (this.mode === 'mysql') {
      await this.pool.query(
        'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [user.id, user.name, user.email, user.passwordHash, user.role, new Date()],
      )
    } else {
      this.state.users.push(user)
      await this.persistFileStore()
    }

    return this.sanitizeUser(user)
  }

  async authenticateUser(email, password) {
    const user = await this.getUserByEmail(email)
    if (!user) {
      return null
    }

    const isValid = await bcrypt.compare(password, user.passwordHash)
    if (!isValid) {
      return null
    }

    return this.sanitizeUser(user)
  }

  async createProduct(payload) {
    await this.ready

    const product = {
      id: this.generateId('prod'),
      name: payload.name,
      description: payload.description,
      price: Number(payload.price),
      category: payload.category,
      stock: Number(payload.stock),
      imageUrl: payload.imageUrl,
      featured: Boolean(payload.featured),
      rating: Number(payload.rating || 4.5),
      createdAt: new Date().toISOString(),
    }

    if (this.mode === 'mysql') {
      await this.pool.query(
        'INSERT INTO products (id, name, description, price, category, stock, image_url, featured, rating, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          product.id,
          product.name,
          product.description,
          product.price,
          product.category,
          product.stock,
          product.imageUrl,
          product.featured ? 1 : 0,
          product.rating,
          product.createdAt,
        ],
      )
    } else {
      this.state.products.push(product)
      await this.persistFileStore()
    }

    return product
  }

  async updateProduct(productId, payload) {
    await this.ready
    const existing = await this.getProductById(productId)

    if (!existing) {
      return null
    }

    const updated = {
      ...existing,
      name: payload.name ?? existing.name,
      description: payload.description ?? existing.description,
      price: payload.price !== undefined ? Number(payload.price) : existing.price,
      category: payload.category ?? existing.category,
      stock: payload.stock !== undefined ? Number(payload.stock) : existing.stock,
      imageUrl: payload.imageUrl ?? existing.imageUrl,
      featured:
        payload.featured !== undefined ? Boolean(payload.featured) : existing.featured,
      rating: payload.rating !== undefined ? Number(payload.rating) : existing.rating,
    }

    if (this.mode === 'mysql') {
      await this.pool.query(
        'UPDATE products SET name = ?, description = ?, price = ?, category = ?, stock = ?, image_url = ?, featured = ?, rating = ? WHERE id = ?',
        [
          updated.name,
          updated.description,
          updated.price,
          updated.category,
          updated.stock,
          updated.imageUrl,
          updated.featured ? 1 : 0,
          updated.rating,
          productId,
        ],
      )
    } else {
      this.state.products = this.state.products.map((product) =>
        product.id === productId ? updated : product,
      )
      await this.persistFileStore()
    }

    return updated
  }

  async deleteProduct(productId) {
    await this.ready

    if (this.mode === 'mysql') {
      const [result] = await this.pool.query('DELETE FROM products WHERE id = ?', [productId])
      return result.affectedRows > 0
    }

    const previousSize = this.state.products.length
    this.state.products = this.state.products.filter((product) => product.id !== productId)
    this.state.cartItems = this.state.cartItems.filter((item) => item.productId !== productId)
    await this.persistFileStore()
    return this.state.products.length !== previousSize
  }

  async getCart(userId) {
    await this.ready

    const products = await this.getAllProducts()
    let cartItems = []

    if (this.mode === 'mysql') {
      const [rows] = await this.pool.query('SELECT * FROM cart_items WHERE user_id = ?', [userId])
      cartItems = rows.map((row) => ({
        id: row.id,
        userId: row.user_id,
        productId: row.product_id,
        quantity: Number(row.quantity),
      }))
    } else {
      cartItems = this.state.cartItems.filter((item) => item.userId === userId)
    }

    const items = cartItems
      .map((item) => ({
        ...item,
        product: products.find((product) => product.id === item.productId),
      }))
      .filter((item) => item.product)

    return {
      items,
      summary: summarizeCart(items),
    }
  }

  async addCartItem(userId, productId, quantity) {
    await this.ready
    const product = await this.getProductById(productId)

    if (!product) {
      throw new Error('Product not found')
    }

    const safeQuantity = Math.max(1, Number(quantity) || 1)

    if (this.mode === 'mysql') {
      const [rows] = await this.pool.query(
        'SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?',
        [userId, productId],
      )

      if (rows[0]) {
        const nextQuantity = Number(rows[0].quantity) + safeQuantity
        await this.pool.query('UPDATE cart_items SET quantity = ? WHERE id = ?', [
          nextQuantity,
          rows[0].id,
        ])
      } else {
        await this.pool.query(
          'INSERT INTO cart_items (id, user_id, product_id, quantity, created_at) VALUES (?, ?, ?, ?, ?)',
          [this.generateId('cart'), userId, productId, safeQuantity, new Date()],
        )
      }
    } else {
      const existing = this.state.cartItems.find(
        (item) => item.userId === userId && item.productId === productId,
      )

      if (existing) {
        existing.quantity += safeQuantity
      } else {
        this.state.cartItems.push({
          id: this.generateId('cart'),
          userId,
          productId,
          quantity: safeQuantity,
        })
      }

      await this.persistFileStore()
    }

    return this.getCart(userId)
  }

  async updateCartItem(userId, itemId, quantity) {
    await this.ready
    const safeQuantity = Math.max(1, Number(quantity) || 1)
    let updated = false

    if (this.mode === 'mysql') {
      const [result] = await this.pool.query(
        'UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?',
        [
        safeQuantity,
        itemId,
        userId,
        ],
      )
      updated = result.affectedRows > 0
    } else {
      const previousItems = this.state.cartItems
      this.state.cartItems = this.state.cartItems.map((item) =>
        item.id === itemId && item.userId === userId
          ? { ...item, quantity: safeQuantity }
          : item,
      )
      updated = previousItems.some((item) => item.id === itemId && item.userId === userId)
      await this.persistFileStore()
    }

    if (!updated) {
      return null
    }

    return this.getCart(userId)
  }

  async removeCartItem(userId, itemId) {
    await this.ready
    let removed = false

    if (this.mode === 'mysql') {
      const [result] = await this.pool.query('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [
        itemId,
        userId,
      ])
      removed = result.affectedRows > 0
    } else {
      const previousSize = this.state.cartItems.length
      this.state.cartItems = this.state.cartItems.filter(
        (item) => !(item.id === itemId && item.userId === userId),
      )
      removed = this.state.cartItems.length !== previousSize
      await this.persistFileStore()
    }

    if (!removed) {
      return null
    }

    return this.getCart(userId)
  }

  async clearCart(userId) {
    await this.ready

    if (this.mode === 'mysql') {
      await this.pool.query('DELETE FROM cart_items WHERE user_id = ?', [userId])
    } else {
      this.state.cartItems = this.state.cartItems.filter((item) => item.userId !== userId)
      await this.persistFileStore()
    }

    return this.getCart(userId)
  }

  async getDashboardSummary() {
    const products = await this.getAllProducts()
    const users = await this.getAllUsers()
    const carts = await this.getAllCartItems()

    return {
      totalProducts: products.length,
      totalCustomers: users.filter((user) => user.role === 'customer').length,
      featuredProducts: products.filter((product) => product.featured).length,
      cartItems: carts.reduce((sum, item) => sum + Number(item.quantity), 0),
      lowStockProducts: products.filter((product) => Number(product.stock) <= 10).length,
    }
  }

  async getAllUsers() {
    await this.ready

    if (this.mode === 'mysql') {
      const [rows] = await this.pool.query('SELECT * FROM users')
      return rows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role,
      }))
    }

    return this.state.users.map((user) => this.sanitizeUser(user))
  }

  async getAllCartItems() {
    await this.ready

    if (this.mode === 'mysql') {
      const [rows] = await this.pool.query('SELECT * FROM cart_items')
      return rows.map((row) => ({
        id: row.id,
        userId: row.user_id,
        productId: row.product_id,
        quantity: Number(row.quantity),
      }))
    }

    return this.state.cartItems
  }
}

module.exports = {
  DataStore,
}
