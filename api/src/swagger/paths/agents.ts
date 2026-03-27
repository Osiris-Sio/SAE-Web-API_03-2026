// api/src/swagger/paths/agents.ts

// Références communes pour les réponses d'erreur et de succès
const errorRef = { $ref: '#/components/schemas/Error' }
const errorContent = { 'application/json': { schema: errorRef } }
const agentContent = { 'application/json': { schema: { $ref: '#/components/schemas/AgentStat' } } }

// Définition des chemins pour les agents
export const agentsPaths = {
  '/agents': {
    get: {
      tags: ['Agents'],
      summary: 'Liste tous les agents',
      parameters: [
        {
          name: 'sort',
          in: 'query',
          schema: { type: 'string', enum: ['asc', 'desc'] },
          description: 'Ordre de tri par utilisation',
        },
      ],
      responses: {
        200: {
          description: 'Liste des agents',
          content: {
            'application/json': {
              schema: { type: 'array', items: { $ref: '#/components/schemas/AgentStat' } },
            },
          },
        },
      },
    },
  },
  '/agents/{name}': {
    get: {
      tags: ['Agents'],
      summary: "Statistiques d'un agent par nom",
      parameters: [
        { name: 'name', in: 'path', required: true, schema: { type: 'string' }, example: 'Jett' },
      ],
      responses: {
        200: { description: "Stats de l'agent", content: agentContent },
        404: { description: 'Agent non trouvé', content: errorContent },
      },
    },
  },
}
