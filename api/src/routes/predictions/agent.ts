// api/src/routes/predictions/agent.ts

import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../../client.js'
import { requireAuth } from '../../middleware/auth.js'
import { AppError } from '../../middleware/errorHandler.js'

const router = Router()

/**
 * GET /api/predictions/agent?name=X
 *
 * Donne les statistiques de pick rate et de performance d'un agent.
 * Utile pour prédire si une équipe a intérêt à jouer un agent donné.
 *
 * Paramètre :
 *  name (string, obligatoire) : nom de l'agent (ex: "Jett")
 *
 * Logique :
 * 1. Récupérer les stats globales de l'agent (pick rate, win rate)
 * 2. Récupérer les joueurs qui ont joué cet agent et leurs stats
 * 3. Calculer la moyenne des performances des joueurs spécialisés sur cet agent
 * 4. Donner une recommandation de pick basée sur le pick rate global et les performances des joueurs spécialisés
 *
 */
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.query
    if (!name || typeof name !== 'string') {
      throw new AppError(400, 'Le paramètre name est obligatoire')
    }

    // ── 1. Stats globales de l'agent ─────────────────────────────────────
    const agentStat = await prisma.agentStat.findFirst({
      where: { agent_name: { equals: name, mode: 'insensitive' } },
    })
    if (!agentStat) {
      throw new AppError(404, `Aucune donnée trouvée pour l'agent "${name}"`)
    }

    // ── 2. Joueurs qui ont joué cet agent ─────────────────────────────────
    const joueurs = await prisma.playerStat.findMany({
      where: { agents: { contains: name, mode: 'insensitive' } },
      select: {
        player_id: true,
        player: true,
        team: true,
        rating: true,
        acs: true,
        kd_ratio: true,
        rounds: true,
      },
      orderBy: { rating: { sort: 'desc', nulls: 'last' } },
      take: 10,
    })

    // ── 3. Moyenne des joueurs spécialisés ────────────────────────────────
    const ratings = joueurs.map((j: { rating: any }) => Number(j.rating ?? 0)).filter((v: number) => v > 0)
    const avgRatingAgent =
      ratings.length > 0
        ? Math.round((ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length) * 100) / 100
        : null

    const acsList = joueurs.map((j: { acs: any }) => Number(j.acs ?? 0)).filter((v: number) => v > 0)
    const avgAcsAgent =
      acsList.length > 0
        ? Math.round((acsList.reduce((a: number, b: number) => a + b, 0) / acsList.length) * 10) / 10
        : null

    // ── 4. Recommandation ────────────────────────────────────────────────
    const pick = Number(agentStat.total_utilization)
    let recommandation: string
    if (pick >= 15) recommandation = 'Agent très populaire, pick fortement conseillé en compétition'
    else if (pick >= 8) recommandation = 'Agent régulièrement joué, pick viable'
    else if (pick >= 3) recommandation = 'Agent de niche, peut surprendre'
    else recommandation = 'Agent peu joué, pick risqué en compétition'

    res.json({
      agent: agentStat.agent_name,
      pick_rate_global: `${agentStat.total_utilization}%`,
      top_joueurs: joueurs.map((j: any) => ({
        player_id: j.player_id,
        pseudo: j.player,
        equipe: j.team,
        rating: j.rating !== null ? Number(j.rating) : null,
        acs: j.acs !== null ? Number(j.acs) : null,
        rounds: j.rounds,
      })),
      stats_joueurs_specialises: {
        rating_moyen: avgRatingAgent,
        acs_moyen: avgAcsAgent,
        nombre_joueurs: joueurs.length,
      },
      prediction: {
        recommandation,
        methode: 'Basé sur le pick rate global et les performances des joueurs spécialisés',
      },
    })
  } catch (err) {
    next(err)
  }
})

export default router
