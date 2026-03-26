// api/vitest.config.ts

// Configuration de Vitest pour les tests unitaires de l'API
import { defineConfig } from 'vitest/config'

// Exécuter les tests dans le dossier "tests" et générer des rapports de couverture
export default defineConfig({
  test: {
    clearMocks: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.ts'],
      exclude: [
        'src/index.ts',        // point d'entrée serveur – pas testable unitairement
        'src/client.ts',       // wrapper Prisma – mocké dans les tests
        'src/prisma.config.ts', // config CLI Prisma uniquement
      ],
      thresholds: {
        statements: 90,
        branches:   90,
        functions:  90,
        lines:      90,
      },

    },
  },
})
