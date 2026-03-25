// api/src/routes/predictions/index.ts

import { Router } from 'express'
import matchupRouter from './matchup.js'
import playerRouter from './player.js'
import agentRouter from './agent.js'

const router = Router()

router.use('/matchup', matchupRouter)
router.use('/player',  playerRouter)
router.use('/agent',   agentRouter)

export default router
