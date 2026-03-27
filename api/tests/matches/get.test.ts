// api/tests/matches/get.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    match: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
  },
}))

import { app } from '../../src/app.js'
import { prisma } from '../../src/client.js'

const mockMatch1 = {
  match_id: 1,
  date_matches: '2024-01-20',
  time_matches: '18:00',
  team1: 'SEN',
  score1: 2,
  team2: 'NRG',
  score2: 1,
  score: '2-1',
  winner: 'SEN',
  status: 'Completed',
  week: 'Week 1',
  stage: 'Regular Season',
  match_title: 'SEN vs NRG',
  event: 'VCT Americas',
  date_overview: null,
  format: 'Bo3',
  teams: 'SEN,NRG',
  maps_played: 3,
  patch: '8.01',
  pick_ban_info: null,
  event_id: 42,
}

const mockMatch2 = {
  match_id: 2,
  date_matches: '2024-01-21',
  time_matches: '20:00',
  team1: 'PRX',
  score1: 2,
  team2: 'T1',
  score2: 0,
  score: '2-0',
  winner: 'PRX',
  status: 'Completed',
  week: 'Week 1',
  stage: 'Playoffs',
  match_title: 'PRX vs T1',
  event: 'VCT Pacific',
  date_overview: null,
  format: 'Bo3',
  teams: 'PRX,T1',
  maps_played: 2,
  patch: '8.01',
  pick_ban_info: null,
  event_id: 43,
}

// ─── GET /api/matches ─────────────────────────────────────────────────────────

describe('GET /api/matches', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : GET /api/matches — liste sans filtre
   * Objectif: Vérifier que tous les matchs sont retournés quand aucun paramètre de filtrage n'est fourni
   * Retourne: HTTP 200 — tableau de 2 matchs
   */
  it('retourne 200 avec tous les matchs sans filtre', async () => {
    vi.mocked(prisma.match.findMany).mockResolvedValueOnce([mockMatch1, mockMatch2])
    const res = await request(app).get('/api/matches')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
  })

  /**
   * Test    : GET /api/matches — filtre par équipe via ?team=SEN
   * Objectif: Vérifier que le paramètre team filtre les matchs où SEN joue (team1 ou team2), en mode insensible à la casse
   * Retourne: HTTP 200 — tableau de 1 match, Prisma appelé avec OR [{ team1: contains SEN }, { team2: contains SEN }]
   */
  it('filtre par équipe avec ?team=SEN', async () => {
    vi.mocked(prisma.match.findMany).mockResolvedValueOnce([mockMatch1])
    const res = await request(app).get('/api/matches?team=SEN')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(prisma.match.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: [
            { team1: { contains: 'SEN', mode: 'insensitive' } },
            { team2: { contains: 'SEN', mode: 'insensitive' } },
          ],
        }),
      }),
    )
  })

  /**
   * Test    : GET /api/matches — filtre par stage via ?stage=Regular
   * Objectif: Vérifier que le paramètre stage filtre les matchs selon la phase de compétition, en mode insensible à la casse
   * Retourne: HTTP 200 — Prisma appelé avec where.stage: { contains: 'Regular', mode: 'insensitive' }
   */
  it('filtre par stage avec ?stage=Regular', async () => {
    vi.mocked(prisma.match.findMany).mockResolvedValueOnce([mockMatch1])
    const res = await request(app).get('/api/matches?stage=Regular')
    expect(res.status).toBe(200)
    expect(prisma.match.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          stage: { contains: 'Regular', mode: 'insensitive' },
        }),
      }),
    )
  })

  /**
   * Test    : GET /api/matches — filtre par statut via ?status=Completed
   * Objectif: Vérifier que le paramètre status filtre les matchs selon leur état, en mode insensible à la casse
   * Retourne: HTTP 200 — Prisma appelé avec where.status: { contains: 'Completed', mode: 'insensitive' }
   */
  it('filtre par status avec ?status=Completed', async () => {
    vi.mocked(prisma.match.findMany).mockResolvedValueOnce([mockMatch1, mockMatch2])
    const res = await request(app).get('/api/matches?status=Completed')
    expect(res.status).toBe(200)
    expect(prisma.match.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: { contains: 'Completed', mode: 'insensitive' },
        }),
      }),
    )
  })

  /**
   * Test    : GET /api/matches — filtre par événement via ?event_id=42
   * Objectif: Vérifier que le paramètre event_id filtre exactement les matchs appartenant à cet événement
   * Retourne: HTTP 200 — Prisma appelé avec where.event_id: 42
   */
  it('filtre par event_id avec ?event_id=42', async () => {
    vi.mocked(prisma.match.findMany).mockResolvedValueOnce([mockMatch1])
    const res = await request(app).get('/api/matches?event_id=42')
    expect(res.status).toBe(200)
    expect(prisma.match.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ event_id: 42 }),
      }),
    )
  })

  /**
   * Test    : GET /api/matches — event_id non numérique
   * Objectif: Vérifier que la validation retourne 400 si event_id n'est pas un entier valide
   * Retourne: HTTP 400 — réponse avec propriété error
   */
  it("retourne 400 si event_id n'est pas un entier", async () => {
    const res = await request(app).get('/api/matches?event_id=abc')
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })
})

// ─── GET /api/matches/:id ─────────────────────────────────────────────────────

describe('GET /api/matches/:id', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : GET /api/matches/:id — match trouvé avec toutes ses relations
   * Objectif: Vérifier que le match et ses relations (maps, playerStats, economy, performance) sont retournés
   * Retourne: HTTP 200 — objet avec match_id=1, propriétés maps et playerStats
   */
  it('retourne 200 avec le match et ses relations', async () => {
    const matchWithRelations = {
      ...mockMatch1,
      maps: [],
      playerStats: [],
      economy: [],
      performance: [],
    }
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(matchWithRelations)
    const res = await request(app).get('/api/matches/1')
    expect(res.status).toBe(200)
    expect(res.body.match_id).toBe(1)
    expect(res.body).toHaveProperty('maps')
    expect(res.body).toHaveProperty('playerStats')
  })

  /**
   * Test    : GET /api/matches/:id — match introuvable
   * Objectif: Vérifier qu'un identifiant inconnu déclenche une erreur 404 avec message explicite
   * Retourne: HTTP 404 — réponse avec propriété error
   */
  it("retourne 404 si le match n'existe pas", async () => {
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(null)
    const res = await request(app).get('/api/matches/999')
    expect(res.status).toBe(404)
    expect(res.body).toHaveProperty('error')
  })

  /**
   * Test    : GET /api/matches/:id — identifiant non numérique
   * Objectif: Vérifier que la validation de l'id retourne 400 si la valeur n'est pas un entier
   * Retourne: HTTP 400 — réponse avec propriété error
   */
  it("retourne 400 si l'id n'est pas un entier", async () => {
    const res = await request(app).get('/api/matches/abc')
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })
})
