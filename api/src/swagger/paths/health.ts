// api/src/swagger/paths/health.ts

// Définition des chemins pour la vérification de l'état de l'API
export const healthPaths = {
  '/health': {
    get: {
      tags: ['Health'],
      summary: "Vérification de l'état de l'API",
      responses: {
        200: {
          description: 'API et base de données opérationnelles',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status:   { type: 'string', example: 'ok' },
                  api:      { type: 'string', example: 'up' },
                  database: { type: 'string', example: 'up' },
                },
              },
            },
          },
        },
        503: { description: 'Base de données inaccessible' },
      },
    },
  },
}
