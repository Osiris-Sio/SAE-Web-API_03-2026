// api/src/swagger/paths/predictions.ts

// Références communes pour les réponses d'erreur et de succès
const errorRef = { $ref: '#/components/schemas/Error' }
const errorContent = { 'application/json': { schema: errorRef } }
const bearer = [{ BearerAuth: [] }]

// Définition des chemins pour les prédictions
export const predictionsPaths = {
  '/predictions/agent': {
    get: {
      tags: ['Prédictions'],
      summary: 'Recommandation de pick pour un agent (Oracle Agent)',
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
  '/predictions/duel': {
    get: {
      tags: ['Prédictions'],
      summary: 'Simulateur de duel 1v1 entre deux joueurs pro',
      security: bearer,
      parameters: [
        { name: 'player_a', in: 'query', required: true, schema: { type: 'string' }, example: 'TenZ' },
        { name: 'player_b', in: 'query', required: true, schema: { type: 'string' }, example: 'ScreaM' },
      ],
      responses: {
        200: {
          description: "Probabilités de victoire basées sur l'ACS et le KD Ratio",
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  player_a: { type: 'string' },
                  player_b: { type: 'string' },
                  probabilites: { type: 'object' },
                  gagnant_predit: { type: 'string' },
                  egalite: { type: 'boolean' },
                  methode: { type: 'string' },
                },
              },
            },
          },
        },
        400: { description: 'Paramètres manquants ou identiques', content: errorContent },
        401: { description: 'Token manquant ou invalide', content: errorContent },
        404: { description: 'Un des joueurs est introuvable', content: errorContent },
      },
    },
  },
}
