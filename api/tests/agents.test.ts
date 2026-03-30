// api/tests/agents.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    agentStat: {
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

const mockAgents = [
  { agent_name: 'Jett', total_utilization: '18.5', map_utilizations: null },
  { agent_name: 'Sage', total_utilization: '12.0', map_utilizations: null },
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

// ─── GET /api/agents ─────────────────────────────────────────────────────

describe('GET /api/agents', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : GET /api/agents — liste sans paramètre de tri
   * Objectif: Vérifier que tous les agents sont retournés triés par taux d'utilisation décroissant (comportement par défaut)
   * Retourne: HTTP 200 — tableau de 2 agents, Prisma appelé avec orderBy total_utilization 'desc'
   */
  it('retourne 200 avec la liste de tous les agents (tri desc par défaut)', async () => {
    vi.mocked(prisma.agentStat.findMany).mockResolvedValueOnce(mockAgents)
    const res = await request(app).get('/api/agents')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
    expect(prisma.agentStat.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { total_utilization: 'desc' } }),
    )
  })

  /**
   * Test    : GET /api/agents — tri croissant via le paramètre ?sort=asc
   * Objectif: Vérifier que le paramètre sort=asc est bien pris en compte et inverse l'ordre de tri
   * Retourne: HTTP 200 — Prisma appelé avec orderBy total_utilization 'asc'
   */
  it('retourne 200 trié par utilisation croissante avec ?sort=asc', async () => {
    vi.mocked(prisma.agentStat.findMany).mockResolvedValueOnce([...mockAgents].reverse())
    const res = await request(app).get('/api/agents?sort=asc')
    expect(res.status).toBe(200)
    expect(prisma.agentStat.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { total_utilization: 'asc' } }),
    )
  })

  /**
   * Test    : GET /api/agents — base de données vide
   * Objectif: Vérifier que l'API gère proprement une collection vide sans provoquer d'erreur
   * Retourne: HTTP 200 — tableau vide []
   */
  it('retourne 200 avec un tableau vide si aucun agent en base', async () => {
    vi.mocked(prisma.agentStat.findMany).mockResolvedValueOnce([])
    const res = await request(app).get('/api/agents')
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  /**
   * Test    : GET /api/agents — erreur base de données
   * Objectif: Vérifier que toute exception Prisma est transmise au errorHandler et retourne 500
   * Retourne: HTTP 500
   */
  it('retourne 500 si la base de données est inaccessible', async () => {
    vi.mocked(prisma.agentStat.findMany).mockRejectedValueOnce(new Error('DB error'))
    const res = await request(app).get('/api/agents')
    expect(res.status).toBe(500)
  })
})

// ─── GET /api/agents/:name ─────────────────────────────────────────────────

describe('GET /api/agents/:name', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : GET /api/agents/:name — agent trouvé par son nom
   * Objectif: Vérifier que la route retourne les statistiques complètes de l'agent correspondant
   * Retourne: HTTP 200 — objet avec agent_name 'Jett'
   */
  it("retourne 200 avec les stats de l'agent si trouvé", async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(mockAgents[0])
    const res = await request(app).get('/api/agents/Jett')
    expect(res.status).toBe(200)
    expect(res.body.agent_name).toBe('Jett')
  })

  /**
   * Test    : GET /api/agents/:name — recherche insensible à la casse
   * Objectif: Vérifier que Prisma est appelé avec mode 'insensitive' (ex: 'jett' trouve 'Jett')
   * Retourne: Prisma findFirst appelé avec { equals: 'jett', mode: 'insensitive' }
   */
  it('utilise une recherche insensible à la casse', async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(mockAgents[0])
    await request(app).get('/api/agents/jett')
    expect(prisma.agentStat.findFirst).toHaveBeenCalledWith({
      where: { agent_name: { equals: 'jett', mode: 'insensitive' } },
    })
  })

  /**
   * Test    : GET /api/agents/:name — agent introuvable
   * Objectif: Vérifier qu'un nom d'agent inconnu déclenche une erreur 404 avec un message explicite
   * Retourne: HTTP 404 — { error: 'Aucun agent nommé "Unknown" n'a été trouvé' }
   */
  it("retourne 404 si l'agent n'existe pas", async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(null)
    const res = await request(app).get('/api/agents/Unknown')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Aucun agent nommé "Unknown" n\'a été trouvé' })
  })
})

// ─── POST /api/agents ──────────────────────────────────────────────────

