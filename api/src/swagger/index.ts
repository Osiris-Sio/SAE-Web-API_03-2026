// api/src/swagger/index.ts

// Importation des composants et des chemins
import { components }      from './components.js'
import { healthPaths }     from './paths/health.js'
import { authPaths }       from './paths/auth.js'
import { agentsPaths }     from './paths/agents.js'
import { mapsPaths }       from './paths/maps.js'
import { playersPaths }    from './paths/players.js'
import { matchesPaths }    from './paths/matches.js'
import { eventsPaths }     from './paths/events.js'
import { predictionsPaths } from './paths/predictions.js'

// Construction de la spécification Swagger complète
export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title:       'Valorant Stats API',
    version:     '1.0.0',
    description: 'API REST pour les statistiques Valorant (joueurs, agents, maps, matchs, événements et prédictions)',
  },
  servers: [{ url: '/api', description: 'Serveur local' }],
  components,
  paths: {
    ...healthPaths,
    ...authPaths,
    ...agentsPaths,
    ...mapsPaths,
    ...playersPaths,
    ...matchesPaths,
    ...eventsPaths,
    ...predictionsPaths,
  },
}
