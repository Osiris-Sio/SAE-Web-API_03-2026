// api/src/swagger/paths/predictions.ts

// Références communes pour les réponses d'erreur et de succès
const errorRef = { $ref: '#/components/schemas/Error' }
const errorContent = { 'application/json': { schema: errorRef } }
const bearer = [{ BearerAuth: [] }]

// Définition des chemins pour les prédictions
export const predictionsPaths = {
  '/predictions/matchup': {
    get: {
      tags: ['Prédictions'],
      summary: "Prédiction d'un affrontement entre deux équipes",
      security: bearer,
      parameters: [
        {
          name: 'team1',
          in: 'query',
          required: true,
          schema: { type: 'string' },
          example: 'Sentinels',
        },
        {
          name: 'team2',
          in: 'query',
          required: true,
          schema: { type: 'string' },
          example: 'Gen.G',
        },
      ],
      responses: {
        200: {
          description: "Prédiction basée sur l'historique face-à-face et le win rate global",
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  team1: { type: 'string' },
                  team2: { type: 'string' },
                  face_a_face: { type: 'object' },
                  stats_globales: { type: 'object' },
                  prediction: {
                    type: 'object',
                    properties: {
                      score_composite_team1: { type: 'string', example: '62%' },
                      score_composite_team2: { type: 'string', example: '38%' },
                      favori: { type: 'string', example: 'Sentinels' },
                      analyse: { type: 'string', example: 'Nette faveur pour Sentinels' },
                      methode: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
        400: { description: 'Paramètre manquant ou équipes identiques', content: errorContent },
        401: { description: 'Token manquant ou invalide', content: errorContent },
        404: { description: 'Aucune donnée pour ces équipes', content: errorContent },
      },
    },
  },
  '/predictions/player/{id}': {
    get: {
      tags: ['Prédictions'],
      summary: "Niveau de performance prédit d'un joueur",
      security: bearer,
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'integer' }, example: 1 },
      ],
      responses: {
        200: {
          description: 'Prédiction du niveau du joueur avec comparaison aux moyennes globales',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  joueur: { type: 'object' },
                  stats: { type: 'object' },
                  moyennes_globales: { type: 'object' },
                  prediction: {
                    type: 'object',
                    properties: {
                      score_performance: { type: 'integer', example: 18 },
                      niveau: { type: 'string', example: 'Elite' },
                      detail: { type: 'object' },
                      methode: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
        400: { description: 'ID invalide', content: errorContent },
        401: { description: 'Token manquant ou invalide', content: errorContent },
        404: { description: 'Joueur non trouvé', content: errorContent },
      },
    },
  },
  '/predictions/agent': {
    get: {
      tags: ['Prédictions'],
      summary: 'Recommandation de pick pour un agent',
      security: bearer,
      parameters: [
        { name: 'name', in: 'query', required: true, schema: { type: 'string' }, example: 'Jett' },
      ],
      responses: {
        200: {
          description: 'Pick rate, top joueurs spécialisés et recommandation',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  agent: { type: 'string', example: 'Jett' },
                  pick_rate_global: { type: 'string', example: '18.5%' },
                  top_joueurs: { type: 'array', items: { type: 'object' } },
                  stats_joueurs_specialises: { type: 'object' },
                  prediction: {
                    type: 'object',
                    properties: {
                      recommandation: {
                        type: 'string',
                        example: 'Agent très populaire, pick fortement conseillé en compétition',
                      },
                      methode: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
        400: { description: 'Paramètre name manquant', content: errorContent },
        401: { description: 'Token manquant ou invalide', content: errorContent },
        404: { description: 'Agent non trouvé', content: errorContent },
      },
    },
  },
}
