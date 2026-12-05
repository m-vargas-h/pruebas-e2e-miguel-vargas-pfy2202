import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'public/mockServiceWorker.js']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  // Pruebas (Jest): habilita describe, test, expect, jest, etc. y no aplica la regla de Fast Refresh
  {
    files: ['src/__tests__/**', 'src/test-utils/**', 'src/setupTests.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.jest } },
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  // Configuración de Babel en CommonJS (Node)
  {
    files: ['babel.config.cjs'],
    languageOptions: { globals: globals.node, sourceType: 'commonjs' },
  },
])
