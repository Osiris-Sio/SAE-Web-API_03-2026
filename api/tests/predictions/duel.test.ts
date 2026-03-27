// api/tests/predictions/duel.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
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

// ─── GET /api/predictions/duel ────────────────────────────────────────────────

describe('GET /api/predictions/duel', () => {
  /**
   * Test    : GET /api/predictions/duel — requête non authentifiée
   * Objectif: Vérifier que le middleware requireAuth bloque l'accès sans header Authorization
   * Retourne: HTTP 401
   */
  it('retourne 401 sans token', async () => {
    const res = await request(app).get('/api/predictions/duel?player_a=TenZ&player_b=aspas')
    expect(res.status).toBe(401)
  })

  /**
   * Test    : GET /api/predictions/duel — paramètre player_a manquant
   * Objectif: Vérifier que l'absence de player_a déclenche une erreur 400
   * Retourne: HTTP 400 — { error: message contenant 'player_a' }
   */
  it('retourne 400 si player_a manque', async () => {
    const res = await request(app).get('/api/predictions/duel?player_b=aspas').set(authHeader())
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/player_a/i)
  })

  /**
   * Test    : GET /api/predictions/duel — paramètre player_b manquant
   * Objectif: Vérifier que l'absence de player_b déclenche une erreur 400
   * Retourne: HTTP 400 — { error: message contenant 'player_b' }
   */
  it('retourne 400 si player_b manque', async () => {
    const res = await request(app).get('/api/predictions/duel?player_a=TenZ').set(authHeader())
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/player_b/i)
  })

  /**
   * Test    : GET /api/predictions/duel — joueur introuvable en base
   * Objectif: Vérifier que la réponse d'erreur SQL remonte en 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si un joueur n'est pas trouvé", async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([
      { get_duel_predict: 'Erreur : Joueurs non trouvés ou stats manquantes (ACS/KD).' },
    ])
    const res = await request(app)
      .get('/api/predictions/duel?player_a=INCONNU&player_b=aspas')
      .set(authHeader())
    expect(res.status).toBe(404)
  })

  /**
   * Test    : GET /api/predictions/duel — prédiction complète avec tous les champs attendus
   * Objectif: Vérifier que la réponse contient player_a, player_b, gagnant_predit, probabilites, egalite
   * Retourne: HTTP 200
   */
  it('retourne la prédiction avec les champs attendus', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([
      { get_duel_predict: 'Potentiel gagnant : TenZ (TenZ : 62.45% | aspas : 37.55%)' },
    ])
    const res = await request(app)
      .get('/api/predictions/duel?player_a=TenZ&player_b=aspas')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('player_a', 'TenZ')
    expect(res.body).toHaveProperty('player_b', 'aspas')
    expect(res.body).toHaveProperty('gagnant_predit')
    expect(res.body).toHaveProperty('probabilites')
    expect(res.body).toHaveProperty('egalite')
    expect(res.body).toHaveProperty('methode')
    expect(res.body).toHaveProperty('raw')
  })

  /**
   * Test    : GET /api/predictions/duel — player_a gagne
   * Objectif: Vérifier que gagnant_predit est player_a et egalite est false
   * Retourne: HTTP 200 — gagnant_predit = 'TenZ', egalite = false
   */
  it('retourne le bon gagnant quand player_a domine', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([
      { get_duel_predict: 'Potentiel gagnant : TenZ (TenZ : 62.45% | aspas : 37.55%)' },
    ])
    const res = await request(app)
      .get('/api/predictions/duel?player_a=TenZ&player_b=aspas')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.gagnant_predit).toBe('TenZ')
    expect(res.body.egalite).toBe(false)
    expect(res.body.probabilites['TenZ']).toBe('62.45%')
    expect(res.body.probabilites['aspas']).toBe('37.55%')
  })

  /**
   * Test    : GET /api/predictions/duel — player_b gagne
   * Objectif: Vérifier que gagnant_predit est player_b et egalite est false
   * Retourne: HTTP 200 — gagnant_predit = 'aspas', egalite = false
   */
  it('retourne le bon gagnant quand player_b domine', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([
      { get_duel_predict: 'Potentiel gagnant : aspas (TenZ : 38.12% | aspas : 61.88%)' },
    ])
    const res = await request(app)
      .get('/api/predictions/duel?player_a=TenZ&player_b=aspas')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.gagnant_predit).toBe('aspas')
    expect(res.body.egalite).toBe(false)
    expect(res.body.probabilites['TenZ']).toBe('38.12%')
    expect(res.body.probabilites['aspas']).toBe('61.88%')
  })

  /**
   * Test    : GET /api/predictions/duel — réponse SQL vide (rows[0] absent)
   * Objectif: Vérifier que l'API ne plante pas si la fonction SQL ne retourne rien
   *           Couvre les branches ?? null des regex (winnerMatch, probAMatch, probBMatch)
   * Retourne: HTTP 200 — gagnant_predit null, probabilites null
   */
  it('gère une réponse SQL vide sans planter', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([])
    const res = await request(app)
      .get('/api/predictions/duel?player_a=TenZ&player_b=aspas')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.gagnant_predit).toBeNull()
    expect(res.body.probabilites['TenZ']).toBeNull()
    expect(res.body.probabilites['aspas']).toBeNull()
  })

  /**
   * Test    : GET /api/predictions/duel — égalité parfaite
   * Objectif: Vérifier que egalite est true quand les deux joueurs ont 50%
   * Retourne: HTTP 200 — gagnant_predit = 'Égalité', egalite = true
   */
  it("retourne egalite = true en cas d'égalité parfaite", async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([
      { get_duel_predict: 'Potentiel gagnant : Égalité (TenZ : 50% | aspas : 50%)' },
    ])
    const res = await request(app)
      .get('/api/predictions/duel?player_a=TenZ&player_b=aspas')
      .set(authHeader())

    expect(res.status).toBe(200)
    expect(res.body.gagnant_predit).toBe('Égalité')
    expect(res.body.egalite).toBe(true)
  })
})
