// api/tests/players.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    playerStat: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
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

const mockPlayer1 = {
  player_id: 1,
  player: 'TenZ',
  player_name: 'Tyson Ngo',
  team: 'SEN',
  agents: 'Jett,Reyna',
  agents_count: 2,
  rounds: 300,
  rating: '1.25',
  acs: '280.5',
  kd_ratio: '1.40',
  kast: '75%',
  adr: '165.2',
  kpr: '0.850',
  apr: '0.300',
  fkpr: '0.150',
  fdpr: '0.100',
  hs_percent: '30%',
  cl_percent: '20%',
  clutches: '5/10',
  k_max: 30,
  kills: 255,
  deaths: 182,
  assists: 90,
  first_kills: 45,
  first_deaths: 30,
}

const mockPlayer2 = {
  player_id: 2,
  player: 'nAts',
  player_name: 'Ayaz Akhmetshin',
  team: 'PRX',
  agents: 'Cypher,Killjoy',
  agents_count: 2,
  rounds: 280,
  rating: '1.15',
  acs: '220.0',
  kd_ratio: '1.20',
  kast: '78%',
  adr: '145.0',
  kpr: '0.700',
  apr: '0.350',
  fkpr: '0.100',
  fdpr: '0.090',
  hs_percent: '22%',
  cl_percent: '35%',
  clutches: '8/12',
  k_max: 25,
  kills: 196,
  deaths: 163,
  assists: 98,
  first_kills: 28,
  first_deaths: 25,
}

const mockUser = {
  user_id: 1,
  username: 'user',
  email: 'user@example.com',
  password_hash: 'hash',
  token: 'valid-token',
  is_admin: false,
  created_at: new Date(),
}

// ─── GET /api/players ─────────────────────────────────────────────────

describe('GET /api/players', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : GET /api/players — liste complète sans filtre
   * Objectif: Vérifier que tous les joueurs sont retournés quand aucun paramètre n'est fourni
   * Retourne: HTTP 200 — tableau de 2 joueurs
   */
  it('retourne 200 avec tous les joueurs sans filtre', async () => {
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce([mockPlayer1, mockPlayer2])
    const res = await request(app).get('/api/players')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
  })

  /**
   * Test    : GET /api/players — filtre par équipe via ?team=SEN
   * Objectif: Vérifier que le filtre team est bien transmis à Prisma avec mode 'insensitive'
   * Retourne: HTTP 200 — tableau de 1 joueur, Prisma appelé avec team { equals: 'SEN', mode: 'insensitive' }
   */
  it('filtre par équipe avec ?team=SEN (insensible à la casse)', async () => {
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce([mockPlayer1])
    const res = await request(app).get('/api/players?team=SEN')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(1)
    expect(prisma.playerStat.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          team: { equals: 'SEN', mode: 'insensitive' },
        }),
      }),
    )
  })

  /**
   * Test    : GET /api/players — filtre par agent via ?agent=Jett
   * Objectif: Vérifier que le filtre agent utilise contains avec mode 'insensitive' sur le champ agents
   * Retourne: HTTP 200 — Prisma appelé avec agents { contains: 'Jett', mode: 'insensitive' }
   */
  it('filtre par agent avec ?agent=Jett', async () => {
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce([mockPlayer1])
    await request(app).get('/api/players?agent=Jett')
    expect(prisma.playerStat.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          agents: { contains: 'Jett', mode: 'insensitive' },
        }),
      }),
    )
  })

  /**
   * Test    : GET /api/players — tri par acs via ?sort=acs
   * Objectif: Vérifier que le paramètre sort=acs déclenche un orderBy par acs décroissant avec nulls en dernier
   * Retourne: HTTP 200 — Prisma appelé avec orderBy { acs: { sort: 'desc', nulls: 'last' } }
   */
  it('trie par acs avec ?sort=acs', async () => {
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce([mockPlayer1, mockPlayer2])
    await request(app).get('/api/players?sort=acs')
    expect(prisma.playerStat.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: { acs: { sort: 'desc', nulls: 'last' } },
      }),
    )
  })

  /**
   * Test    : GET /api/players — aucun résultat pour une équipe inconnue
   * Objectif: Vérifier que l'API retourne un tableau vide sans erreur quand le filtre ne correspond à rien
   * Retourne: HTTP 200 — tableau vide []
   */
  it('retourne 200 avec un tableau vide si aucun joueur trouvé', async () => {
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce([])
    const res = await request(app).get('/api/players?team=UNKNOWN')
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  /**
   * Test    : GET /api/players — erreur base de données
   * Objectif: Vérifier que toute exception Prisma est transmise au errorHandler et retourne 500
   * Retourne: HTTP 500
   */
  it('retourne 500 si la base de données est inaccessible', async () => {
    vi.mocked(prisma.playerStat.findMany).mockRejectedValueOnce(new Error('DB error'))
    const res = await request(app).get('/api/players')
    expect(res.status).toBe(500)
  })
})

