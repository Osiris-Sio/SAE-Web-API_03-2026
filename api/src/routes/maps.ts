import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../client.js'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()

/**
 * GET /api/maps
 * Retourne toutes les maps, triées par times_played décroissant.
 * Query params :
 *   ?sort=asc  — tri croissant par times_played
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = req.query.sort === 'asc' ? 'asc' : 'desc'
    const maps = await prisma.mapStat.findMany({
      orderBy: { times_played: order },
    })
    res.status(200).json(maps)
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/maps/:name
 * Retourne les stats d'une map précise (identifiée par son nom, insensible à la casse).
 */
router.get('/:name', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const map = await prisma.mapStat.findFirst({
      where: { map_name: { equals: req.params.name, mode: 'insensitive' } },
    })
    if (!map) {
      throw new AppError(404, `Aucune map nommée "${req.params.name}" n'a été trouvée`)
    }
    res.status(200).json(map)
  } catch (err) {
    next(err)
  }
})

export default router
