// api/src/swagger/paths/events.ts

// Références communes pour les réponses d'erreur et de succès
const errorRef = { $ref: '#/components/schemas/Error' }
const errorContent = { 'application/json': { schema: errorRef } }
const eventContent = { 'application/json': { schema: { $ref: '#/components/schemas/EventInfo' } } }
const bearer = [{ BearerAuth: [] }]

// Définition des chemins pour les événements
export const eventsPaths = {
  '/events': {
    get: {
      tags: ['Événements'],
      summary: 'Liste tous les événements',
      responses: {
        200: {
          description: 'Liste des événements',
          content: {
            'application/json': {
              schema: { type: 'array', items: { $ref: '#/components/schemas/EventInfo' } },
            },
          },
        },
      },
    },
    post: {
      tags: ['Événements'],
      summary: 'Créer un événement',
      security: bearer,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['event_id', 'title'],
              properties: {
                event_id: { type: 'integer', example: 9999 },
                title: { type: 'string', example: 'VCT Masters 2025' },
                subtitle: { type: 'string', example: 'Stage 1' },
                location: { type: 'string', example: 'Paris, France' },
                dates: { type: 'string', example: 'Jan 10 – Feb 2, 2025' },
                prize_pool: { type: 'string', example: '$500,000' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Événement créé avec succès', content: eventContent },
        400: { description: 'Champ manquant', content: errorContent },
        401: { description: 'Token manquant ou invalide', content: errorContent },
      },
    },
  },
  '/events/{id}': {
    get: {
      tags: ['Événements'],
      summary: "Détail d'un événement avec ses matchs",
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer' }, example: 1 },
      ],
      responses: {
        200: { description: 'Événement avec la liste des matchs associés' },
        400: { description: 'ID invalide', content: errorContent },
        404: { description: 'Événement non trouvé', content: errorContent },
      },
    },
  },
}
