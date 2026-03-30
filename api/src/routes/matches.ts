// api/src/routes/matches.ts

import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../client.js'
import { requireAuth } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()

/**
 * GET /api/matches
 * Retourne la liste des matchs avec filtres optionnels.
 * Query params :
 *   ?team=SEN       — filtre sur team1 OU team2 (insensible à la casse)
 *   ?stage=Regular  — filtre sur la colonne stage (contient, insensible à la casse)
 *   ?status=Completed — filtre exact sur status
 *   ?event_id=42    — filtre sur l'event_id (entier)
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { team, stage, status, event_id } = req.query

    const where: Record<string, unknown> = {}

    if (typeof team === 'string' && team.trim() !== '') {
      where.OR = [
        { team1: { contains: team, mode: 'insensitive' } },
        { team2: { contains: team, mode: 'insensitive' } },
      ]
    }

    if (typeof stage === 'string' && stage.trim() !== '') {
      where.stage = { contains: stage, mode: 'insensitive' }
    }

    if (typeof status === 'string' && status.trim() !== '') {
      where.status = { contains: status, mode: 'insensitive' }
    }

    if (typeof event_id === 'string' && event_id.trim() !== '') {
      const parsed = parseInt(event_id, 10)
      if (isNaN(parsed)) {
        throw new AppError(400, 'Le paramètre event_id doit être un entier valide')
      }
      where.event_id = parsed
    }

    const matches = await prisma.match.findMany({
      where,
      orderBy: { match_id: 'desc' },
    })

    res.json(matches)
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/matches/:id
 * Retourne un match complet avec ses relations :
 * maps, playerStats, economy, performance.
 *
 * Paramètre :
 * id (int, obligatoire) : identifiant du match
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id as string, 10)
    if (isNaN(id)) {
      throw new AppError(400, "L'identifiant du match doit être un entier valide")
    }

    const match = await prisma.match.findUnique({
      where: { match_id: id },
      include: {
        maps: true,
        playerStats: true,
        economy: true,
        performance: true,
      },
    })

    if (!match) {
      throw new AppError(404, 'Aucun match trouvé avec cet identifiant')
    }

    res.json(match)
  } catch (err) {
    next(err)
  }
})

/**
 * POST /api/matches
 * Crée un nouveau match (match_id auto-incrémenté).
 * Body requis : team1, team2, event_id (Int)
 * Body optionnel : date_matches, time_matches, score1, score2, score, winner, status, week, stage, match_title, event, date_overview, format, teams, maps_played, patch, pick_ban_info
 */
router.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      team1,
      team2,
      event_id,
      date_matches,
      time_matches,
      score1,
      score2,
      score,
      winner,
      status,
      week,
      stage,
      match_title,
      event,
      date_overview,
      format,
      teams,
      maps_played,
      patch,
      pick_ban_info,
    } = req.body

    if (!team1 || !team2) {
      throw new AppError(400, 'Les champs team1 et team2 sont obligatoires')
    }
    if (event_id === undefined || event_id === null) {
      throw new AppError(400, 'Le champ event_id est obligatoire')
    }

    const newMatch = await prisma.match.create({
      data: {
        team1: String(team1),
        team2: String(team2),
        event_id: Number(event_id),
        date_matches: date_matches ? String(date_matches) : undefined,
        time_matches: time_matches ? String(time_matches) : undefined,
        score1: score1 !== undefined ? Number(score1) : 0,
        score2: score2 !== undefined ? Number(score2) : 0,
        score: score ? String(score) : undefined,
        winner: winner ? String(winner) : undefined,
        status: status ? String(status) : 'Completed',
        week: week ? String(week) : undefined,
        stage: stage ? String(stage) : undefined,
        match_title: match_title ? String(match_title) : undefined,
        event: event ? String(event) : undefined,
        date_overview: date_overview ? new Date(date_overview) : undefined,
        format: format ? String(format) : undefined,
        teams: teams ? String(teams) : undefined,
        maps_played: maps_played !== undefined ? Number(maps_played) : undefined,
        patch: patch ? String(patch) : undefined,
        pick_ban_info: pick_ban_info ? String(pick_ban_info) : undefined,
      },
    })

    res.status(201).json({ message: 'Match créé avec succès', ...newMatch })
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code: string }).code === 'P2003'
    ) {
      next(new AppError(400, "L'event_id fourni ne correspond à aucun événement existant"))
    } else {
      next(err)
    }
  }
})

/**
 * PUT /api/matches/:id
 * Remplace totalement les données d'un match.
 * Body requis : team1, team2, event_id
 * Body optionnel : tous les autres champs (absents → null)
 */
