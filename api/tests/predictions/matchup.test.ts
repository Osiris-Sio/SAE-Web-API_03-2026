// api/tests/predictions/matchup.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    match: {
      findMany: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
  },
}))

import { app } from '../../src/app.js'
import { prisma } from '../../src/client.js'

const VALID_USER = {
  user_id: 1,
  username: 'tester',
  email: 'tester@example.com',
  password_hash: 'hash',
  token: 'valid-token',
  created_at: new Date(),
}

function authHeader() {
  return { Authorization: 'Bearer valid-token' }
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(prisma.user.findUnique).mockResolvedValue(VALID_USER)
})

// ─── GET /api/predictions/matchup ─────────────────────────────────────────────

describe('GET /api/predictions/matchup', () => {
  it('retourne 401 sans token', async () => {
    const res = await request(app).get('/api/predictions/matchup?team1=SEN&team2=NRG')
    expect(res.status).toBe(401)
  })

  it('retourne 400 si team1 manque', async () => {
    const res = await request(app)
      .get('/api/predictions/matchup?team2=NRG')
      .set(authHeader())
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/team1.*team2/i)
  })

  it('retourne 400 si les deux équipes sont identiques', async () => {
    const res = await request(app)
      .get('/api/predictions/matchup?team1=SEN&team2=SEN')
      .set(authHeader())
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/différentes/i)
  })

  it('retourne 404 si aucune donnée trouvée pour les deux équipes', async () => {
    vi.mocked(prisma.match.findMany).mockResolvedValue([])
    const res = await request(app)
      .get('/api/predictions/matchup?team1=INCONNU1&team2=INCONNU2')
      .set(authHeader())
    expect(res.status).toBe(404)
  })

  it('retourne une prédiction valide avec données face-à-face', async () => {
    vi.mocked(prisma.match.findMany)
      .mockResolvedValueOnce([
        { match_id: 1, winner: 'SEN', date_matches: '2024-01-01', score: '2-0' },
        { match_id: 2, winner: 'NRG', date_matches: '2024-02-01', score: '2-1' },
        { match_id: 3, winner: 'SEN', date_matches: '2024-03-01', score: '2-0' },
      ] as never)
      .mockResolvedValueOnce([
        { winner: 'SEN' }, { winner: 'SEN' }, { winner: 'NRG' },
      ] as never)
      .mockResolvedValueOnce([
        { winner: 'NRG' }, { winner: 'NRG' }, { winner: 'SEN' },
      ] as never)

    const res = await request(app)
      .get('/api/predictions/matchup?team1=SEN&team2=NRG')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('team1', 'SEN')
    expect(res.body).toHaveProperty('team2', 'NRG')
    expect(res.body.face_a_face.total_matchs).toBe(3)
    expect(res.body.face_a_face.victoires_team1).toBe(2)
    expect(res.body.face_a_face.victoires_team2).toBe(1)
    expect(res.body.prediction).toHaveProperty('favori')
    expect(res.body.prediction).toHaveProperty('score_composite_team1')
    expect(res.body.prediction).toHaveProperty('score_composite_team2')
    expect(res.body.prediction).toHaveProperty('analyse')
  })

  it('retourne une prédiction basée sur win rate global si pas de face-à-face', async () => {
    vi.mocked(prisma.match.findMany)
      .mockResolvedValueOnce([] as never)
      .mockResolvedValueOnce([{ winner: 'SEN' }, { winner: 'SEN' }] as never)
      .mockResolvedValueOnce([{ winner: 'NRG' }] as never)

    const res = await request(app)
      .get('/api/predictions/matchup?team1=SEN&team2=NRG')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.face_a_face.total_matchs).toBe(0)
    expect(res.body.prediction.methode).toMatch(/win rate global/i)
  })

  it('retourne 200 avec favori "Indéterminé" si les équipes sont très proches', async () => {
    vi.mocked(prisma.match.findMany)
      .mockResolvedValueOnce([{ winner: 'SEN' }, { winner: 'NRG' }] as never)
      .mockResolvedValueOnce([{ winner: 'SEN' }, { winner: 'NRG' }] as never)
      .mockResolvedValueOnce([{ winner: 'SEN' }, { winner: 'NRG' }] as never)

    const res = await request(app)
      .get('/api/predictions/matchup?team1=SEN&team2=NRG')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.favori).toBe('Indéterminé')
  })

  it('retourne 200 avec "Légère faveur" si la différence est entre 5 et 15 points', async () => {
    // h2h 50/50 (2-2), global SEN 60%, global NRG 40% → score diff = 8 → légère faveur SEN
    vi.mocked(prisma.match.findMany)
      .mockResolvedValueOnce([
        { winner: 'SEN', match_id: 1, date_matches: null, score: null },
        { winner: 'SEN', match_id: 2, date_matches: null, score: null },
        { winner: 'NRG', match_id: 3, date_matches: null, score: null },
        { winner: 'NRG', match_id: 4, date_matches: null, score: null },
      ] as never)
      .mockResolvedValueOnce([
        { winner: 'SEN' }, { winner: 'SEN' }, { winner: 'SEN' },
        { winner: 'NRG' }, { winner: 'NRG' },
      ] as never)
      .mockResolvedValueOnce([
        { winner: 'NRG' }, { winner: 'NRG' },
        { winner: 'SEN' }, { winner: 'SEN' }, { winner: 'SEN' },
      ] as never)

    const res = await request(app)
      .get('/api/predictions/matchup?team1=SEN&team2=NRG')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.analyse).toMatch(/légère faveur/i)
    expect(res.body.prediction.favori).toBe('SEN')
  })

  it('retourne "Légère faveur" pour team2 quand son score composite est supérieur', async () => {
    // h2h 50/50 (2-2), global SEN 40%, global NRG 60% → score SEN=46 NRG=54, diff=8 → légère faveur NRG
    vi.mocked(prisma.match.findMany)
      .mockResolvedValueOnce([
        { winner: 'SEN', match_id: 1, date_matches: null, score: null },
        { winner: 'SEN', match_id: 2, date_matches: null, score: null },
        { winner: 'NRG', match_id: 3, date_matches: null, score: null },
        { winner: 'NRG', match_id: 4, date_matches: null, score: null },
      ] as never)
      .mockResolvedValueOnce([
        { winner: 'NRG' }, { winner: 'NRG' }, { winner: 'NRG' },
        { winner: 'SEN' }, { winner: 'SEN' },
      ] as never)
      .mockResolvedValueOnce([
        { winner: 'NRG' }, { winner: 'NRG' }, { winner: 'NRG' },
        { winner: 'SEN' }, { winner: 'SEN' },
      ] as never)

    const res = await request(app)
      .get('/api/predictions/matchup?team1=SEN&team2=NRG')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.analyse).toMatch(/légère faveur/i)
    expect(res.body.prediction.favori).toBe('NRG')
  })

  it('gère le cas où seule team2 a des données (globalRate1 bascule sur 50%)', async () => {
    vi.mocked(prisma.match.findMany)
      .mockResolvedValueOnce([] as never)
      .mockResolvedValueOnce([] as never)
      .mockResolvedValueOnce([{ winner: 'NRG' }, { winner: 'NRG' }] as never)

    const res = await request(app)
      .get('/api/predictions/matchup?team1=SEN&team2=NRG')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.stats_globales['SEN']).toBeNull()
    expect(res.body.stats_globales['NRG']).not.toBeNull()
    expect(res.body.prediction.favori).toBe('NRG')
  })

  it('gère le cas où seule team1 a des données (globalRate2 bascule sur 50%)', async () => {
    vi.mocked(prisma.match.findMany)
      .mockResolvedValueOnce([] as never)
      .mockResolvedValueOnce([{ winner: 'SEN' }, { winner: 'SEN' }] as never)
      .mockResolvedValueOnce([] as never)

    const res = await request(app)
      .get('/api/predictions/matchup?team1=SEN&team2=NRG')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.stats_globales['SEN']).not.toBeNull()
    expect(res.body.stats_globales['NRG']).toBeNull()
    expect(res.body.prediction.favori).toBe('SEN')
  })
})
