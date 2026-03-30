// api/src/swagger/paths/players.ts

// Références communes pour les réponses d'erreur et de succès
const errorRef = { $ref: '#/components/schemas/Error' }
const errorContent = { 'application/json': { schema: errorRef } }
const playerContent = {
  'application/json': { schema: { $ref: '#/components/schemas/PlayerStat' } },
}

const bearer = [{ BearerAuth: [] }]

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
    post: {
      tags: ['Joueurs'],
      summary: 'Ajouter un nouveau joueur',
      security: bearer,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['player'],
              properties: {
                player: { type: 'string', example: 'Aspas' },
                player_name: { type: 'string' },
                team: { type: 'string' },
                agents: { type: 'string' },
                rounds: { type: 'integer' },
                rating: { type: 'number' },
                acs: { type: 'number' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Joueur ajouté', content: playerContent },
        400: { description: 'Champs obligatoires manquants', content: errorContent },
        401: { description: 'Non authentifié', content: errorContent },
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
    put: {
      tags: ['Joueurs'],
      summary: 'Remplacer les données d’un joueur',
      security: bearer,
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer' }, example: 1 },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['player'],
              properties: {
                player: { type: 'string' },
                team: { type: 'string' },
                rating: { type: 'number' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Joueur mis à jour', content: playerContent },
        400: { description: 'ID invalide ou champs manquants', content: errorContent },
        401: { description: 'Non authentifié', content: errorContent },
        404: { description: 'Joueur non trouvé', content: errorContent },
      },
    },
    patch: {
      tags: ['Joueurs'],
      summary: 'Mettre à jour partiellement un joueur',
      security: bearer,
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer' }, example: 1 },
      ],
      requestBody: {
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                team: { type: 'string' },
                rating: { type: 'number' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Joueur mis à jour partiellement', content: playerContent },
        401: { description: 'Non authentifié', content: errorContent },
        404: { description: 'Joueur non trouvé', content: errorContent },
      },
    },
    delete: {
      tags: ['Joueurs'],
      summary: 'Supprimer un joueur',
      security: bearer,
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer' }, example: 1 },
      ],
      responses: {
        200: {
          description: 'Joueur supprimé',
          content: {
            'application/json': {
              schema: { type: 'object', properties: { message: { type: 'string' } } },
            },
          },
        },
        401: { description: 'Non authentifié', content: errorContent },
        404: { description: 'Joueur non trouvé', content: errorContent },
      },
    },
  },
}
