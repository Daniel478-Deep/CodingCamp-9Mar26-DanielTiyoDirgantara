export default {
  testEnvironment: 'jsdom',
  transform: {},
  testMatch: ['**/*.test.js'],
  collectCoverageFrom: [
    '*.js',
    '!*.test.js',
    '!jest.config.js'
  ]
};
