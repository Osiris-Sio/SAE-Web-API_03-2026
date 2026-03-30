// api/tests/maps.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    mapStat: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
  },
}))

import { app } from '../src/app.js'
import { prisma } from '../src/client.js'

const mockMaps = [
  { map_name: 'Ascent', times_played: 120, attack_win_percent: '51%', defense_win_percent: '49%' },
  { map_name: 'Bind', times_played: 98, attack_win_percent: '48%', defense_win_percent: '52%' },
]

const mockUser = {
  user_id: 1,
  username: 'user',
  email: 'user@example.com',
  password_hash: 'hash',
  token: 'valid-token',
  is_admin: false,
  created_at: new Date(),
}

// ─── GET /api/maps ────────────────────────────────────────────────────────

describe('GET /api/maps', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : GET /api/maps — liste sans paramètre de tri
   * Objectif: Vérifier que toutes les maps sont retournées triées par nombre de parties décroissant (valeur par défaut)
   * Retourne: HTTP 200 — tableau de 2 maps, Prisma appelé avec orderBy times_played 'desc'
   */
  it('retourne 200 avec la liste de toutes les maps (tri desc par défaut)', async () => {
    vi.mocked(prisma.mapStat.findMany).mockResolvedValueOnce(mockMaps)
    const res = await request(app).get('/api/maps')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
    expect(prisma.mapStat.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { times_played: 'desc' } }),
    )
  })

  /**
   * Test    : GET /api/maps — tri croissant via le paramètre ?sort=asc
   * Objectif: Vérifier que le paramètre sort=asc est pris en compte et que Prisma est appelé avec orderBy 'asc'
   * Retourne: HTTP 200 — Prisma appelé avec orderBy times_played 'asc'
   */
  it('retourne 200 trié croissant avec ?sort=asc', async () => {
    vi.mocked(prisma.mapStat.findMany).mockResolvedValueOnce([...mockMaps].reverse())
    const res = await request(app).get('/api/maps?sort=asc')
    expect(res.status).toBe(200)
    expect(prisma.mapStat.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { times_played: 'asc' } }),
    )
  })

  /**
   * Test    : GET /api/maps — base de données vide
   * Objectif: Vérifier que l'API gère proprement une collection vide sans provoquer d'erreur
   * Retourne: HTTP 200 — tableau vide []
   */
  it('retourne 200 avec un tableau vide si aucune map en base', async () => {
    vi.mocked(prisma.mapStat.findMany).mockResolvedValueOnce([])
    const res = await request(app).get('/api/maps')
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  /**
   * Test    : GET /api/maps — erreur base de données
   * Objectif: Vérifier que toute exception Prisma est transmise au errorHandler et retourne 500
   * Retourne: HTTP 500
   */
  it('retourne 500 si la base de données est inaccessible', async () => {
    vi.mocked(prisma.mapStat.findMany).mockRejectedValueOnce(new Error('DB error'))
    const res = await request(app).get('/api/maps')
    expect(res.status).toBe(500)
  })
})

// ─── GET /api/maps/:name ──────────────────────────────────────────────────

describe('GET /api/maps/:name', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : GET /api/maps/:name — map trouvée par son nom
   * Objectif: Vérifier que la route retourne les statistiques complètes de la map correspondante
   * Retourne: HTTP 200 — objet avec map_name 'Ascent' et times_played 120
   */
  it('retourne 200 avec les stats de la map si trouvée', async () => {
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(mockMaps[0])
    const res = await request(app).get('/api/maps/Ascent')
    expect(res.status).toBe(200)
    expect(res.body.map_name).toBe('Ascent')
    expect(res.body.times_played).toBe(120)
  })

  /**
   * Test    : GET /api/maps/:name — recherche insensible à la casse
   * Objectif: Vérifier que Prisma est appelé avec mode 'insensitive' (ex: 'ascent' trouve 'Ascent')
   * Retourne: Prisma findFirst appelé avec { equals: 'ascent', mode: 'insensitive' }
   */
  it('utilise une recherche insensible à la casse', async () => {
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(mockMaps[0])
    await request(app).get('/api/maps/ascent')
    expect(prisma.mapStat.findFirst).toHaveBeenCalledWith({
      where: { map_name: { equals: 'ascent', mode: 'insensitive' } },
    })
  })

  /**
   * Test    : GET /api/maps/:name — map introuvable
   * Objectif: Vérifier qu'un nom de map inconnu déclenche une erreur 404 avec un message explicite
   * Retourne: HTTP 404 — { error: 'Aucune map nommée "Unknown" n'a été trouvée' }
   */
  it("retourne 404 si la map n'existe pas", async () => {
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(null)
    const res = await request(app).get('/api/maps/Unknown')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Aucune map nommée "Unknown" n\'a été trouvée' })
  })
})

// ─── POST /api/maps ─────────────────────────────────────────────────────

