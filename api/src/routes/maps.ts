import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../client.js'
import { requireAuth } from '../middleware/auth.js'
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
 * 
 * Paramètre :
 * name (string, obligatoire) : nom de la map (ex: "Ascent")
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

/**
 * POST /api/maps
 * Crée une nouvelle map.
 * Body requis : map_name
 * Body optionnel : times_played, attack_win_percent, defense_win_percent
 */
router.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { map_name, times_played, attack_win_percent, defense_win_percent } = req.body

    if (!map_name || String(map_name).trim() === '') {
      throw new AppError(400, 'Le champ map_name est obligatoire')
    }

    const newMap = await prisma.mapStat.create({
      data: {
        map_name: String(map_name),
        times_played: times_played !== undefined ? Number(times_played) : 0,
        attack_win_percent: attack_win_percent ? String(attack_win_percent) : undefined,
        defense_win_percent: defense_win_percent ? String(defense_win_percent) : undefined,
      },
    })

    res.status(201).json({ message: 'Map créée avec succès', ...newMap })
  } catch (err: unknown) {
    if (
      typeof err === 'object' && err !== null &&
      'code' in err && (err as { code: string }).code === 'P2002'
    ) {
      next(new AppError(409, 'Une map avec ce nom existe déjà'))
    } else {
      next(err)
    }
  }
})

export default router
