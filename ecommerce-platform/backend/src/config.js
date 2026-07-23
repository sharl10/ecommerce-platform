const path = require('node:path')

function createConfig(overrides = {}) {
  const rootDir = overrides.rootDir || path.resolve(__dirname, '..')

  return {
    rootDir,
    port: Number(overrides.port || process.env.PORT || 5000),
    jwtSecret: overrides.jwtSecret || process.env.JWT_SECRET || 'ecommerce-secret',
    dataFile:
      overrides.dataFile ||
      process.env.DATA_FILE ||
      path.join(rootDir, 'data', 'store.json'),
    uploadsDir:
      overrides.uploadsDir ||
      process.env.UPLOADS_DIR ||
      path.join(rootDir, 'uploads'),
    dbHost: overrides.dbHost || process.env.DB_HOST || '',
    dbPort: Number(overrides.dbPort || process.env.DB_PORT || 3306),
    dbName: overrides.dbName || process.env.DB_NAME || 'ecommerce',
    dbUser: overrides.dbUser || process.env.DB_USER || 'ecommerce',
    dbPassword: overrides.dbPassword || process.env.DB_PASSWORD || 'ecommerce',
  }
}

module.exports = {
  createConfig,
}
