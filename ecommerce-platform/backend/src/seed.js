const bcrypt = require('bcrypt')

async function buildSeedData() {
  const users = [
    {
      id: 'user-admin',
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'admin',
      passwordHash: await bcrypt.hash('Admin123!', 10),
    },
    {
      id: 'user-customer',
      name: 'Customer User',
      email: 'customer@example.com',
      role: 'customer',
      passwordHash: await bcrypt.hash('Customer123!', 10),
    },
  ]

  const products = [
    {
      id: 'prod-1',
      name: 'Classic White Sneakers',
      description: 'Lightweight sneakers designed for daily wear and long city walks.',
      price: 79.99,
      category: 'Shoes',
      stock: 18,
      imageUrl:
        'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=clean%20studio%20product%20photo%20of%20classic%20white%20sneakers%2C%20premium%20e-commerce%20catalog%20style%2C%20soft%20lighting%2C%20realistic&image_size=square_hd',
      featured: true,
      rating: 4.7,
      createdAt: '2026-07-23T00:00:00.000Z',
    },
    {
      id: 'prod-2',
      name: 'Urban Leather Backpack',
      description: 'Spacious leather backpack with laptop sleeve and smart pocket layout.',
      price: 109.5,
      category: 'Bags',
      stock: 12,
      imageUrl:
        'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=realistic%20e-commerce%20photo%20of%20a%20brown%20urban%20leather%20backpack%20on%20neutral%20background%2C%20premium%20catalog%20lighting&image_size=square_hd',
      featured: true,
      rating: 4.8,
      createdAt: '2026-07-22T12:00:00.000Z',
    },
    {
      id: 'prod-3',
      name: 'Minimalist Desk Lamp',
      description: 'Warm LED desk lamp with matte finish and adjustable neck.',
      price: 49.99,
      category: 'Home',
      stock: 25,
      imageUrl:
        'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=minimalist%20black%20desk%20lamp%20product%20photography%2C%20modern%20home%20decor%2C%20soft%20studio%20shadow%2C%20realistic&image_size=square_hd',
      featured: false,
      rating: 4.3,
      createdAt: '2026-07-21T09:30:00.000Z',
    },
    {
      id: 'prod-4',
      name: 'Wireless Headphones Pro',
      description: 'Noise-cancelling headphones with 40-hour battery life and rich sound.',
      price: 159.0,
      category: 'Electronics',
      stock: 14,
      imageUrl:
        'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=realistic%20premium%20wireless%20headphones%20product%20photo%20for%20electronics%20store%2C%20dark%20neutral%20background%2C%20soft%20highlights&image_size=square_hd',
      featured: true,
      rating: 4.9,
      createdAt: '2026-07-20T08:15:00.000Z',
    },
    {
      id: 'prod-5',
      name: 'Performance Running Tee',
      description: 'Breathable athletic shirt made for training, running, and gym sessions.',
      price: 34.95,
      category: 'Clothing',
      stock: 30,
      imageUrl:
        'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=realistic%20performance%20running%20t-shirt%20folded%20for%20online%20store%20product%20photography%2C%20clean%20white%20background&image_size=square_hd',
      featured: false,
      rating: 4.4,
      createdAt: '2026-07-19T14:20:00.000Z',
    },
    {
      id: 'prod-6',
      name: 'Ceramic Coffee Set',
      description: 'Four-piece ceramic mug set with elegant matte glaze finish.',
      price: 44.5,
      category: 'Home',
      stock: 16,
      imageUrl:
        'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=realistic%20ceramic%20coffee%20mug%20set%20product%20photo%20for%20home%20store%2C%20matte%20finish%2C%20soft%20studio%20lighting&image_size=square_hd',
      featured: false,
      rating: 4.2,
      createdAt: '2026-07-18T17:45:00.000Z',
    },
    {
      id: 'prod-7',
      name: 'Smart Fitness Watch',
      description: 'Water-resistant smartwatch with heart-rate tracking and activity insights.',
      price: 129.99,
      category: 'Electronics',
      stock: 10,
      imageUrl:
        'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=realistic%20smart%20fitness%20watch%20product%20shot%20for%20tech%20e-commerce%20site%2C%20minimal%20neutral%20background%2C%20high%20detail&image_size=square_hd',
      featured: true,
      rating: 4.6,
      createdAt: '2026-07-17T11:10:00.000Z',
    },
    {
      id: 'prod-8',
      name: 'Structured Blazer',
      description: 'Tailored blazer suitable for office days and polished evening looks.',
      price: 119.0,
      category: 'Clothing',
      stock: 8,
      imageUrl:
        'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=realistic%20women%20structured%20blazer%20product%20photo%20for%20fashion%20store%2C%20neutral%20studio%20background%2C%20premium%20catalog%20lighting&image_size=square_hd',
      featured: true,
      rating: 4.5,
      createdAt: '2026-07-16T13:05:00.000Z',
    },
  ]

  return {
    users,
    products,
    cartItems: [],
  }
}

module.exports = {
  buildSeedData,
}
