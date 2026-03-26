// api/tests/predictions/player.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    playerStat: {
      findUnique: vi.fn(),
      aggregate: vi.fn(),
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

const mockPlayer = {
  player_id: 1,
  player: 'TenZ',
  player_name: 'Tyson Ngo',
  team: 'SEN',
  agents: 'Jett,Reyna',
  agents_count: 2,
  rounds: 500,
  rating: 1.25,
  acs: 270.5,
  kd_ratio: 1.35,
  kast: '75%',
  adr: 155.0,
  kpr: 0.75,
  apr: 0.30,
  fkpr: 0.15,
  fdpr: 0.10,
  hs_percent: '28%',
  cl_percent: '10%',
  clutches: '5/12',
  k_max: 32,
  kills: 375,
  deaths: 278,
  assists: 150,
  first_kills: 75,
  first_deaths: 50,
}

const mockAgg = {
  _avg: { rating: 1.05, acs: 220.0, kd_ratio: 1.0, adr: 130.0 },
  _count: { player_id: 200 },
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(prisma.user.findUnique).mockResolvedValue(VALID_USER)
})

// ─── GET /api/predictions/player/:id ─────────────────────────────────────────

describe('GET /api/predictions/player/:id', () => {
  it('retourne 401 sans token', async () => {
    const res = await request(app).get('/api/predictions/player/1')
    expect(res.status).toBe(401)
  })

  it("retourne 400 si l'id n'est pas un entier", async () => {
    const res = await request(app)
      .get('/api/predictions/player/abc')
      .set(authHeader())
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/entier/i)
  })

  it("retourne 404 si le joueur n'existe pas", async () => {
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(null)
    const res = await request(app)
      .get('/api/predictions/player/9999')
      .set(authHeader())
    expect(res.status).toBe(404)
  })

  it('retourne la prédiction avec les champs attendus', async () => {
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(mockPlayer as never)
    vi.mocked(prisma.playerStat.aggregate).mockResolvedValueOnce(mockAgg as never)

    const res = await request(app)
      .get('/api/predictions/player/1')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('joueur')
    expect(res.body).toHaveProperty('stats')
    expect(res.body).toHaveProperty('moyennes_globales')
    expect(res.body).toHaveProperty('prediction')
    expect(res.body.prediction).toHaveProperty('niveau')
    expect(res.body.prediction).toHaveProperty('score_performance')
    expect(res.body.prediction).toHaveProperty('detail')
    expect(res.body.moyennes_globales.nombre_joueurs).toBe(200)
  })

  it('attribue le niveau "Elite" à un joueur très au-dessus de la moyenne', async () => {
    const elitePlayer = { ...mockPlayer, rating: 1.5, acs: 350, kd_ratio: 1.8, adr: 200 }
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(elitePlayer as never)
    vi.mocked(prisma.playerStat.aggregate).mockResolvedValueOnce(mockAgg as never)

    const res = await request(app)
      .get('/api/predictions/player/1')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.niveau).toBe('Elite')
  })

  it('attribue le niveau "Très bon" à un joueur légèrement au-dessus de la moyenne', async () => {
    const tresBoPlayer = { ...mockPlayer, rating: 1.15, acs: 240, kd_ratio: 1.1, adr: 137 }
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(tresBoPlayer as never)
    vi.mocked(prisma.playerStat.aggregate).mockResolvedValueOnce(mockAgg as never)

    const res = await request(app)
      .get('/api/predictions/player/1')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.niveau).toBe('Très bon')
  })

  it('attribue le niveau "Au-dessus de la moyenne" à un joueur modérément supérieur', async () => {
    const abovePlayer = { ...mockPlayer, rating: 1.12, acs: 230, kd_ratio: 1.07, adr: 135 }
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(abovePlayer as never)
    vi.mocked(prisma.playerStat.aggregate).mockResolvedValueOnce(mockAgg as never)

    const res = await request(app)
      .get('/api/predictions/player/1')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.niveau).toBe('Au-dessus de la moyenne')
  })

  it('attribue le niveau "Dans la moyenne" à un joueur proche des moyennes', async () => {
    const avgPlayer = { ...mockPlayer, rating: 1.04, acs: 218, kd_ratio: 0.99, adr: 129 }
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(avgPlayer as never)
    vi.mocked(prisma.playerStat.aggregate).mockResolvedValueOnce(mockAgg as never)

    const res = await request(app)
      .get('/api/predictions/player/1')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.niveau).toBe('Dans la moyenne')
  })

  it('attribue le niveau "En dessous de la moyenne" à un joueur faible', async () => {
    const weakPlayer = { ...mockPlayer, rating: 0.7, acs: 150, kd_ratio: 0.65, adr: 90 }
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(weakPlayer as never)
    vi.mocked(prisma.playerStat.aggregate).mockResolvedValueOnce(mockAgg as never)

    const res = await request(app)
      .get('/api/predictions/player/1')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.niveau).toBe('En dessous de la moyenne')
  })

  it('gère les stats nulles du joueur (valeurs ?? 0)', async () => {
    const nullStatsPlayer = { ...mockPlayer, rating: null, acs: null, kd_ratio: null, adr: null }
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(nullStatsPlayer as never)
    vi.mocked(prisma.playerStat.aggregate).mockResolvedValueOnce(mockAgg as never)

    const res = await request(app)
      .get('/api/predictions/player/1')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.stats.rating).toBeNull()
    expect(res.body.stats.acs).toBeNull()
  })

  it('gère les moyennes globales nulles (avg ?? 0 → safeDiv avec avg = 0)', async () => {
    const nullAvgAgg = {
      _avg: { rating: null, acs: null, kd_ratio: null, adr: null },
      _count: { player_id: 0 },
    }
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(mockPlayer as never)
    vi.mocked(prisma.playerStat.aggregate).mockResolvedValueOnce(nullAvgAgg as never)

    const res = await request(app)
      .get('/api/predictions/player/1')
      .set(authHeader())

    expect(res.status).toBe(200)
    // Avec avg = 0, safeDiv retourne 0 pour tout → scorePerf = 0 → "Dans la moyenne"
    expect(res.body.prediction.score_performance).toBe(0)
  })
})