describe('POST /api/agents', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : POST /api/agents — requête non authentifiée
   * Objectif: Vérifier que le middleware requireAuth bloque toute création sans header Authorization
   * Retourne: HTTP 401
   */
  it("retourne 401 si aucun token n'est fourni", async () => {
    const res = await request(app)
      .post('/api/agents')
      .send({ agent_name: 'Neon', total_utilization: 12.5 })
    expect(res.status).toBe(401)
  })

  /**
   * Test    : POST /api/agents — champ obligatoire agent_name manquant
   * Objectif: Vérifier que l'absence de agent_name dans le body est rejetée avec une erreur de validation
   * Retourne: HTTP 400 — réponse JSON avec propriété 'error'
   */
  it('retourne 400 si agent_name est absent', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .post('/api/agents')
      .set('Authorization', 'Bearer valid-token')
      .send({ total_utilization: 12.5 })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  /**
   * Test    : POST /api/agents — champ obligatoire total_utilization manquant
   * Objectif: Vérifier que l'absence de total_utilization dans le body est rejetée avec une erreur de validation
   * Retourne: HTTP 400 — réponse JSON avec propriété 'error'
   */
  it('retourne 400 si total_utilization est absent', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .post('/api/agents')
      .set('Authorization', 'Bearer valid-token')
      .send({ agent_name: 'Neon' })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  /**
   * Test    : POST /api/agents — création minimale avec les champs obligatoires
   * Objectif: Vérifier que Prisma crée l'agent et que la route retourne ses données
   * Retourne: HTTP 201 — objet agent avec agent_name 'Neon'
   */
  it("retourne 201 avec l'agent créé", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.agentStat.create).mockResolvedValueOnce({
      agent_name: 'Neon',
      total_utilization: '12.5',
      map_utilizations: null,
    })
    const res = await request(app)
      .post('/api/agents')
      .set('Authorization', 'Bearer valid-token')
      .send({ agent_name: 'Neon', total_utilization: 12.5 })
    expect(res.status).toBe(201)
    expect(res.body.agent_name).toBe('Neon')
  })

  /**
   * Test    : POST /api/agents — tentative de création d'un agent en doublon
   * Objectif: Vérifier que l'erreur Prisma P2002 (contrainte d'unicité) est interceptée et convertie en 409
   * Retourne: HTTP 409 — { error: 'Un agent avec ce nom existe déjà' }
   */
  it("retourne 409 si l'agent existe déjà (erreur P2002)", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.agentStat.create).mockRejectedValueOnce({
      code: 'P2002',
      message: 'Unique constraint',
    })
    const res = await request(app)
      .post('/api/agents')
      .set('Authorization', 'Bearer valid-token')
      .send({ agent_name: 'Jett', total_utilization: 18.5 })
    expect(res.status).toBe(409)
    expect(res.body).toEqual({ error: 'Un agent avec ce nom existe déjà' })
  })

  /**
   * Test    : POST /api/agents — erreur DB inattendue (non-P2002)
   * Objectif: Vérifier que toute erreur autre que P2002 est propagée via next() et retourne 500
   * Retourne: HTTP 500
   */
  it('retourne 500 si une erreur inattendue se produit', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.agentStat.create).mockRejectedValueOnce(new Error('DB error'))
    const res = await request(app)
      .post('/api/agents')
      .set('Authorization', 'Bearer valid-token')
      .send({ agent_name: 'Neon', total_utilization: 12.5 })
    expect(res.status).toBe(500)
  })

  /**
   * Test    : POST /api/agents — création avec le champ optionnel map_utilizations
   * Objectif: Vérifier que le champ optionnel est bien transmis à Prisma et présent dans la réponse (branch coverage)
   * Retourne: HTTP 201 — objet avec map_utilizations renseigné à 'Ascent:15,Bind:10'
   */
  it('retourne 201 avec le champ optionnel map_utilizations fourni', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.agentStat.create).mockResolvedValueOnce({
      agent_name: 'Neon',
      total_utilization: '12.5',
      map_utilizations: 'Ascent:15,Bind:10',
    })
    const res = await request(app)
      .post('/api/agents')
      .set('Authorization', 'Bearer valid-token')
      .send({ agent_name: 'Neon', total_utilization: 12.5, map_utilizations: 'Ascent:15,Bind:10' })
    expect(res.status).toBe(201)
    expect(res.body.map_utilizations).toBe('Ascent:15,Bind:10')
  })
})

// ─── PUT /api/agents/:name ──────────────────────────────────────────────────

