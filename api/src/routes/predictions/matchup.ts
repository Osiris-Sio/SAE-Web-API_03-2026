// api/src/routes/predictions/matchup.ts

import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../../client.js'
import { requireAuth } from '../../middleware/auth.js'
import { AppError } from '../../middleware/errorHandler.js'
import { winRate } from './winRate.js'

const router = Router()

/**
 * GET /api/predictions/matchup?team1=X&team2=Y  🔒
 *
 * Prédit l'issue d'un affrontement entre deux équipes.
 *
 * Logique :
 *  1. Historique face-à-face (matchs où les deux équipes se sont rencontrées)
 *  2. Win rate global de chaque équipe
 *  3. Score composite = 60 % face-à-face + 40 % win rate global
 *     → si pas d'historique face-à-face : 100 % win rate global
 *  4. Avantage : différence de score composite
 */
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { team1, team2 } = req.query

    if (!team1 || !team2 || typeof team1 !== 'string' || typeof team2 !== 'string') {
      throw new AppError(400, 'Les paramètres team1 et team2 sont obligatoires')
    }
    if (team1.trim().toLowerCase() === team2.trim().toLowerCase()) {
      throw new AppError(400, 'Les deux équipes doivent être différentes')
    }

    // ── 1. Historique face-à-face ─────────────────────────────────────────
    const h2hMatches = await prisma.match.findMany({
      where: {
        status: { contains: 'Completed', mode: 'insensitive' },
        winner: { not: null },
        OR: [
          {
            team1: { equals: team1, mode: 'insensitive' },
            team2: { equals: team2, mode: 'insensitive' },
          },
          {
            team1: { equals: team2, mode: 'insensitive' },
            team2: { equals: team1, mode: 'insensitive' },
          },
        ],
      },
      select: { match_id: true, winner: true, date_matches: true, score: true },
      orderBy: { match_id: 'desc' },
    })

    const h2hTotal = h2hMatches.length
    const h2hWins1 = h2hMatches.filter(
      (m) => m.winner?.toLowerCase() === team1.toLowerCase(),
    ).length
    const h2hWins2 = h2hTotal - h2hWins1

    // ── 2. Win rate global ────────────────────────────────────────────────
    const [global1, global2] = await Promise.all([winRate(team1), winRate(team2)])

    if (!global1 && !global2) {
      throw new AppError(404, `Aucune donnée trouvée pour "${team1}" ni "${team2}"`)
    }

    const globalRate1 = global1?.rate ?? 50
    const globalRate2 = global2?.rate ?? 50

    // ── 3. Score composite ────────────────────────────────────────────────
    let score1: number
    let score2: number

    if (h2hTotal > 0) {
      const h2hRate1 = Math.round((h2hWins1 / h2hTotal) * 100)
      const h2hRate2 = 100 - h2hRate1
      score1 = Math.round(0.6 * h2hRate1 + 0.4 * globalRate1)
      score2 = Math.round(0.6 * h2hRate2 + 0.4 * globalRate2)
    } else {
      score1 = globalRate1
      score2 = globalRate2
    }

    // ── 4. Conclusion ────────────────────────────────────────────────────
    const diff = Math.abs(score1 - score2)
    let avantage: string
    let favori: string

    if (diff <= 5) {
      avantage = 'Match très équilibré'
      favori = 'Indéterminé'
    } else if (diff <= 15) {
      favori = score1 > score2 ? team1 : team2
      avantage = `Légère faveur pour ${favori}`
    } else {
      favori = score1 > score2 ? team1 : team2
      avantage = `Nette faveur pour ${favori}`
    }

    res.json({
      team1,
      team2,
      face_a_face: {
        total_matchs: h2hTotal,
        victoires_team1: h2hWins1,
        victoires_team2: h2hWins2,
        derniers_matchs: h2hMatches.slice(0, 5),
      },
      stats_globales: {
        [team1]: global1
          ? { victoires: global1.wins, matchs_joues: global1.total, win_rate: `${global1.rate}%` }
          : null,
        [team2]: global2
          ? { victoires: global2.wins, matchs_joues: global2.total, win_rate: `${global2.rate}%` }
          : null,
      },
      prediction: {
        score_composite_team1: `${score1}%`,
        score_composite_team2: `${score2}%`,
        favori,
        analyse: avantage,
        methode: h2hTotal > 0
          ? '60% historique face-à-face + 40% win rate global'
          : 'Basé sur le win rate global (pas d\'historique face-à-face)',
      },
    })
  } catch (err) {
    next(err)
  }
})

export default router
