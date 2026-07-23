module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '*.js',
    '!docker-entrypoint.cjs',
    '!jest.config.cjs',
  ],
}