describe('PUT /api/agents/:name', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : PUT /api/agents/:name — requête non authentifiée
   * Objectif: Vérifier que le middleware requireAuth bloque toute mise à jour sans header Authorization
   * Retourne: HTTP 401
   */
  it("retourne 401 si aucun token n'est fourni", async () => {
    const res = await request(app).put('/api/agents/Jett').send({ total_utilization: 20 })
    expect(res.status).toBe(401)
  })

  /**
   * Test    : PUT /api/agents/:name — agent introuvable
   * Objectif: Vérifier qu'un nom d'agent inconnu déclenche une erreur 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si l'agent n'existe pas", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(null)
    const res = await request(app)
      .put('/api/agents/Unknown')
      .set('Authorization', 'Bearer valid-token')
      .send({ total_utilization: 20 })
    expect(res.status).toBe(404)
  })

  /**
   * Test    : PUT /api/agents/:name — total_utilization manquant
   * Objectif: Vérifier que l'absence du champ obligatoire total_utilization déclenche une erreur 400
   * Retourne: HTTP 400
   */
  it('retourne 400 si total_utilization est absent', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(mockAgents[0])
    const res = await request(app)
      .put('/api/agents/Jett')
      .set('Authorization', 'Bearer valid-token')
      .send({})
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  /**
   * Test    : PUT /api/agents/:name — mise à jour complète réussie
   * Objectif: Vérifier que l'agent est mis à jour et que la réponse contient les nouvelles données
   * Retourne: HTTP 200 — objet avec agent_name 'Jett' et total_utilization '20'
   */
  it('retourne 200 avec les données mises à jour', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(mockAgents[0])
    vi.mocked(prisma.agentStat.update).mockResolvedValueOnce({
      agent_name: 'Jett',
      total_utilization: '20',
      map_utilizations: null,
    })
    const res = await request(app)
      .put('/api/agents/Jett')
      .set('Authorization', 'Bearer valid-token')
      .send({ total_utilization: 20 })
    expect(res.status).toBe(200)
    expect(res.body.agent_name).toBe('Jett')
    expect(res.body.total_utilization).toBe('20')
  })

  /**
   * Test    : PUT /api/agents/:name — mise à jour avec map_utilizations fourni
   * Objectif: Vérifier que le champ optionnel map_utilizations est bien transmis (branche truthy du ternaire)
   * Retourne: HTTP 200 — agent avec map_utilizations renseigné
   */
  it('retourne 200 avec map_utilizations fourni (branche ternaire truthy)', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(mockAgents[0])
    vi.mocked(prisma.agentStat.update).mockResolvedValueOnce({
      agent_name: 'Jett',
      total_utilization: '20',
      map_utilizations: 'Ascent:15,Bind:10',
    })
    const res = await request(app)
      .put('/api/agents/Jett')
      .set('Authorization', 'Bearer valid-token')
      .send({ total_utilization: 20, map_utilizations: 'Ascent:15,Bind:10' })
    expect(res.status).toBe(200)
    expect(res.body.map_utilizations).toBe('Ascent:15,Bind:10')
  })
})

// ─── PATCH /api/agents/:name ─────────────────────────────────────────────────

describe('PATCH /api/agents/:name', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : PATCH /api/agents/:name — agent introuvable
   * Objectif: Vérifier qu'un nom d'agent inconnu déclenche une erreur 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si l'agent n'existe pas", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(null)
    const res = await request(app)
      .patch('/api/agents/Unknown')
      .set('Authorization', 'Bearer valid-token')
      .send({ total_utilization: 15 })
    expect(res.status).toBe(404)
  })

  /**
   * Test    : PATCH /api/agents/:name — mise à jour partielle réussie
   * Objectif: Vérifier que la mise à jour partielle fonctionne et retourne les données mises à jour
   * Retourne: HTTP 200 — message + données agent
   */
  it('retourne 200 avec la mise à jour partielle', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(mockAgents[0])
    vi.mocked(prisma.agentStat.update).mockResolvedValueOnce({
      agent_name: 'Jett',
      total_utilization: '15',
      map_utilizations: null,
    })
    const res = await request(app)
      .patch('/api/agents/Jett')
      .set('Authorization', 'Bearer valid-token')
      .send({ total_utilization: 15 })
    expect(res.status).toBe(200)
    expect(res.body.agent_name).toBe('Jett')
  })

  /**
   * Test    : PATCH /api/agents/:name — mise à jour avec map_utilizations seulement
   * Objectif: Vérifier que la branche truthy de map_utilizations et falsy de total_utilization sont toutes deux couvertes
   * Retourne: HTTP 200
   */
  it('retourne 200 avec seulement map_utilizations fourni', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(mockAgents[0])
    vi.mocked(prisma.agentStat.update).mockResolvedValueOnce({
      agent_name: 'Jett',
      total_utilization: '18.5',
      map_utilizations: 'Ascent:20',
    })
    const res = await request(app)
      .patch('/api/agents/Jett')
      .set('Authorization', 'Bearer valid-token')
      .send({ map_utilizations: 'Ascent:20' })
    expect(res.status).toBe(200)
    expect(res.body.agent_name).toBe('Jett')
  })
})

// ─── DELETE /api/agents/:name ────────────────────────────────────────────────

describe('DELETE /api/agents/:name', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : DELETE /api/agents/:name — agent introuvable
   * Objectif: Vérifier qu'un nom d'agent inconnu déclenche une erreur 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si l'agent n'existe pas", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(null)
    const res = await request(app)
      .delete('/api/agents/Unknown')
      .set('Authorization', 'Bearer valid-token')
    expect(res.status).toBe(404)
  })

  /**
   * Test    : DELETE /api/agents/:name — suppression réussie
   * Objectif: Vérifier que l'agent est supprimé et que la réponse confirme la suppression
   * Retourne: HTTP 200 — { message: 'Agent "Jett" supprimé avec succès' }
   */
  it("retourne 200 avec le message de confirmation de suppression", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(mockAgents[0])
    vi.mocked(prisma.agentStat.delete).mockResolvedValueOnce(mockAgents[0])
    const res = await request(app)
      .delete('/api/agents/Jett')
      .set('Authorization', 'Bearer valid-token')
    expect(res.status).toBe(200)
    expect(res.body.message).toContain('Jett')
  })
})
