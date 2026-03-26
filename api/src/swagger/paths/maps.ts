// api/src/swagger/paths/maps.ts

// Références communes pour les réponses d'erreur et de succès
const errorRef = { $ref: '#/components/schemas/Error' }
const errorContent = { 'application/json': { schema: errorRef } }
const mapContent = { 'application/json': { schema: { $ref: '#/components/schemas/MapStat' } } }

// Définition des chemins pour les maps
export const mapsPaths = {
  '/maps': {
    get: {
      tags: ['Maps'],
      summary: 'Liste toutes les maps',
      parameters: [
        {
          name: 'sort',
          in: 'query',
          schema: { type: 'string', enum: ['asc', 'desc'] },
          description: 'Ordre de tri par nombre de parties jouées',
        },
      ],
      responses: {
        200: {
          description: 'Liste des maps',
          content: {
            'application/json': {
              schema: { type: 'array', items: { $ref: '#/components/schemas/MapStat' } },
            },
          },
        },
      },
    },
  },
  '/maps/{name}': {
    get: {
      tags: ['Maps'],
      summary: "Statistiques d'une map par nom",
      parameters: [
        { name: 'name', in: 'path', required: true, schema: { type: 'string' }, example: 'Ascent' },
      ],
      responses: {
        200: { description: 'Stats de la map', content: mapContent },
        404: { description: 'Map non trouvée', content: errorContent },
      },
    },
  },
}
