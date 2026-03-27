// api/src/routes/predictions/index.ts

// Importations
import { Router } from 'express'
import agentRouter from './agent.js'
import duelRouter from './duel.js'

const router = Router()

// Route principale : /api/predictions
/**
 * Ce routeur regroupe les endpoints liés aux prédictions.
 *
 * Endpoints :
 *  - GET /api/predictions/agent?name=A : donne les statistiques d'un agent pour prédire son intérêt dans une composition
 *  - GET /api/predictions/duel?player_a=A&player_b=B : prédit le vainqueur d'un 1v1 entre deux joueurs
 */
router.use('/agent', agentRouter)
router.use('/duel', duelRouter)

export default router
