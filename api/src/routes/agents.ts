import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../client.js'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()

/**
 * GET /api/agents
 * Retourne tous les agents, triés par total_utilization décroissant.
 * Query params :
 *   ?sort=asc  — tri croissant par total_utilization
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = req.query.sort === 'asc' ? 'asc' : 'desc'
    const agents = await prisma.agentStat.findMany({
      orderBy: { total_utilization: order },
    })
    res.status(200).json(agents)
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/agents/:name
 * Retourne les stats d'un agent précis (identifié par son nom, insensible à la casse).
 */
router.get('/:name', async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Recherche insensible à la casse par findFirst + mode insensitive.
    const agent = await prisma.agentStat.findFirst({
      where: { agent_name: { equals: req.params.name, mode: 'insensitive' } },
    })
    if (!agent) {
      throw new AppError(404, `Aucun agent nommé "${req.params.name}" n'a été trouvé`)
    }
    res.status(200).json(agent)
  } catch (err) {
    next(err)
  }
})

export default router