describe('POST /api/maps', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : POST /api/maps — requête non authentifiée
   * Objectif: Vérifier que le middleware requireAuth bloque toute création sans header Authorization
   * Retourne: HTTP 401
   */
  it("retourne 401 si aucun token n'est fourni", async () => {
    const res = await request(app).post('/api/maps').send({ map_name: 'Abyss' })
    expect(res.status).toBe(401)
  })

  /**
   * Test    : POST /api/maps — champ obligatoire map_name manquant
   * Objectif: Vérifier que l'absence de map_name dans le body est rejetée avec une erreur de validation
   * Retourne: HTTP 400 — réponse JSON avec propriété 'error'
   */
  it('retourne 400 si map_name est absent', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .post('/api/maps')
      .set('Authorization', 'Bearer valid-token')
      .send({})
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  /**
   * Test    : POST /api/maps — création minimale avec map_name uniquement
   * Objectif: Vérifier que Prisma crée la map et que la route retourne ses données
   * Retourne: HTTP 201 — objet map avec map_name 'Abyss'
   */
  it('retourne 201 avec la map créée', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.mapStat.create).mockResolvedValueOnce({
      map_name: 'Abyss',
      times_played: 0,
      attack_win_percent: null,
      defense_win_percent: null,
    })
    const res = await request(app)
      .post('/api/maps')
      .set('Authorization', 'Bearer valid-token')
      .send({ map_name: 'Abyss' })
    expect(res.status).toBe(201)
    expect(res.body.map_name).toBe('Abyss')
  })

  /**
   * Test    : POST /api/maps — tentative de création d'une map en doublon
   * Objectif: Vérifier que l'erreur Prisma P2002 (contrainte d'unicité) est interceptée et convertie en 409
   * Retourne: HTTP 409 — { error: 'Une map avec ce nom existe déjà' }
   */
  it('retourne 409 si la map existe déjà (erreur P2002)', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.mapStat.create).mockRejectedValueOnce({
      code: 'P2002',
      message: 'Unique constraint',
    })
    const res = await request(app)
      .post('/api/maps')
      .set('Authorization', 'Bearer valid-token')
      .send({ map_name: 'Ascent' })
    expect(res.status).toBe(409)
    expect(res.body).toEqual({ error: 'Une map avec ce nom existe déjà' })
  })

  /**
   * Test    : POST /api/maps — erreur DB inattendue (non-P2002)
   * Objectif: Vérifier que toute erreur autre que P2002 est propagée via next() et retourne 500
   * Retourne: HTTP 500
   */
  it('retourne 500 si une erreur inattendue se produit', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.mapStat.create).mockRejectedValueOnce(new Error('DB error'))
    const res = await request(app)
      .post('/api/maps')
      .set('Authorization', 'Bearer valid-token')
      .send({ map_name: 'Abyss' })
    expect(res.status).toBe(500)
  })

  /**
   * Test    : POST /api/maps — création avec tous les champs optionnels
   * Objectif: Vérifier que times_played, attack_win_percent et defense_win_percent sont bien transmis à Prisma (branch coverage)
   * Retourne: HTTP 201 — objet map avec times_played 50 et attack_win_percent '52%'
   */
  it('retourne 201 avec tous les champs optionnels fournis', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.mapStat.create).mockResolvedValueOnce({
      map_name: 'Abyss',
      times_played: 50,
      attack_win_percent: '52%',
      defense_win_percent: '48%',
    })
    const res = await request(app)
      .post('/api/maps')
      .set('Authorization', 'Bearer valid-token')
      .send({
        map_name: 'Abyss',
        times_played: 50,
        attack_win_percent: '52%',
        defense_win_percent: '48%',
      })
    expect(res.status).toBe(201)
    expect(res.body.times_played).toBe(50)
    expect(res.body.attack_win_percent).toBe('52%')
  })
})

// ─── PUT /api/maps/:name ──────────────────────────────────────────────────────

