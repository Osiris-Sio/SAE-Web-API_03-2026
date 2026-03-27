// eslint.config.ts
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import prettierConfig from 'eslint-config-prettier'

export default tseslint.config(
  // Fichiers ignorés
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**'],
  },

  // Règles JS recommandées
  js.configs.recommended,

  // Règles TypeScript recommandées
  ...tseslint.configs.recommended,

  // Désactivation des règles ESLint conflictuelles avec Prettier
  prettierConfig,

  // Configuration personnalisée
  {
    rules: {
      // Avertissement pour les variables déclarées mais non utilisées
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      // Interdire `any` explicite
      '@typescript-eslint/no-explicit-any': 'warn',
      // Pas de console.log en production (warn)
      'no-console': 'warn',
    },
  },
)
