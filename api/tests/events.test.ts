// api/tests/events.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    eventInfo: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
  },
}))

import { app } from '../src/app.js'
import { prisma } from '../src/client.js'

const mockEvent1 = {
  event_id: 42,
  url: 'https://vlr.gg/event/42',
  title: 'VCT Americas 2024',
  subtitle: 'Stage 1',
  dates: 'Jan 20 – Mar 10, 2024',
  prize_pool: '$500,000',
  location: 'Los Angeles, USA',
}

const mockEvent2 = {
  event_id: 43,
  url: 'https://vlr.gg/event/43',
  title: 'VCT Pacific 2024',
  subtitle: 'Stage 1',
  dates: 'Feb 5 – Apr 2, 2024',
  prize_pool: '$500,000',
  location: 'Seoul, South Korea',
}

const mockUser = {
  user_id: 1,
  username: 'admin',
  email: 'admin@example.com',
  password_hash: 'hash',
  token: 'valid-token',
  is_admin: false,
  created_at: new Date(),
}

// ─── GET /api/events ──────────────────────────────────────────────────────────

describe('GET /api/events', () => {
  beforeEach(() => { vi.clearAllMocks() })

  /**
   * Test    : GET /api/events — liste de tous les événements
   * Objectif: Vérifier que tous les événements disponibles sont retournés depuis la base de données
   * Retourne: HTTP 200 — tableau de 2 événements
   */
  it('retourne 200 avec tous les événements', async () => {
    vi.mocked(prisma.eventInfo.findMany).mockResolvedValueOnce([mockEvent1, mockEvent2])
    const res = await request(app).get('/api/events')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
  })

  /**
   * Test    : GET /api/events — base de données vide
   * Objectif: Vérifier que l'API gère proprement une collection vide sans provoquer d'erreur
   * Retourne: HTTP 200 — tableau vide []
   */
  it('retourne un tableau vide si aucun événement n\'existe', async () => {
    vi.mocked(prisma.eventInfo.findMany).mockResolvedValueOnce([])
    const res = await request(app).get('/api/events')
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  /**
   * Test    : GET /api/events — erreur base de données
   * Objectif: Vérifier que toute exception Prisma est transmise au errorHandler et retourne 500
   * Retourne: HTTP 500
   */
  it('retourne 500 si la base de données est inaccessible', async () => {
    vi.mocked(prisma.eventInfo.findMany).mockRejectedValueOnce(new Error('DB error'))
    const res = await request(app).get('/api/events')
    expect(res.status).toBe(500)
  })
})

// ─── GET /api/events/:id ──────────────────────────────────────────────────────

describe('GET /api/events/:id', () => {
  beforeEach(() => { vi.clearAllMocks() })

  /**
   * Test    : GET /api/events/:id — événement trouvé avec ses matchs
   * Objectif: Vérifier que l'événement et la liste de ses matchs associés sont retournés
   * Retourne: HTTP 200 — objet avec event_id=42 et propriété matches
   */
  it('retourne 200 avec l\'événement et ses matchs associés', async () => {
    const eventWithMatches = { ...mockEvent1, matches: [] }
    vi.mocked(prisma.eventInfo.findUnique).mockResolvedValueOnce(eventWithMatches)
    const res = await request(app).get('/api/events/42')
    expect(res.status).toBe(200)
    expect(res.body.event_id).toBe(42)
    expect(res.body).toHaveProperty('matches')
  })

  /**
   * Test    : GET /api/events/:id — événement introuvable
   * Objectif: Vérifier qu'un identifiant inconnu déclenche une erreur 404 avec message explicite
   * Retourne: HTTP 404 — réponse avec propriété error
   */
  it('retourne 404 si l\'événement n\'existe pas', async () => {
    vi.mocked(prisma.eventInfo.findUnique).mockResolvedValueOnce(null)
    const res = await request(app).get('/api/events/999')
    expect(res.status).toBe(404)
    expect(res.body).toHaveProperty('error')
  })

  /**
   * Test    : GET /api/events/:id — identifiant non numérique
   * Objectif: Vérifier que la validation de l'id retourne 400 si la valeur n'est pas un entier
   * Retourne: HTTP 400 — réponse avec propriété error
   */
  it('retourne 400 si l\'id n\'est pas un entier', async () => {
    const res = await request(app).get('/api/events/abc')
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })
})

// ─── POST /api/events ─────────────────────────────────────────────────────────

describe('POST /api/events', () => {
  beforeEach(() => { vi.clearAllMocks() })

  /**
   * Test    : POST /api/events — requête non authentifiée
   * Objectif: Vérifier que le middleware requireAuth bloque toute création sans header Authorization
   * Retourne: HTTP 401
   */
  it('retourne 401 si aucun token n\'est fourni', async () => {
    const res = await request(app)
      .post('/api/events')
      .send({ title: 'VCT Masters' })
    expect(res.status).toBe(401)
  })

  /**
   * Test    : POST /api/events — champ obligatoire title manquant
   * Objectif: Vérifier la validation du body et qu'un title absent déclenche une erreur 400
   * Retourne: HTTP 400 — réponse avec propriété error
   */
  it('retourne 400 si title est absent', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', 'Bearer valid-token')
      .send({})
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  /**
   * Test    : POST /api/events — création minimale (champ title uniquement)
   * Objectif: Vérifier que la création d'événement fonctionne avec le seul champ requis (title)
   * Retourne: HTTP 201 — objet avec event_id=42 et title='VCT Americas 2024'
   */
  it('retourne 201 avec l\'événement créé si les données sont valides', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.eventInfo.create).mockResolvedValueOnce(mockEvent1)
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', 'Bearer valid-token')
      .send({ title: 'VCT Americas 2024' })
    expect(res.status).toBe(201)
    expect(res.body.event_id).toBe(42)
    expect(res.body.title).toBe('VCT Americas 2024')
  })

  /**
   * Test    : POST /api/events — création avec tous les champs optionnels
   * Objectif: Vérifier que les champs optionnels (url, subtitle, dates, prize_pool, location) sont acceptés
   * Retourne: HTTP 201 — objet avec event_id=42
   */
  it('retourne 201 avec tous les champs optionnels fournis', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.eventInfo.create).mockResolvedValueOnce(mockEvent1)
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', 'Bearer valid-token')
      .send({
        title: 'VCT Americas 2024',
        url: 'https://vlr.gg/event/42',
        subtitle: 'Stage 1',
        dates: 'Jan 20 – Mar 10, 2024',
        prize_pool: '$500,000',
        location: 'Los Angeles, USA',
      })
    expect(res.status).toBe(201)
    expect(res.body.event_id).toBe(42)
  })
})
