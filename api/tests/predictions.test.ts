// api/tests/predictions.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

// Mock Prisma avant tout import de app.ts
vi.mock('../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    match: {
      findMany: vi.fn(),
    },
    playerStat: {
      findUnique: vi.fn(),
      aggregate: vi.fn(),
      findMany: vi.fn(),
    },
    agentStat: {
      findFirst: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
  },
}))

import { app } from '../src/app.js'
import { prisma } from '../src/client.js'

// ─── Helpers ──────────────────────────────────────────────────────────────────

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
    // matchs face-à-face
    vi.mocked(prisma.match.findMany)
      .mockResolvedValueOnce([
        { match_id: 1, winner: 'SEN', date_matches: '2024-01-01', score: '2-0' },
        { match_id: 2, winner: 'NRG', date_matches: '2024-02-01', score: '2-1' },
        { match_id: 3, winner: 'SEN', date_matches: '2024-03-01', score: '2-0' },
      ] as never)
      // win rate global SEN
      .mockResolvedValueOnce([
        { winner: 'SEN' }, { winner: 'SEN' }, { winner: 'NRG' },
      ] as never)
      // win rate global NRG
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
      .mockResolvedValueOnce([] as never) // pas de face-à-face
      .mockResolvedValueOnce([{ winner: 'SEN' }, { winner: 'SEN' }] as never) // global SEN
      .mockResolvedValueOnce([{ winner: 'NRG' }] as never) // global NRG

    const res = await request(app)
      .get('/api/predictions/matchup?team1=SEN&team2=NRG')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.face_a_face.total_matchs).toBe(0)
    expect(res.body.prediction.methode).toMatch(/win rate global/i)
  })

  it('retourne 200 avec favori "Indéterminé" si les équipes sont très proches', async () => {
    // face-à-face 1-1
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
})

// ─── GET /api/predictions/player/:id ─────────────────────────────────────────

describe('GET /api/predictions/player/:id', () => {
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

  it('retourne 401 sans token', async () => {
    const res = await request(app).get('/api/predictions/player/1')
    expect(res.status).toBe(401)
  })

  it('retourne 400 si l\'id n\'est pas un entier', async () => {
    const res = await request(app)
      .get('/api/predictions/player/abc')
      .set(authHeader())
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/entier/i)
  })

  it('retourne 404 si le joueur n\'existe pas', async () => {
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
})

// ─── GET /api/predictions/agent ───────────────────────────────────────────────

describe('GET /api/predictions/agent', () => {
  const mockAgent = { agent_name: 'Jett', total_utilization: 18.5, map_utilizations: null }
  const mockJoueurs = [
    { player_id: 1, player: 'TenZ', team: 'SEN', rating: 1.25, acs: 270, kd_ratio: 1.3, rounds: 500 },
    { player_id: 2, player: 'nAts', team: 'PRX', rating: 1.15, acs: 240, kd_ratio: 1.2, rounds: 400 },
  ]

  it('retourne 401 sans token', async () => {
    const res = await request(app).get('/api/predictions/agent?name=Jett')
    expect(res.status).toBe(401)
  })

  it('retourne 400 si name manque', async () => {
    const res = await request(app)
      .get('/api/predictions/agent')
      .set(authHeader())
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/name/i)
  })

  it('retourne 404 si l\'agent n\'existe pas', async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(null)
    const res = await request(app)
      .get('/api/predictions/agent?name=INCONNU')
      .set(authHeader())
    expect(res.status).toBe(404)
  })

  it('retourne la prédiction avec les champs attendus', async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(mockAgent as never)
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce(mockJoueurs as never)

    const res = await request(app)
      .get('/api/predictions/agent?name=Jett')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('agent', 'Jett')
    expect(res.body).toHaveProperty('pick_rate_global')
    expect(res.body).toHaveProperty('top_joueurs')
    expect(res.body).toHaveProperty('stats_joueurs_specialises')
    expect(res.body).toHaveProperty('prediction')
    expect(res.body.prediction).toHaveProperty('recommandation')
    expect(res.body.top_joueurs).toHaveLength(2)
  })

  it('donne la recommandation "fortement conseillé" pour un pick rate >= 15%', async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce({ ...mockAgent, total_utilization: 18.5 } as never)
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce(mockJoueurs as never)

    const res = await request(app)
      .get('/api/predictions/agent?name=Jett')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.recommandation).toMatch(/fortement conseillé/i)
  })

  it('donne la recommandation "peu joué" pour un pick rate < 3%', async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce({ ...mockAgent, total_utilization: 1.2 } as never)
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce([] as never)

    const res = await request(app)
      .get('/api/predictions/agent?name=Jett')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.recommandation).toMatch(/peu joué/i)
  })
})
