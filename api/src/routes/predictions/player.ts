// api/src/routes/predictions/player.ts

import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../../client.js'
import { requireAuth } from '../../middleware/auth.js'
import { AppError } from '../../middleware/errorHandler.js'

const router = Router()

/**
 * GET /api/predictions/player/:id  🔒
 *
 * Prédit le niveau de performance d'un joueur par rapport à la moyenne globale.
 *
 * Logique :
 *  1. Stats du joueur (rating, ACS, K/D, ADR)
 *  2. Moyennes globales de tous les joueurs
 *  3. Score de performance = moyenne pondérée des z-scores sur les 4 indicateurs
 *  4. Niveau : Elite / Très bon / Au-dessus de la moyenne / Dans la moyenne / En dessous
 */
router.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (isNaN(id)) {
      throw new AppError(400, 'L\'identifiant du joueur doit être un entier valide')
    }

    // ── 1. Joueur ────────────────────────────────────────────────────────
    const player = await prisma.playerStat.findUnique({
      where: { player_id: id },
    })
    if (!player) {
      throw new AppError(404, `Aucun joueur trouvé avec l'identifiant ${id}`)
    }

    // ── 2. Moyennes globales ──────────────────────────────────────────────
    const agg = await prisma.playerStat.aggregate({
      _avg: { rating: true, acs: true, kd_ratio: true, adr: true },
      _count: { player_id: true },
    })

    const avgRating = Number(agg._avg.rating ?? 0)
    const avgAcs    = Number(agg._avg.acs    ?? 0)
    const avgKd     = Number(agg._avg.kd_ratio ?? 0)
    const avgAdr    = Number(agg._avg.adr    ?? 0)
    const totalPlayers = agg._count.player_id

    // ── 3. Score de performance (écart à la moyenne, pondéré) ────────────
    // Poids : rating 40%, ACS 30%, K/D 20%, ADR 10%
    const safeDiv = (val: number, avg: number) => avg === 0 ? 0 : (val - avg) / avg * 100

    const pRating = safeDiv(Number(player.rating ?? 0), avgRating)
    const pAcs    = safeDiv(Number(player.acs    ?? 0), avgAcs)
    const pKd     = safeDiv(Number(player.kd_ratio ?? 0), avgKd)
    const pAdr    = safeDiv(Number(player.adr    ?? 0), avgAdr)

    const scorePerf = Math.round(0.4 * pRating + 0.3 * pAcs + 0.2 * pKd + 0.1 * pAdr)

    // ── 4. Niveau ────────────────────────────────────────────────────────
    let niveau: string
    if      (scorePerf >= 15)  niveau = 'Elite'
    else if (scorePerf >= 8)   niveau = 'Très bon'
    else if (scorePerf >= 2)   niveau = 'Au-dessus de la moyenne'
    else if (scorePerf >= -5)  niveau = 'Dans la moyenne'
    else                        niveau = 'En dessous de la moyenne'

    res.json({
      joueur: {
        player_id:    player.player_id,
        pseudo:       player.player,
        nom:          player.player_name,
        equipe:       player.team,
        agents:       player.agents,
        rounds_joues: player.rounds,
      },
      stats: {
        rating:   player.rating   !== null ? Number(player.rating)   : null,
        acs:      player.acs      !== null ? Number(player.acs)      : null,
        kd_ratio: player.kd_ratio !== null ? Number(player.kd_ratio) : null,
        adr:      player.adr      !== null ? Number(player.adr)      : null,
        kast:     player.kast,
        hs:       player.hs_percent,
      },
      moyennes_globales: {
        rating:         Math.round(avgRating * 100) / 100,
        acs:            Math.round(avgAcs    * 10)  / 10,
        kd_ratio:       Math.round(avgKd     * 100) / 100,
        adr:            Math.round(avgAdr    * 10)  / 10,
        nombre_joueurs: totalPlayers,
      },
      prediction: {
        score_performance: scorePerf,
        niveau,
        detail: {
          ecart_rating: `${pRating >= 0 ? '+' : ''}${Math.round(pRating)}%`,
          ecart_acs:    `${pAcs    >= 0 ? '+' : ''}${Math.round(pAcs)}%`,
          ecart_kd:     `${pKd     >= 0 ? '+' : ''}${Math.round(pKd)}%`,
          ecart_adr:    `${pAdr    >= 0 ? '+' : ''}${Math.round(pAdr)}%`,
        },
        methode: 'Écart pondéré à la moyenne (rating 40%, ACS 30%, K/D 20%, ADR 10%)',
      },
    })
  } catch (err) {
    next(err)
  }
})

export default router