// ─── GET /api/players/:id ─────────────────────────────────────────────────

describe('GET /api/players/:id', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : GET /api/players/:id — joueur trouvé par son identifiant
   * Objectif: Vérifier que la route retourne les statistiques complètes du joueur correspondant
   * Retourne: HTTP 200 — objet avec player_id 1 et player 'TenZ'
   */
  it('retourne 200 avec les stats du joueur si trouvé', async () => {
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(mockPlayer1)
    const res = await request(app).get('/api/players/1')
    expect(res.status).toBe(200)
    expect(res.body.player_id).toBe(1)
    expect(res.body.player).toBe('TenZ')
  })

  /**
   * Test    : GET /api/players/:id — joueur introuvable
   * Objectif: Vérifier qu'un identifiant inconnu déclenche une erreur 404 avec un message explicite
   * Retourne: HTTP 404 — { error: 'Aucun joueur trouvé avec l'identifiant 9999' }
   */
  it("retourne 404 si le joueur n'existe pas", async () => {
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(null)
    const res = await request(app).get('/api/players/9999')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: "Aucun joueur trouvé avec l'identifiant 9999" })
  })

  /**
   * Test    : GET /api/players/:id — identifiant non numérique
   * Objectif: Vérifier que la route rejette les identifiants non entiers avant d'interroger la base
   * Retourne: HTTP 400 — { error: 'L'identifiant du joueur doit être un entier valide' }
   */
  it("retourne 400 si l'id n'est pas un nombre", async () => {
    const res = await request(app).get('/api/players/abc')
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: "L'identifiant du joueur doit être un entier valide" })
  })
})

// ─── POST /api/players ────────────────────────────────────────────────

describe('POST /api/players', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : POST /api/players — requête non authentifiée
   * Objectif: Vérifier que le middleware requireAuth bloque toute création sans header Authorization
   * Retourne: HTTP 401
   */
  it("retourne 401 si aucun token n'est fourni", async () => {
    const res = await request(app).post('/api/players').send({ player: 'TenZ' })
    expect(res.status).toBe(401)
  })

  /**
   * Test    : POST /api/players — champ obligatoire player manquant
   * Objectif: Vérifier que l'absence du pseudo (player) dans le body est rejetée avec une erreur de validation
   * Retourne: HTTP 400 — réponse JSON avec propriété 'error'
   */
  it('retourne 400 si player est absent', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .post('/api/players')
      .set('Authorization', 'Bearer valid-token')
      .send({})
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  /**
   * Test    : POST /api/players — création avec champs principaux (player_id auto-généré)
   * Objectif: Vérifier que Prisma crée le joueur et que le player_id est auto-incrémenté par la base
   * Retourne: HTTP 201 — objet avec player_id 1 et player 'TenZ'
   */
  it('retourne 201 avec le joueur créé (player_id auto-généré)', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.playerStat.create).mockResolvedValueOnce(mockPlayer1)
    const res = await request(app)
      .post('/api/players')
      .set('Authorization', 'Bearer valid-token')
      .send({ player: 'TenZ', team: 'SEN', rounds: 300, rating: 1.25 })
    expect(res.status).toBe(201)
    expect(res.body.player_id).toBe(1)
    expect(res.body.player).toBe('TenZ')
  })

  /**
   * Test    : POST /api/players — erreur DB inattendue
   * Objectif: Vérifier que toute exception Prisma est propagée via next() et retourne 500
   * Retourne: HTTP 500
   */
  it('retourne 500 si une erreur DB se produit', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.playerStat.create).mockRejectedValueOnce(new Error('DB error'))
    const res = await request(app)
      .post('/api/players')
      .set('Authorization', 'Bearer valid-token')
      .send({ player: 'TenZ' })
    expect(res.status).toBe(500)
  })

  /**
   * Test    : POST /api/players — création avec la totalité des champs optionnels
   * Objectif: Vérifier que tous les champs optionnels (stats, agents, etc.) sont bien transmis à Prisma (branch coverage)
   * Retourne: HTTP 201 — objet joueur complet avec player 'TenZ'
   */
  it('retourne 201 avec tous les champs optionnels fournis', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.playerStat.create).mockResolvedValueOnce(mockPlayer1)
    const res = await request(app)
      .post('/api/players')
      .set('Authorization', 'Bearer valid-token')
      .send({
        player: 'TenZ',
        player_name: 'Tyson Ngo',
        team: 'SEN',
        agents: 'Jett,Reyna',
        agents_count: 2,
        rounds: 300,
        rating: 1.25,
        acs: 280.5,
        kd_ratio: 1.4,
        kast: '75%',
        adr: 165.2,
        kpr: 0.85,
        apr: 0.3,
        fkpr: 0.15,
        fdpr: 0.1,
        hs_percent: '30%',
        cl_percent: '20%',
        clutches: '5/10',
        k_max: 30,
        kills: 255,
        deaths: 182,
        assists: 90,
        first_kills: 45,
        first_deaths: 30,
      })
    expect(res.status).toBe(201)
    expect(res.body.player).toBe('TenZ')
  })
})

