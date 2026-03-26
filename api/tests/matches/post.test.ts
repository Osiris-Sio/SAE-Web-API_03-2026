// api/tests/matches/post.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    match: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
    user: {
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

const mockUser = {
  user_id: 1,
  username: 'admin',
  email: 'admin@example.com',
  password_hash: 'hash',
  token: 'valid-token',
  created_at: new Date(),
}

// ─── POST /api/matches ────────────────────────────────────────────────────────

describe('POST /api/matches', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it("retourne 401 si aucun token n'est fourni", async () => {
    const res = await request(app)
      .post('/api/matches')
      .send({ match_id: 3, team1: 'SEN', team2: 'NRG', event_id: 42 })
    expect(res.status).toBe(401)
  })

  it('retourne 400 si match_id est absent', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .post('/api/matches')
      .set('Authorization', 'Bearer valid-token')
      .send({ team1: 'SEN', team2: 'NRG', event_id: 42 })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('retourne 400 si team1/team2 est absent', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .post('/api/matches')
      .set('Authorization', 'Bearer valid-token')
      .send({ match_id: 3, team2: 'NRG', event_id: 42 })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('retourne 400 si event_id est absent', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .post('/api/matches')
      .set('Authorization', 'Bearer valid-token')
      .send({ match_id: 3, team1: 'SEN', team2: 'NRG' })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('retourne 201 avec le match créé si les données sont valides', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.create).mockResolvedValueOnce(mockMatch1)
    const res = await request(app)
      .post('/api/matches')
      .set('Authorization', 'Bearer valid-token')
      .send({ match_id: 1, team1: 'SEN', team2: 'NRG', event_id: 42 })
    expect(res.status).toBe(201)
    expect(res.body.match_id).toBe(1)
    expect(res.body.team1).toBe('SEN')
  })

  it('retourne 201 avec tous les champs optionnels fournis', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.create).mockResolvedValueOnce(mockMatch1)
    const res = await request(app)
      .post('/api/matches')
      .set('Authorization', 'Bearer valid-token')
      .send({
        match_id: 1, team1: 'SEN', team2: 'NRG', event_id: 42,
        date_matches: '2024-01-20', time_matches: '18:00',
        score1: 2, score2: 1, score: '2-1', winner: 'SEN', status: 'Completed',
        week: 'Week 1', stage: 'Regular Season', match_title: 'SEN vs NRG',
        event: 'VCT Americas', date_overview: '2024-01-20T00:00:00.000Z',
        format: 'Bo3', teams: 'SEN,NRG', maps_played: 3,
        patch: '8.01', pick_ban_info: 'SEN picked Ascent',
      })
    expect(res.status).toBe(201)
  })

  it("retourne 400 si l'event_id ne correspond à aucun événement (erreur FK Prisma P2003)", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.create).mockRejectedValueOnce({ code: 'P2003', message: 'FK constraint failed' })
    const res = await request(app)
      .post('/api/matches')
      .set('Authorization', 'Bearer valid-token')
      .send({ match_id: 3, team1: 'SEN', team2: 'NRG', event_id: 9999 })
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/event_id/i)
  })

  it('retourne 500 si une erreur inattendue se produit lors de la création', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.create).mockRejectedValueOnce(new Error('Unexpected DB error'))
    const res = await request(app)
      .post('/api/matches')
      .set('Authorization', 'Bearer valid-token')
      .send({ match_id: 3, team1: 'SEN', team2: 'NRG', event_id: 1 })
    expect(res.status).toBe(500)
  })
})

// ─── Sérialisation BigInt ─────────────────────────────────────────────────────

describe('Sérialisation BigInt dans les réponses JSON', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('convertit les BigInt en nombres dans la réponse JSON', async () => {
    vi.mocked(prisma.match.findMany).mockResolvedValueOnce([
      { ...mockMatch1, match_id: BigInt(1) },
    ] as never)
    const res = await request(app).get('/api/matches')
    expect(res.status).toBe(200)
    expect(res.body[0].match_id).toBe(1)
  })
})
