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
    type SortField = (typeof allowedSorts)[number]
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
    const id = parseInt(req.params.id as string, 10)
    if (isNaN(id)) {
      throw new AppError(400, "L'identifiant du joueur doit être un entier valide")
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
      player,
      player_name,
      team,
      agents,
      agents_count,
      rounds,
      rating,
      acs,
      kd_ratio,
      kast,
      adr,
      kpr,
      apr,
      fkpr,
      fdpr,
      hs_percent,
      cl_percent,
      clutches,
      k_max,
      kills,
      deaths,
      assists,
      first_kills,
      first_deaths,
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

/**
 * PUT /api/players/:id
 * Remplace totalement les données d'un joueur.
 * Body requis : player (pseudo)
 * Body optionnel : tous les autres champs (absents → null)
 */
router.put('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id as string, 10)
    if (isNaN(id)) {
      throw new AppError(400, "L'identifiant du joueur doit être un entier valide")
    }
    const existing = await prisma.playerStat.findUnique({ where: { player_id: id } })
    if (!existing) {
      throw new AppError(404, `Aucun joueur trouvé avec l'identifiant ${id}`)
    }

    const {
      player,
      player_name,
      team,
      agents,
      agents_count,
      rounds,
      rating,
      acs,
      kd_ratio,
      kast,
      adr,
      kpr,
      apr,
      fkpr,
      fdpr,
      hs_percent,
      cl_percent,
      clutches,
      k_max,
      kills,
      deaths,
      assists,
      first_kills,
      first_deaths,
    } = req.body

    if (!player || String(player).trim() === '') {
      throw new AppError(400, 'Le champ player est obligatoire')
    }

    const updated = await prisma.playerStat.update({
      where: { player_id: id },
      data: {
        player: String(player),
        player_name: player_name !== undefined ? String(player_name) : null,
        team: team !== undefined ? String(team) : null,
        agents: agents !== undefined ? String(agents) : null,
        agents_count: agents_count !== undefined ? Number(agents_count) : null,
        rounds: rounds !== undefined ? Number(rounds) : 0,
        rating: rating !== undefined ? Number(rating) : null,
        acs: acs !== undefined ? Number(acs) : null,
        kd_ratio: kd_ratio !== undefined ? Number(kd_ratio) : null,
        kast: kast !== undefined ? String(kast) : null,
        adr: adr !== undefined ? Number(adr) : null,
        kpr: kpr !== undefined ? Number(kpr) : null,
        apr: apr !== undefined ? Number(apr) : null,
        fkpr: fkpr !== undefined ? Number(fkpr) : null,
        fdpr: fdpr !== undefined ? Number(fdpr) : null,
        hs_percent: hs_percent !== undefined ? String(hs_percent) : null,
        cl_percent: cl_percent !== undefined ? String(cl_percent) : null,
        clutches: clutches !== undefined ? String(clutches) : null,
        k_max: k_max !== undefined ? Number(k_max) : null,
        kills: kills !== undefined ? Number(kills) : null,
        deaths: deaths !== undefined ? Number(deaths) : null,
        assists: assists !== undefined ? Number(assists) : null,
        first_kills: first_kills !== undefined ? Number(first_kills) : null,
        first_deaths: first_deaths !== undefined ? Number(first_deaths) : null,
      },
    })
    res.status(200).json({ message: 'Joueur mis à jour avec succès', ...updated })
  } catch (err) {
    next(err)
  }
})

/**
 * PATCH /api/players/:id
 * Met à jour partiellement les données d'un joueur.
 * Body optionnel : n'importe quel sous-ensemble de champs
 */
router.patch('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id as string, 10)
    if (isNaN(id)) {
      throw new AppError(400, "L'identifiant du joueur doit être un entier valide")
    }
    const existing = await prisma.playerStat.findUnique({ where: { player_id: id } })
    if (!existing) {
      throw new AppError(404, `Aucun joueur trouvé avec l'identifiant ${id}`)
    }

    const {
      player,
      player_name,
      team,
      agents,
      agents_count,
      rounds,
      rating,
      acs,
      kd_ratio,
      kast,
      adr,
      kpr,
      apr,
      fkpr,
      fdpr,
      hs_percent,
      cl_percent,
      clutches,
      k_max,
      kills,
      deaths,
      assists,
      first_kills,
      first_deaths,
    } = req.body

    const data: Record<string, unknown> = {}
    if (player !== undefined) data.player = String(player)
    if (player_name !== undefined) data.player_name = String(player_name)
    if (team !== undefined) data.team = String(team)
    if (agents !== undefined) data.agents = String(agents)
    if (agents_count !== undefined) data.agents_count = Number(agents_count)
    if (rounds !== undefined) data.rounds = Number(rounds)
    if (rating !== undefined) data.rating = Number(rating)
    if (acs !== undefined) data.acs = Number(acs)
    if (kd_ratio !== undefined) data.kd_ratio = Number(kd_ratio)
    if (kast !== undefined) data.kast = String(kast)
    if (adr !== undefined) data.adr = Number(adr)
    if (kpr !== undefined) data.kpr = Number(kpr)
    if (apr !== undefined) data.apr = Number(apr)
    if (fkpr !== undefined) data.fkpr = Number(fkpr)
    if (fdpr !== undefined) data.fdpr = Number(fdpr)
    if (hs_percent !== undefined) data.hs_percent = String(hs_percent)
    if (cl_percent !== undefined) data.cl_percent = String(cl_percent)
    if (clutches !== undefined) data.clutches = String(clutches)
    if (k_max !== undefined) data.k_max = Number(k_max)
    if (kills !== undefined) data.kills = Number(kills)
    if (deaths !== undefined) data.deaths = Number(deaths)
    if (assists !== undefined) data.assists = Number(assists)
    if (first_kills !== undefined) data.first_kills = Number(first_kills)
    if (first_deaths !== undefined) data.first_deaths = Number(first_deaths)

    const updated = await prisma.playerStat.update({ where: { player_id: id }, data })
    res.status(200).json({ message: 'Joueur mis à jour partiellement', ...updated })
  } catch (err) {
    next(err)
  }
})

/**
 * DELETE /api/players/:id
 * Supprime un joueur.
 */
router.delete('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id as string, 10)
    if (isNaN(id)) {
      throw new AppError(400, "L'identifiant du joueur doit être un entier valide")
    }
    const existing = await prisma.playerStat.findUnique({ where: { player_id: id } })
    if (!existing) {
      throw new AppError(404, `Aucun joueur trouvé avec l'identifiant ${id}`)
    }

    await prisma.playerStat.delete({ where: { player_id: id } })
    res.status(200).json({ message: `Joueur "${existing.player}" supprimé avec succès` })
  } catch (err) {
    next(err)
  }
})

export default router
