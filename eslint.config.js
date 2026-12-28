import eslintConfigLove from 'eslint-config-love'
import eslintConfigPrettier from 'eslint-config-prettier'

export default [
  eslintConfigLove,
  eslintConfigPrettier,
  {
    files: ['vite.config.ts'],
    rules: {
      'no-console': ['error', { allow: ['error'] }]
    }
  },
  {
    files: ['src/logger.ts'],
    rules: {
      'no-console': 'off'
    }
  },
  {
    files: ['src/index.ts'],
    rules: {
      '@typescript-eslint/prefer-destructuring': 'off'
    }
  },
  {
    ignores: ['dist', 'eslint.config.js']
  }
]