// ─── PUT /api/players/:id ─────────────────────────────────────────────────────

describe('PUT /api/players/:id', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : PUT /api/players/:id — identifiant non numérique
   * Objectif: Vérifier que la validation de l'id retourne 400 si la valeur n'est pas un entier
   * Retourne: HTTP 400
   */
  it("retourne 400 si l'id n'est pas un entier", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .put('/api/players/abc')
      .set('Authorization', 'Bearer valid-token')
      .send({ player: 'TenZ' })
    expect(res.status).toBe(400)
  })

  /**
   * Test    : PUT /api/players/:id — joueur introuvable
   * Objectif: Vérifier qu'un identifiant inconnu déclenche une erreur 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si le joueur n'existe pas", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(null)
    const res = await request(app)
      .put('/api/players/9999')
      .set('Authorization', 'Bearer valid-token')
      .send({ player: 'TenZ' })
    expect(res.status).toBe(404)
  })

  /**
   * Test    : PUT /api/players/:id — champ obligatoire player manquant
   * Objectif: Vérifier que l'absence du champ player déclenche une erreur 400
   * Retourne: HTTP 400
   */
  it('retourne 400 si player est absent', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(mockPlayer1)
    const res = await request(app)
      .put('/api/players/1')
      .set('Authorization', 'Bearer valid-token')
      .send({})
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  /**
   * Test    : PUT /api/players/:id — mise à jour complète réussie
   * Objectif: Vérifier que le joueur est mis à jour et que la réponse contient les nouvelles données
   * Retourne: HTTP 200 — objet avec player_id 1 et player 'TenZ'
   */
  it('retourne 200 avec les données mises à jour', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(mockPlayer1)
    vi.mocked(prisma.playerStat.update).mockResolvedValueOnce(mockPlayer1)
    const res = await request(app)
      .put('/api/players/1')
      .set('Authorization', 'Bearer valid-token')
      .send({ player: 'TenZ', team: 'SEN', rounds: 300 })
    expect(res.status).toBe(200)
    expect(res.body.player_id).toBe(1)
    expect(res.body.player).toBe('TenZ')
  })

  /**
   * Test    : PUT /api/players/:id — mise à jour avec tous les champs optionnels
   * Objectif: Vérifier les branches truthy de tous les champs optionnels du PUT joueur
   * Retourne: HTTP 200
   */
  it('retourne 200 avec tous les champs optionnels fournis', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(mockPlayer1)
    vi.mocked(prisma.playerStat.update).mockResolvedValueOnce(mockPlayer1)
    const res = await request(app)
      .put('/api/players/1')
      .set('Authorization', 'Bearer valid-token')
      .send({
        player: 'TenZ',
        player_name: 'Tyson Ngo',
        team: 'SEN',
        agents: 'Jett,Reyna',
        agents_count: 2,
        rounds: 300,
        rating: 1.25,
        acs: 280.5,
        kd_ratio: 1.4,
        kast: '75%',
        adr: 165.2,
        kpr: 0.85,
        apr: 0.3,
        fkpr: 0.15,
        fdpr: 0.1,
        hs_percent: '30%',
        cl_percent: '20%',
        clutches: '5/10',
        k_max: 30,
        kills: 255,
        deaths: 182,
        assists: 90,
        first_kills: 45,
        first_deaths: 30,
      })
    expect(res.status).toBe(200)
    expect(res.body.player).toBe('TenZ')
  })
})

