// api/src/routes/predictions/index.ts

// Importations
import { Router } from 'express'
import agentRouter from './agent.js'

const router = Router()

// Route principale : /api/predictions
/**
 * Ce routeur regroupe les endpoints liés aux prédictions.
 * 
 * Endpoints :
 *  - GET /api/predictions/agent?name=A : donne les statistiques d'un agent pour prédire son intérêt dans une composition
 */
router.use('/agent', agentRouter)

export default router
