// api/src/routes/predictions/winRate.ts

import { prisma } from '../../client.js'

/**
 * Calcule le win rate d'une équipe sur l'ensemble de ses matchs terminés.
 * Retourne un pourcentage (0–100), ou null si aucun match trouvé.
 */
export async function winRate(team: string): Promise<{ wins: number; total: number; rate: number } | null> {
  const matches = await prisma.match.findMany({
    where: {
      status: { contains: 'Completed', mode: 'insensitive' },
      winner: { not: null },
      OR: [
        { team1: { equals: team, mode: 'insensitive' } },
        { team2: { equals: team, mode: 'insensitive' } },
      ],
    },
    select: { winner: true },
  })

  if (matches.length === 0) return null

  const wins = matches.filter(
    (m) => m.winner?.toLowerCase() === team.toLowerCase(),
  ).length

  return {
    wins,
    total: matches.length,
    rate: Math.round((wins / matches.length) * 100),
  }
}
