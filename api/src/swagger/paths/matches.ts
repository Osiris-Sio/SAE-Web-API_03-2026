// api/src/swagger/paths/matches.ts

// Références communes pour les réponses d'erreur et de succès
const errorRef = { $ref: '#/components/schemas/Error' }
const errorContent = { 'application/json': { schema: errorRef } }
const matchContent = { 'application/json': { schema: { $ref: '#/components/schemas/Match' } } }
const bearer = [{ BearerAuth: [] }]

// Définition des chemins pour les matchs
export const matchesPaths = {
  '/matches': {
    get: {
      tags: ['Matchs'],
      summary: 'Liste tous les matchs',
      parameters: [
        {
          name: 'team',
          in: 'query',
          schema: { type: 'string' },
          example: 'Sentinels',
          description: 'Filtrer par équipe (team1 ou team2)',
        },
        {
          name: 'stage',
          in: 'query',
          schema: { type: 'string' },
          example: 'Group Stage',
          description: 'Filtrer par stage (partiel)',
        },
        {
          name: 'status',
          in: 'query',
          schema: { type: 'string' },
          example: 'Completed',
          description: 'Filtrer par statut',
        },
        {
          name: 'event_id',
          in: 'query',
          schema: { type: 'integer' },
          example: 1,
          description: 'Filtrer par événement',
        },
      ],
      responses: {
        200: {
          description: 'Liste des matchs',
          content: {
            'application/json': {
              schema: { type: 'array', items: { $ref: '#/components/schemas/Match' } },
            },
          },
        },
        400: { description: 'Paramètre invalide', content: errorContent },
      },
    },
    post: {
      tags: ['Matchs'],
      summary: 'Créer un match',
      security: bearer,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['match_id', 'team1', 'team2', 'event_id'],
              properties: {
                match_id: { type: 'integer', example: 9999 },
                team1: { type: 'string', example: 'Sentinels' },
                team2: { type: 'string', example: 'Gen.G' },
                event_id: { type: 'integer', example: 1 },
                stage: { type: 'string', example: 'Group Stage' },
                status: { type: 'string', example: 'Completed' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Match créé avec succès', content: matchContent },
        400: { description: 'Champ manquant ou event_id inexistant', content: errorContent },
        401: { description: 'Token manquant ou invalide', content: errorContent },
      },
    },
  },
  '/matches/{id}': {
    get: {
      tags: ['Matchs'],
      summary: "Détail d'un match avec toutes ses relations",
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer' }, example: 378662 },
      ],
      responses: {
        200: { description: 'Match complet (maps, playerStats, economy, performance)' },
        400: { description: 'ID invalide', content: errorContent },
        404: { description: 'Match non trouvé', content: errorContent },
      },
    },
    put: {
      tags: ['Matchs'],
      summary: 'Remplacer les données d’un match',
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
              required: ['team1', 'team2', 'event_id'],
              properties: {
                team1: { type: 'string' },
                team2: { type: 'string' },
                event_id: { type: 'integer' },
                score1: { type: 'integer' },
                score2: { type: 'integer' },
                status: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Match mis à jour', content: matchContent },
        400: { description: 'ID invalide ou champs manquants', content: errorContent },
        401: { description: 'Non authentifié', content: errorContent },
        404: { description: 'Match non trouvé', content: errorContent },
      },
    },
    patch: {
      tags: ['Matchs'],
      summary: 'Mettre à jour partiellement un match',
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
                score1: { type: 'integer' },
                score2: { type: 'integer' },
                status: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Match mis à jour partiellement', content: matchContent },
        401: { description: 'Non authentifié', content: errorContent },
        404: { description: 'Match non trouvé', content: errorContent },
      },
    },
    delete: {
      tags: ['Matchs'],
      summary: 'Supprimer un match',
      security: bearer,
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer' }, example: 1 },
      ],
      responses: {
        200: {
          description: 'Match supprimé',
          content: {
            'application/json': {
              schema: { type: 'object', properties: { message: { type: 'string' } } },
            },
          },
        },
        401: { description: 'Non authentifié', content: errorContent },
        404: { description: 'Match non trouvé', content: errorContent },
      },
    },
  },
}
