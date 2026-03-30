// api/src/swagger/paths/agents.ts

// Références communes pour les réponses d'erreur et de succès
const errorRef = { $ref: '#/components/schemas/Error' }
const errorContent = { 'application/json': { schema: errorRef } }
const agentContent = { 'application/json': { schema: { $ref: '#/components/schemas/AgentStat' } } }

const bearer = [{ BearerAuth: [] }]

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
    post: {
      tags: ['Agents'],
      summary: 'Créer un nouvel agent',
      security: bearer,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['agent_name', 'total_utilization'],
              properties: {
                agent_name: { type: 'string', example: 'Fade' },
                total_utilization: { type: 'number', example: 5.2 },
                map_utilizations: { type: 'string', example: "{'Sunset': 12.0}" },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Agent créé avec succès', content: agentContent },
        400: { description: 'Champs obligatoires manquants', content: errorContent },
        401: { description: 'Non authentifié', content: errorContent },
        409: { description: 'Agent déjà existant', content: errorContent },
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
    put: {
      tags: ['Agents'],
      summary: 'Remplacer totalement les données d’un agent',
      security: bearer,
      parameters: [
        { name: 'name', in: 'path', required: true, schema: { type: 'string' }, example: 'Jett' },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['total_utilization'],
              properties: {
                total_utilization: { type: 'number', example: 20.0 },
                map_utilizations: { type: 'string', nullable: true },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Agent mis à jour', content: agentContent },
        400: { description: 'Champ total_utilization manquant', content: errorContent },
        401: { description: 'Non authentifié', content: errorContent },
        404: { description: 'Agent non trouvé', content: errorContent },
      },
    },
    patch: {
      tags: ['Agents'],
      summary: 'Mettre à jour partiellement un agent',
      security: bearer,
      parameters: [
        { name: 'name', in: 'path', required: true, schema: { type: 'string' }, example: 'Jett' },
      ],
      requestBody: {
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                total_utilization: { type: 'number' },
                map_utilizations: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Agent mis à jour partiellement', content: agentContent },
        401: { description: 'Non authentifié', content: errorContent },
        404: { description: 'Agent non trouvé', content: errorContent },
      },
    },
    delete: {
      tags: ['Agents'],
      summary: 'Supprimer un agent',
      security: bearer,
      parameters: [
        { name: 'name', in: 'path', required: true, schema: { type: 'string' }, example: 'Jett' },
      ],
      responses: {
        200: {
          description: 'Agent supprimé',
          content: {
            'application/json': {
              schema: { type: 'object', properties: { message: { type: 'string' } } },
            },
          },
        },
        401: { description: 'Non authentifié', content: errorContent },
        404: { description: 'Agent non trouvé', content: errorContent },
      },
    },
  },
}
