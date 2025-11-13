module.exports = {
  env: {
    browser: false,
    es2021: true,
    node: true,
    jest: true
  },
  extends: [
    'eslint:recommended'
  ],
  parserOptions: {
    ecmaVersion: 12,
    sourceType: 'module'
  },
  rules: {
    'no-console': 'off', // Allow console.log in server
    'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'no-process-exit': 'error',
    'handle-callback-err': 'error'
  }
}