router.put('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id as string, 10)
    if (isNaN(id)) {
      throw new AppError(400, "L'identifiant du match doit être un entier valide")
    }
    const existing = await prisma.match.findUnique({ where: { match_id: id } })
    if (!existing) {
      throw new AppError(404, 'Aucun match trouvé avec cet identifiant')
    }

    const {
      team1,
      team2,
      event_id,
      date_matches,
      time_matches,
      score1,
      score2,
      score,
      winner,
      status,
      week,
      stage,
      match_title,
      event,
      date_overview,
      format,
      teams,
      maps_played,
      patch,
      pick_ban_info,
    } = req.body

    if (!team1 || !team2) {
      throw new AppError(400, 'Les champs team1 et team2 sont obligatoires')
    }
    if (event_id === undefined || event_id === null) {
      throw new AppError(400, 'Le champ event_id est obligatoire')
    }

    const updated = await prisma.match.update({
      where: { match_id: id },
      data: {
        team1: String(team1),
        team2: String(team2),
        event_id: Number(event_id),
        date_matches: date_matches !== undefined ? String(date_matches) : null,
        time_matches: time_matches !== undefined ? String(time_matches) : null,
        score1: score1 !== undefined ? Number(score1) : 0,
        score2: score2 !== undefined ? Number(score2) : 0,
        score: score !== undefined ? String(score) : null,
        winner: winner !== undefined ? String(winner) : null,
        status: status !== undefined ? String(status) : 'Completed',
        week: week !== undefined ? String(week) : null,
        stage: stage !== undefined ? String(stage) : null,
        match_title: match_title !== undefined ? String(match_title) : null,
        event: event !== undefined ? String(event) : null,
        date_overview: date_overview !== undefined ? new Date(date_overview) : null,
        format: format !== undefined ? String(format) : null,
        teams: teams !== undefined ? String(teams) : null,
        maps_played: maps_played !== undefined ? Number(maps_played) : null,
        patch: patch !== undefined ? String(patch) : null,
        pick_ban_info: pick_ban_info !== undefined ? String(pick_ban_info) : null,
      },
    })
    res.status(200).json({ message: 'Match mis à jour avec succès', ...updated })
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code: string }).code === 'P2003'
    ) {
      next(new AppError(400, "L'event_id fourni ne correspond à aucun événement existant"))
    } else {
      next(err)
    }
  }
})

/**
 * PATCH /api/matches/:id
 * Met à jour partiellement les données d'un match.
 * Body optionnel : n'importe quel sous-ensemble de champs
 */
router.patch('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id as string, 10)
    if (isNaN(id)) {
      throw new AppError(400, "L'identifiant du match doit être un entier valide")
    }
    const existing = await prisma.match.findUnique({ where: { match_id: id } })
    if (!existing) {
      throw new AppError(404, 'Aucun match trouvé avec cet identifiant')
    }

    const {
      team1,
      team2,
      event_id,
      date_matches,
      time_matches,
      score1,
      score2,
      score,
      winner,
      status,
      week,
      stage,
      match_title,
      event,
      date_overview,
      format,
      teams,
      maps_played,
      patch,
      pick_ban_info,
    } = req.body

    const data: Record<string, unknown> = {}
    if (team1 !== undefined) data.team1 = String(team1)
    if (team2 !== undefined) data.team2 = String(team2)
    if (event_id !== undefined) data.event_id = Number(event_id)
    if (date_matches !== undefined) data.date_matches = String(date_matches)
    if (time_matches !== undefined) data.time_matches = String(time_matches)
    if (score1 !== undefined) data.score1 = Number(score1)
    if (score2 !== undefined) data.score2 = Number(score2)
    if (score !== undefined) data.score = String(score)
    if (winner !== undefined) data.winner = String(winner)
    if (status !== undefined) data.status = String(status)
    if (week !== undefined) data.week = String(week)
    if (stage !== undefined) data.stage = String(stage)
    if (match_title !== undefined) data.match_title = String(match_title)
    if (event !== undefined) data.event = String(event)
    if (date_overview !== undefined) data.date_overview = new Date(date_overview)
    if (format !== undefined) data.format = String(format)
    if (teams !== undefined) data.teams = String(teams)
    if (maps_played !== undefined) data.maps_played = Number(maps_played)
    if (patch !== undefined) data.patch = String(patch)
    if (pick_ban_info !== undefined) data.pick_ban_info = String(pick_ban_info)

    const updated = await prisma.match.update({ where: { match_id: id }, data })
    res.status(200).json({ message: 'Match mis à jour partiellement', ...updated })
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code: string }).code === 'P2003'
    ) {
      next(new AppError(400, "L'event_id fourni ne correspond à aucun événement existant"))
    } else {
      next(err)
    }
  }
})

/**
 * DELETE /api/matches/:id
 * Supprime un match et toutes ses données associées (cascade).
 */
router.delete('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id as string, 10)
    if (isNaN(id)) {
      throw new AppError(400, "L'identifiant du match doit être un entier valide")
    }
    const existing = await prisma.match.findUnique({ where: { match_id: id } })
    if (!existing) {
      throw new AppError(404, 'Aucun match trouvé avec cet identifiant')
    }

    await prisma.match.delete({ where: { match_id: id } })
    res.status(200).json({ message: `Match ${id} supprimé avec succès` })
  } catch (err) {
    next(err)
  }
})

export default router
