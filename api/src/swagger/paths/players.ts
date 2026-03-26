// api/src/swagger/paths/players.ts

// Références communes pour les réponses d'erreur et de succès
const errorRef = { $ref: '#/components/schemas/Error' }
const errorContent = { 'application/json': { schema: errorRef } }
const playerContent = {
  'application/json': { schema: { $ref: '#/components/schemas/PlayerStat' } },
}

// Définition des chemins pour les joueurs
export const playersPaths = {
  '/players': {
    get: {
      tags: ['Joueurs'],
      summary: 'Liste tous les joueurs',
      parameters: [
        {
          name: 'team',
          in: 'query',
          schema: { type: 'string' },
          example: 'Sentinels',
          description: 'Filtrer par équipe',
        },
        {
          name: 'agent',
          in: 'query',
          schema: { type: 'string' },
          example: 'Jett',
          description: 'Filtrer par agent joué',
        },
        {
          name: 'sort',
          in: 'query',
          schema: { type: 'string', enum: ['rating', 'acs', 'kd_ratio', 'adr', 'rounds'] },
          description: 'Trier par statistique',
        },
      ],
      responses: {
        200: {
          description: 'Liste des joueurs',
          content: {
            'application/json': {
              schema: { type: 'array', items: { $ref: '#/components/schemas/PlayerStat' } },
            },
          },
        },
      },
    },
  },
  '/players/{id}': {
    get: {
      tags: ['Joueurs'],
      summary: "Statistiques d'un joueur par ID",
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer' }, example: 1 },
      ],
      responses: {
        200: { description: 'Stats du joueur', content: playerContent },
        400: { description: 'ID invalide', content: errorContent },
        404: { description: 'Joueur non trouvé', content: errorContent },
      },
    },
  },
}
