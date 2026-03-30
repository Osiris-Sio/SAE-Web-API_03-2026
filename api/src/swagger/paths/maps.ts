// api/src/swagger/paths/maps.ts

// Références communes pour les réponses d'erreur et de succès
const errorRef = { $ref: '#/components/schemas/Error' }
const errorContent = { 'application/json': { schema: errorRef } }
const mapContent = { 'application/json': { schema: { $ref: '#/components/schemas/MapStat' } } }

const bearer = [{ BearerAuth: [] }]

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
          description: 'Ordre de tri par popularité',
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
    post: {
      tags: ['Maps'],
      summary: 'Créer une nouvelle map',
      security: bearer,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['map_name'],
              properties: {
                map_name: { type: 'string', example: 'Abyss' },
                times_played: { type: 'integer', example: 0 },
                attack_win_percent: { type: 'string' },
                defense_win_percent: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Map créée', content: mapContent },
        400: { description: 'Nom de map manquant', content: errorContent },
        401: { description: 'Non authentifié', content: errorContent },
        409: { description: 'Map déjà existante', content: errorContent },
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
    put: {
      tags: ['Maps'],
      summary: 'Remplacer totalement les données d’une map',
      security: bearer,
      parameters: [
        { name: 'name', in: 'path', required: true, schema: { type: 'string' }, example: 'Ascent' },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                times_played: { type: 'integer' },
                attack_win_percent: { type: 'string' },
                defense_win_percent: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Map mise à jour', content: mapContent },
        401: { description: 'Non authentifié', content: errorContent },
        404: { description: 'Map non trouvée', content: errorContent },
      },
    },
    patch: {
      tags: ['Maps'],
      summary: 'Mettre à jour partiellement une map',
      security: bearer,
      parameters: [
        { name: 'name', in: 'path', required: true, schema: { type: 'string' }, example: 'Ascent' },
      ],
      requestBody: {
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                times_played: { type: 'integer' },
                attack_win_percent: { type: 'string' },
                defense_win_percent: { type: 'string' },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'Map mise à jour partiellement', content: mapContent },
        401: { description: 'Non authentifié', content: errorContent },
        404: { description: 'Map non trouvée', content: errorContent },
      },
    },
    delete: {
      tags: ['Maps'],
      summary: 'Supprimer une map',
      security: bearer,
      parameters: [
        { name: 'name', in: 'path', required: true, schema: { type: 'string' }, example: 'Ascent' },
      ],
      responses: {
        200: {
          description: 'Map supprimée',
          content: {
            'application/json': {
              schema: { type: 'object', properties: { message: { type: 'string' } } },
            },
          },
        },
        401: { description: 'Non authentifié', content: errorContent },
        404: { description: 'Map non trouvée', content: errorContent },
      },
    },
  },
}