describe('PUT /api/maps/:name', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : PUT /api/maps/:name — requête non authentifiée
   * Objectif: Vérifier que le middleware requireAuth bloque toute mise à jour sans header Authorization
   * Retourne: HTTP 401
   */
  it("retourne 401 si aucun token n'est fourni", async () => {
    const res = await request(app).put('/api/maps/Ascent').send({ times_played: 150 })
    expect(res.status).toBe(401)
  })

  /**
   * Test    : PUT /api/maps/:name — map introuvable
   * Objectif: Vérifier qu'un nom de map inconnu déclenche une erreur 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si la map n'existe pas", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(null)
    const res = await request(app)
      .put('/api/maps/Unknown')
      .set('Authorization', 'Bearer valid-token')
      .send({ times_played: 150 })
    expect(res.status).toBe(404)
  })

  /**
   * Test    : PUT /api/maps/:name — mise à jour complète réussie
   * Objectif: Vérifier que la map est mise à jour et que la réponse contient les nouvelles données
   * Retourne: HTTP 200 — objet avec map_name 'Ascent' et times_played 150
   */
  it('retourne 200 avec les données mises à jour', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(mockMaps[0])
    vi.mocked(prisma.mapStat.update).mockResolvedValueOnce({
      map_name: 'Ascent',
      times_played: 150,
      attack_win_percent: '52%',
      defense_win_percent: '48%',
    })
    const res = await request(app)
      .put('/api/maps/Ascent')
      .set('Authorization', 'Bearer valid-token')
      .send({ times_played: 150, attack_win_percent: '52%', defense_win_percent: '48%' })
    expect(res.status).toBe(200)
    expect(res.body.map_name).toBe('Ascent')
    expect(res.body.times_played).toBe(150)
  })

  /**
   * Test    : PUT /api/maps/:name — mise à jour sans champs optionnels (valeurs par défaut)
   * Objectif: Vérifier les branches falsy des ternaires (times_played→0, percentages→null)
   * Retourne: HTTP 200 — map avec times_played 0 et percentages null
   */
  it("retourne 200 avec les valeurs par défaut quand aucun champ optionnel n'est fourni", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(mockMaps[0])
    vi.mocked(prisma.mapStat.update).mockResolvedValueOnce({
      map_name: 'Ascent',
      times_played: 0,
      attack_win_percent: null,
      defense_win_percent: null,
    })
    const res = await request(app)
      .put('/api/maps/Ascent')
      .set('Authorization', 'Bearer valid-token')
      .send({})
    expect(res.status).toBe(200)
    expect(res.body.map_name).toBe('Ascent')
  })
})

// ─── PATCH /api/maps/:name ─────────────────────────────────────────────────────

describe('PATCH /api/maps/:name', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : PATCH /api/maps/:name — map introuvable
   * Objectif: Vérifier qu'un nom de map inconnu déclenche une erreur 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si la map n'existe pas", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(null)
    const res = await request(app)
      .patch('/api/maps/Unknown')
      .set('Authorization', 'Bearer valid-token')
      .send({ times_played: 50 })
    expect(res.status).toBe(404)
  })

  /**
   * Test    : PATCH /api/maps/:name — mise à jour partielle réussie
   * Objectif: Vérifier que la mise à jour partielle fonctionne et retourne les données mises à jour
   * Retourne: HTTP 200 — message + données map
   */
  it('retourne 200 avec la mise à jour partielle', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(mockMaps[0])
    vi.mocked(prisma.mapStat.update).mockResolvedValueOnce({
      map_name: 'Ascent',
      times_played: 50,
      attack_win_percent: '51%',
      defense_win_percent: '49%',
    })
    const res = await request(app)
      .patch('/api/maps/Ascent')
      .set('Authorization', 'Bearer valid-token')
      .send({ times_played: 50 })
    expect(res.status).toBe(200)
    expect(res.body.map_name).toBe('Ascent')
  })

  /**
   * Test    : PATCH /api/maps/:name — patch avec attack_win_percent et defense_win_percent
   * Objectif: Vérifier les branches truthy de attack_win_percent et defense_win_percent dans PATCH
   * Retourne: HTTP 200
   */
  it('retourne 200 avec attack_win_percent et defense_win_percent fournis', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(mockMaps[0])
    vi.mocked(prisma.mapStat.update).mockResolvedValueOnce({
      map_name: 'Ascent',
      times_played: 120,
      attack_win_percent: '53%',
      defense_win_percent: '47%',
    })
    const res = await request(app)
      .patch('/api/maps/Ascent')
      .set('Authorization', 'Bearer valid-token')
      .send({ attack_win_percent: '53%', defense_win_percent: '47%' })
    expect(res.status).toBe(200)
    expect(res.body.map_name).toBe('Ascent')
  })
})

// ─── DELETE /api/maps/:name ─────────────────────────────────────────────────

describe('DELETE /api/maps/:name', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : DELETE /api/maps/:name — map introuvable
   * Objectif: Vérifier qu'un nom de map inconnu déclenche une erreur 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si la map n'existe pas", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(null)
    const res = await request(app)
      .delete('/api/maps/Unknown')
      .set('Authorization', 'Bearer valid-token')
    expect(res.status).toBe(404)
  })

  /**
   * Test    : DELETE /api/maps/:name — suppression réussie
   * Objectif: Vérifier que la map est supprimée et que la réponse confirme la suppression
   * Retourne: HTTP 200 — { message: 'Map "Ascent" supprimée avec succès' }
   */
  it('retourne 200 avec le message de confirmation de suppression', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(mockMaps[0])
    vi.mocked(prisma.mapStat.delete).mockResolvedValueOnce(mockMaps[0])
    const res = await request(app)
      .delete('/api/maps/Ascent')
      .set('Authorization', 'Bearer valid-token')
    expect(res.status).toBe(200)
    expect(res.body.message).toContain('Ascent')
  })
})
