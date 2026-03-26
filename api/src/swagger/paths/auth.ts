// api/src/swagger/paths/auth.ts

// Références communes pour les réponses d'erreur
const errorRef = { $ref: '#/components/schemas/Error' }
const errorContent = { 'application/json': { schema: errorRef } }

// Définition des chemins pour l'authentification
export const authPaths = {
  '/auth/register': {
    post: {
      tags: ['Authentification'],
      summary: 'Créer un compte',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['username', 'email', 'password'],
              properties: {
                username: { type: 'string', example: 'TenZ' },
                email:    { type: 'string', format: 'email', example: 'tenz@sen.gg' },
                password: { type: 'string', example: 'motdepasse123' },
              },
            },
          },
        },
      },
      responses: {
        201: {
          description: 'Compte créé avec succès',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message:  { type: 'string', example: 'Compte créé avec succès, bienvenue !' },
                  token:    { type: 'string', example: 'uuid-token' },
                  username: { type: 'string', example: 'TenZ' },
                  email:    { type: 'string', example: 'tenz@sen.gg' },
                },
              },
            },
          },
        },
        400: { description: 'Champ manquant', content: errorContent },
        409: { description: 'Username ou email déjà utilisé', content: errorContent },
      },
    },
  },
  '/auth/login': {
    post: {
      tags: ['Authentification'],
      summary: 'Se connecter',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'password'],
              properties: {
                email:    { type: 'string', format: 'email', example: 'tenz@sen.gg' },
                password: { type: 'string', example: 'motdepasse123' },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Connexion réussie',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message:  { type: 'string', example: 'Connexion réussie' },
                  token:    { type: 'string', example: 'uuid-token' },
                  username: { type: 'string', example: 'TenZ' },
                  email:    { type: 'string', example: 'tenz@sen.gg' },
                },
              },
            },
          },
        },
        400: { description: 'Champ manquant', content: errorContent },
        401: { description: 'Email ou mot de passe incorrect', content: errorContent },
      },
    },
  },
}
