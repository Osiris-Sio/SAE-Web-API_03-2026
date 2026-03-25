import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../client.js'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()

/**
 * GET /api/players
 * Retourne tous les joueurs, avec possibilité de filtrer par team et/ou agent, et de trier par une colonne numérique.
 * Query params :
 *  team=TeamName  — filtre par équipe (insensible à la casse)
 *  agent=AgentName  — filtre par agent joué (insensible à la casse, match partiel autorisé)
 *  sort=columnName  — tri décroissant par la colonne spécifiée (rating, acs, kd_ratio, adr ou rounds)
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { team, agent, sort } = req.query

    // Colonnes numériques
    const allowedSorts = ['rating', 'acs', 'kd_ratio', 'adr', 'rounds'] as const
    type SortField = typeof allowedSorts[number]
    const sortField: SortField = allowedSorts.includes(sort as SortField)
      ? (sort as SortField)
      : 'rating'

    const players = await prisma.playerStat.findMany({
      where: {
        ...(team ? { team: { equals: String(team), mode: 'insensitive' } } : {}),
        ...(agent ? { agents: { contains: String(agent), mode: 'insensitive' } } : {}),
      },
      orderBy: { [sortField]: { sort: 'desc', nulls: 'last' } },
    })
    res.status(200).json(players)
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/players/:id
 * Retourne les stats d'un joueur précis, identifié par son id numérique.
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (isNaN(id)) {
      throw new AppError(400, 'Player id must be a number')
    }
    const player = await prisma.playerStat.findUnique({
      where: { player_id: id },
    })
    if (!player) {
      throw new AppError(404, `Player with id ${id} not found`)
    }
    res.status(200).json(player)
  } catch (err) {
    next(err)
  }
})

export default router
