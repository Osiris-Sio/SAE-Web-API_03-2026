// api/src/routes/predictions/duel.ts

import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../../client.js'
import { requireAuth } from '../../middleware/auth.js'
import { AppError } from '../../middleware/errorHandler.js'

const router = Router()

/**
 * GET /api/predictions/duel?player_a=X&player_b=Y
 *
 * Prédit le vainqueur potentiel d'un 1v1 entre deux joueurs professionnels.
 * Utilise la fonction SQL get_duel_predict() basée sur l'ACS et le K/D ratio.
 *
 * Paramètres :
 *  player_a (string, obligatoire) : pseudo du premier joueur (ex: "TenZ")
 *  player_b (string, obligatoire) : pseudo du deuxième joueur (ex: "ScreaM")
 *
 * Logique :
 *  - Appelle la fonction PL/pgSQL get_duel_predict(player_a, player_b)
 *  - Parse la réponse texte en JSON structuré exploitable côté client
 *  - Retourne le gagnant prédit et les probabilités de chaque joueur
 */
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { player_a, player_b } = req.query

    if (!player_a || typeof player_a !== 'string') {
      throw new AppError(400, 'Le paramètre player_a est obligatoire')
    }
    if (!player_b || typeof player_b !== 'string') {
      throw new AppError(400, 'Le paramètre player_b est obligatoire')
    }

    // Appel de la fonction SQL
    const rows = await prisma.$queryRaw<{ get_duel_predict: string }[]>`
      SELECT get_duel_predict(${player_a}, ${player_b})
    `
    const raw = rows[0]?.get_duel_predict ?? ''

    // La fonction retourne une erreur texte si les joueurs sont introuvables
    if (raw.startsWith('Erreur')) {
      throw new AppError(404, raw)
    }

    // Parse la réponse : "Potentiel gagnant : TenZ (TenZ : 62.45% | ScreaM : 37.55%)"
    const winnerMatch = raw.match(/Potentiel gagnant\s*:\s*(.+?)\s*\(/)
    const probAMatch = raw.match(new RegExp(`${escapeRegex(player_a)}\\s*:\\s*([\\d.]+)%`))
    const probBMatch = raw.match(new RegExp(`${escapeRegex(player_b)}\\s*:\\s*([\\d.]+)%`))

    const winner = winnerMatch?.[1] ?? null
    const prob_a = probAMatch ? parseFloat(probAMatch[1]) : null
    const prob_b = probBMatch ? parseFloat(probBMatch[1]) : null

    res.json({
      player_a,
      player_b,
      gagnant_predit: winner,
      probabilites: {
        [player_a]: prob_a !== null ? `${prob_a}%` : null,
        [player_b]: prob_b !== null ? `${prob_b}%` : null,
      },
      egalite: winner === 'Égalité',
      methode: 'Score de puissance = (ACS × 0.4) + (K/D × 60)',
      raw,
    })
  } catch (err) {
    next(err)
  }
})

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export default router
