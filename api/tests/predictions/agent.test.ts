// api/tests/predictions/agent.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    agentStat: {
      findFirst: vi.fn(),
    },
    playerStat: {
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

const mockAgent = { agent_name: 'Jett', total_utilization: 18.5, map_utilizations: null }
const mockJoueurs = [
  { player_id: 1, player: 'TenZ', team: 'SEN', rating: 1.25, acs: 270, kd_ratio: 1.3, rounds: 500 },
  { player_id: 2, player: 'nAts', team: 'PRX', rating: 1.15, acs: 240, kd_ratio: 1.2, rounds: 400 },
]

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(prisma.user.findUnique).mockResolvedValue(VALID_USER)
})

// ─── GET /api/predictions/agent ───────────────────────────────────────────────

describe('GET /api/predictions/agent', () => {
  /**
   * Test    : GET /api/predictions/agent — requête non authentifiée
   * Objectif: Vérifier que le middleware requireAuth bloque l'accès sans header Authorization
   * Retourne: HTTP 401
   */
  it('retourne 401 sans token', async () => {
    const res = await request(app).get('/api/predictions/agent?name=Jett')
    expect(res.status).toBe(401)
  })

  /**
   * Test    : GET /api/predictions/agent — paramètre name manquant
   * Objectif: Vérifier que l'absence du paramètre name dans la query string déclenche une erreur 400
   * Retourne: HTTP 400 — { error: message contenant 'name' }
   */
  it('retourne 400 si name manque', async () => {
    const res = await request(app).get('/api/predictions/agent').set(authHeader())
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/name/i)
  })

  /**
   * Test    : GET /api/predictions/agent — agent introuvable en base
   * Objectif: Vérifier qu'un nom d'agent inconnu retourne 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si l'agent n'existe pas", async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(null)
    const res = await request(app).get('/api/predictions/agent?name=INCONNU').set(authHeader())
    expect(res.status).toBe(404)
  })

  /**
   * Test    : GET /api/predictions/agent — prédiction complète avec tous les champs attendus
   * Objectif: Vérifier que la réponse contient agent, pick_rate_global, top_joueurs, stats_joueurs_specialises et prediction
   * Retourne: HTTP 200 — objet avec top_joueurs de longueur 2 et prediction.recommandation
   */
  it('retourne la prédiction avec les champs attendus', async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(mockAgent as never)
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce(mockJoueurs as never)

    const res = await request(app).get('/api/predictions/agent?name=Jett').set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('agent', 'Jett')
    expect(res.body).toHaveProperty('pick_rate_global')
    expect(res.body).toHaveProperty('top_joueurs')
    expect(res.body).toHaveProperty('stats_joueurs_specialises')
    expect(res.body).toHaveProperty('prediction')
    expect(res.body.prediction).toHaveProperty('recommandation')
    expect(res.body.top_joueurs).toHaveLength(2)
  })

  /**
   * Test    : GET /api/predictions/agent — taux d'utilisation >= 15%
   * Objectif: Vérifier que la recommandation est "fortement conseillé" quand le pick rate est >= 15%
   * Retourne: HTTP 200 — prediction.recommandation correspond à /fortement conseillé/i
   */
  it('donne la recommandation "fortement conseillé" pour un pick rate >= 15%', async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce({
      ...mockAgent,
      total_utilization: 18.5,
    } as never)
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce(mockJoueurs as never)

    const res = await request(app).get('/api/predictions/agent?name=Jett').set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.recommandation).toMatch(/fortement conseillé/i)
  })

  /**
   * Test    : GET /api/predictions/agent — taux d'utilisation >= 8% et < 15%
   * Objectif: Vérifier que la recommandation est "viable" quand le pick rate est dans l'intervalle [8%, 15%)
   * Retourne: HTTP 200 — prediction.recommandation correspond à /viable/i
   */
  it('donne la recommandation "viable" pour un pick rate >= 8% et < 15%', async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce({
      ...mockAgent,
      total_utilization: 10,
    } as never)
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce(mockJoueurs as never)

    const res = await request(app).get('/api/predictions/agent?name=Jett').set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.recommandation).toMatch(/viable/i)
  })

  /**
   * Test    : GET /api/predictions/agent — taux d'utilisation >= 3% et < 8%
   * Objectif: Vérifier que la recommandation est "de niche" quand le pick rate est dans l'intervalle [3%, 8%)
   * Retourne: HTTP 200 — prediction.recommandation correspond à /niche/i
   */
  it('donne la recommandation "de niche" pour un pick rate >= 3% et < 8%', async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce({
      ...mockAgent,
      total_utilization: 5,
    } as never)
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce(mockJoueurs as never)

    const res = await request(app).get('/api/predictions/agent?name=Jett').set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.recommandation).toMatch(/niche/i)
  })

  /**
   * Test    : GET /api/predictions/agent — taux d'utilisation < 3%
   * Objectif: Vérifier que la recommandation est "peu joué" quand le pick rate est inférieur à 3%
   * Retourne: HTTP 200 — prediction.recommandation correspond à /peu joué/i
   */
  it('donne la recommandation "peu joué" pour un pick rate < 3%', async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce({
      ...mockAgent,
      total_utilization: 1.2,
    } as never)
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce([] as never)

    const res = await request(app).get('/api/predictions/agent?name=Jett').set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.prediction.recommandation).toMatch(/peu joué/i)
  })

  /**
   * Test    : GET /api/predictions/agent — joueurs avec stats nulles
   * Objectif: Vérifier que les valeurs nulles de rating et acs sont gérées (opérateur ?? 0) sans crash
   * Retourne: HTTP 200 — stats_joueurs_specialises.rating_moyen et acs_moyen sont null
   */
  it('gère les joueurs avec rating et acs nuls (valeurs ?? 0)', async () => {
    const joueursNullStats = [
      {
        player_id: 3,
        player: 'Ghost',
        team: 'GHOST',
        rating: null,
        acs: null,
        kd_ratio: null,
        rounds: 100,
      },
    ]
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce({
      ...mockAgent,
      total_utilization: 10,
    } as never)
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce(joueursNullStats as never)

    const res = await request(app).get('/api/predictions/agent?name=Jett').set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.stats_joueurs_specialises.rating_moyen).toBeNull()
    expect(res.body.stats_joueurs_specialises.acs_moyen).toBeNull()
  })
})
