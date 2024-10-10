/* eslint-env node */

module.exports = {
  root: true,
  extends: ['./node_modules/@polyv/eslint-config/lib/for-ts', 'plugin:prettier/recommended'],
  parserOptions: {
    parser: '@typescript-eslint/parser',
  },
  globals: {
    wx: true,
    App: true,
    Page: true,
    getCurrentPages: true,
    getApp: true,
    Component: true,
    requirePlugin: true,
    requireMiniProgram: true,
    DESIGN_WIDTH: false,
    RPX_REFERENCE_WIDTH: false,
    RPX_RATIO: false,
    WEAPP_BUILD_TIME: false,
    PUBLIC_PATH: false,
  },
  parserOptions: {
    ecmaVersion: 2018,
    sourceType: 'module',
  },
  rules: {
    'prettier/prettier': 'warn',
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/no-empty-function': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/ban-types': [
      'error',
      {
        types: {
          '{}': false,
        },
      },
    ],
  },
};
