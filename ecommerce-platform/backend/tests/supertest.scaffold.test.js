const fs = require('node:fs')
const path = require('node:path')
const request = require('supertest')

const appCandidates = [
  'src/app.js',
  'src/server.js',
  'app.js',
  'server.js',
  'index.js',
]

const appPath = appCandidates.find((candidate) =>
  fs.existsSync(path.join(__dirname, '..', candidate)),
)

if (!appPath) {
  describe.skip('Backend API integration scaffold', () => {
    test('exports an Express app once backend source files are added', () => {})
  })
} else {
  describe('Backend API integration scaffold', () => {
    let app

    beforeAll(() => {
      const importedModule = require(path.join(__dirname, '..', appPath))
      app = importedModule.default ?? importedModule.app ?? importedModule
    })

    test('accepts Supertest requests against the exported app', async () => {
      const response = await request(app).get('/')

      expect(response.status).toBeGreaterThanOrEqual(100)
    })
  })
}