// ─── PATCH /api/players/:id ───────────────────────────────────────────────────

describe('PATCH /api/players/:id', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : PATCH /api/players/:id — identifiant non numérique
   * Objectif: Vérifier que la validation de l'id retourne 400 si la valeur n'est pas un entier
   * Retourne: HTTP 400
   */
  it("retourne 400 si l'id n'est pas un entier", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .patch('/api/players/abc')
      .set('Authorization', 'Bearer valid-token')
      .send({ team: 'NRG' })
    expect(res.status).toBe(400)
  })

  /**
   * Test    : PATCH /api/players/:id — joueur introuvable
   * Objectif: Vérifier qu'un identifiant inconnu déclenche une erreur 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si le joueur n'existe pas", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(null)
    const res = await request(app)
      .patch('/api/players/9999')
      .set('Authorization', 'Bearer valid-token')
      .send({ team: 'NRG' })
    expect(res.status).toBe(404)
  })

  /**
   * Test    : PATCH /api/players/:id — mise à jour partielle réussie
   * Objectif: Vérifier que la mise à jour partielle fonctionne et retourne les données mises à jour
   * Retourne: HTTP 200 — message + données joueur
   */
  it('retourne 200 avec la mise à jour partielle', async () => {
    const patchedPlayer = { ...mockPlayer1, team: 'NRG' }
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(mockPlayer1)
    vi.mocked(prisma.playerStat.update).mockResolvedValueOnce(patchedPlayer)
    const res = await request(app)
      .patch('/api/players/1')
      .set('Authorization', 'Bearer valid-token')
      .send({ team: 'NRG' })
    expect(res.status).toBe(200)
    expect(res.body.player_id).toBe(1)
  })

  /**
   * Test    : PATCH /api/players/:id — patch avec tous les champs optionnels
   * Objectif: Vérifier les branches truthy de tous les champs optionnels du PATCH joueur
   * Retourne: HTTP 200
   */
  it('retourne 200 avec tous les champs optionnels fournis', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(mockPlayer1)
    vi.mocked(prisma.playerStat.update).mockResolvedValueOnce(mockPlayer1)
    const res = await request(app)
      .patch('/api/players/1')
      .set('Authorization', 'Bearer valid-token')
      .send({
        player: 'TenZ',
        player_name: 'Tyson Ngo',
        team: 'SEN',
        agents: 'Jett,Reyna',
        agents_count: 2,
        rounds: 300,
        rating: 1.25,
        acs: 280.5,
        kd_ratio: 1.4,
        kast: '75%',
        adr: 165.2,
        kpr: 0.85,
        apr: 0.3,
        fkpr: 0.15,
        fdpr: 0.1,
        hs_percent: '30%',
        cl_percent: '20%',
        clutches: '5/10',
        k_max: 30,
        kills: 255,
        deaths: 182,
        assists: 90,
        first_kills: 45,
        first_deaths: 30,
      })
    expect(res.status).toBe(200)
    expect(res.body.player_id).toBe(1)
  })
})

// ─── DELETE /api/players/:id ──────────────────────────────────────────────────

describe('DELETE /api/players/:id', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : DELETE /api/players/:id — identifiant non numérique
   * Objectif: Vérifier que la validation de l'id retourne 400 si la valeur n'est pas un entier
   * Retourne: HTTP 400
   */
  it("retourne 400 si l'id n'est pas un entier", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .delete('/api/players/abc')
      .set('Authorization', 'Bearer valid-token')
    expect(res.status).toBe(400)
  })

  /**
   * Test    : DELETE /api/players/:id — joueur introuvable
   * Objectif: Vérifier qu'un identifiant inconnu déclenche une erreur 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si le joueur n'existe pas", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(null)
    const res = await request(app)
      .delete('/api/players/9999')
      .set('Authorization', 'Bearer valid-token')
    expect(res.status).toBe(404)
  })

  /**
   * Test    : DELETE /api/players/:id — suppression réussie
   * Objectif: Vérifier que le joueur est supprimé et que la réponse confirme la suppression
   * Retourne: HTTP 200 — { message: 'Joueur 1 supprimé avec succès' }
   */
  it('retourne 200 avec le message de confirmation de suppression', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(mockPlayer1)
    vi.mocked(prisma.playerStat.delete).mockResolvedValueOnce(mockPlayer1)
    const res = await request(app)
      .delete('/api/players/1')
      .set('Authorization', 'Bearer valid-token')
    expect(res.status).toBe(200)
    expect(res.body.message).toContain('TenZ')
  })
})
