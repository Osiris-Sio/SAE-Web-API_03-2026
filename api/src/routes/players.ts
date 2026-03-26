import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../client.js'
import { requireAuth } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()

/**
 * GET /api/players
 * Retourne tous les joueurs.
 * Query params :
 *   ?team=TeamName  — filtre par équipe
 *   ?agent=AgentName  — filtre par agent joué
 *   ?sort=columnName  — tri décroissant (rating, acs, kd_ratio, adr, rounds)
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { team, agent, sort } = req.query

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
 * 
 * Paramètre :
 * id (int, obligatoire) : identifiant du joueur
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (isNaN(id)) {
      throw new AppError(400, 'L\'identifiant du joueur doit être un entier valide')
    }
    const player = await prisma.playerStat.findUnique({
      where: { player_id: id },
    })
    if (!player) {
      throw new AppError(404, `Aucun joueur trouvé avec l'identifiant ${id}`)
    }
    res.status(200).json(player)
  } catch (err) {
    next(err)
  }
})

/**
 * POST /api/players
 * Crée un nouveau joueur (player_id auto-incrémenté).
 * Body requis : player (pseudo)
 */
router.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      player, player_name, team, agents, agents_count,
      rounds, rating, acs, kd_ratio, kast, adr, kpr, apr,
      fkpr, fdpr, hs_percent, cl_percent, clutches, k_max,
      kills, deaths, assists, first_kills, first_deaths,
    } = req.body

    if (!player || String(player).trim() === '') {
      throw new AppError(400, 'Le champ player est obligatoire')
    }

    const newPlayer = await prisma.playerStat.create({
      data: {
        player: String(player),
        player_name: player_name ? String(player_name) : undefined,
        team: team ? String(team) : undefined,
        agents: agents ? String(agents) : undefined,
        agents_count: agents_count !== undefined ? Number(agents_count) : undefined,
        rounds: rounds !== undefined ? Number(rounds) : 0,
        rating: rating !== undefined ? Number(rating) : undefined,
        acs: acs !== undefined ? Number(acs) : undefined,
        kd_ratio: kd_ratio !== undefined ? Number(kd_ratio) : undefined,
        kast: kast ? String(kast) : undefined,
        adr: adr !== undefined ? Number(adr) : undefined,
        kpr: kpr !== undefined ? Number(kpr) : undefined,
        apr: apr !== undefined ? Number(apr) : undefined,
        fkpr: fkpr !== undefined ? Number(fkpr) : undefined,
        fdpr: fdpr !== undefined ? Number(fdpr) : undefined,
        hs_percent: hs_percent ? String(hs_percent) : undefined,
        cl_percent: cl_percent ? String(cl_percent) : undefined,
        clutches: clutches ? String(clutches) : undefined,
        k_max: k_max !== undefined ? Number(k_max) : undefined,
        kills: kills !== undefined ? Number(kills) : undefined,
        deaths: deaths !== undefined ? Number(deaths) : undefined,
        assists: assists !== undefined ? Number(assists) : undefined,
        first_kills: first_kills !== undefined ? Number(first_kills) : undefined,
        first_deaths: first_deaths !== undefined ? Number(first_deaths) : undefined,
      },
    })

    res.status(201).json({ message: 'Joueur créé avec succès', ...newPlayer })
  } catch (err) {
    next(err)
  }
})

export default router
