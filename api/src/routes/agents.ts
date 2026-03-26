import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../client.js'
import { requireAuth } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()

/**
 * GET /api/agents
 * Retourne tous les agents, triés par total_utilization décroissant.
 * 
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
 * 
 * Paramètre :
 * name (string, obligatoire) : nom de l'agent (ex: "Jett")
 */
router.get('/:name', async (req: Request, res: Response, next: NextFunction) => {
  try {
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

/**
 * POST /api/agents
 * Crée un nouvel agent.
 * Body requis : agent_name, total_utilization
 * Body optionnel : map_utilizations
 */
router.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { agent_name, total_utilization, map_utilizations } = req.body

    if (!agent_name || String(agent_name).trim() === '') {
      throw new AppError(400, 'Le champ agent_name est obligatoire')
    }
    if (total_utilization === undefined || total_utilization === null) {
      throw new AppError(400, 'Le champ total_utilization est obligatoire')
    }

    const newAgent = await prisma.agentStat.create({
      data: {
        agent_name: String(agent_name),
        total_utilization: Number(total_utilization),
        map_utilizations: map_utilizations ? String(map_utilizations) : undefined,
      },
    })

    res.status(201).json({ message: 'Agent créé avec succès', ...newAgent })
  } catch (err: unknown) {
    if (
      typeof err === 'object' && err !== null &&
      'code' in err && (err as { code: string }).code === 'P2002'
    ) {
      next(new AppError(409, 'Un agent avec ce nom existe déjà'))
    } else {
      next(err)
    }
  }
})

export default router
