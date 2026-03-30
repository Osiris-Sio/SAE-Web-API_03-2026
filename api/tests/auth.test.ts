// api/tests/auth.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import { createHash } from 'crypto'

// Mock du client Prisma
vi.mock('../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    user: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  },
}))

import { app } from '../src/app.js'
import { prisma } from '../src/client.js'

function hash(password: string) {
  return createHash('sha256').update(password).digest('hex')
}

// ─── POST /api/auth/register ──────────────────────────────────────────────────

describe('POST /api/auth/register', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : POST /api/auth/register — champ obligatoire manquant
   * Objectif: Vérifier que la validation du body rejette toute inscription sans username, email ou password
   * Retourne: HTTP 400 — { error: 'Les champs username, email et password sont obligatoires' }
   */
  it('retourne 400 si un champ est manquant', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'a@b.com', password: 'secret' })
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: 'Les champs username, email et password sont obligatoires' })
  })

  /**
   * Test    : POST /api/auth/register — username ou email déjà utilisé
   * Objectif: Vérifier que l'inscription est bloquée si le username ou l'email est déjà présent en base
   * Retourne: HTTP 409 — { error: 'Ce nom d'utilisateur ou cette adresse email est déjà utilisé(e)' }
   */
  it('retourne 409 si le username/email est déjà utilisé', async () => {
    vi.mocked(prisma.user.findFirst).mockResolvedValueOnce({
      user_id: 1,
      username: 'alice',
      email: 'alice@example.com',
      password_hash: hash('secret'),
      token: 'tok',
      is_admin: false,
      created_at: new Date(),
    })
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'alice', email: 'alice@example.com', password: 'secret' })
    expect(res.status).toBe(409)
    expect(res.body).toEqual({
      error: "Ce nom d'utilisateur ou cette adresse email est déjà utilisé(e)",
    })
  })

  /**
   * Test    : POST /api/auth/register — inscription réussie
   * Objectif: Vérifier que le compte est créé, qu'un token est généré et que is_admin vaut false par défaut
   * Retourne: HTTP 201 — objet avec token (string) et is_admin false
   */
  it('retourne 201 avec un token si les données sont valides', async () => {
    vi.mocked(prisma.user.findFirst).mockResolvedValueOnce(null)
    vi.mocked(prisma.user.create).mockResolvedValueOnce({
      user_id: 1,
      username: 'bob',
      email: 'bob@example.com',
      password_hash: hash('secret'),
      token: 'generated-token',
      is_admin: false,
      created_at: new Date(),
    })
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'bob', email: 'bob@example.com', password: 'secret' })
    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('token')
    expect(typeof res.body.token).toBe('string')
    expect(res.body.is_admin).toBe(false)
  })

  /**
   * Test    : POST /api/auth/register — inscription avec is_admin à true
   * Objectif: Vérifier que le champ is_admin optionnel est bien pris en compte lors de la création du compte
   * Retourne: HTTP 201 — objet avec is_admin true
   */
  it('retourne 201 avec is_admin true si fourni', async () => {
    vi.mocked(prisma.user.findFirst).mockResolvedValueOnce(null)
    vi.mocked(prisma.user.create).mockResolvedValueOnce({
      user_id: 2,
      username: 'admin',
      email: 'admin@example.com',
      password_hash: hash('secret'),
      token: 'admin-token',
      is_admin: true,
      created_at: new Date(),
    })
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'admin', email: 'admin@example.com', password: 'secret', is_admin: true })
    expect(res.status).toBe(201)
    expect(res.body.is_admin).toBe(true)
  })
})

// ─── POST /api/auth/login ─────────────────────────────────────────────────────

describe('POST /api/auth/login', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : POST /api/auth/login — champ obligatoire manquant
   * Objectif: Vérifier que la validation du body rejette toute connexion sans email ou password
   * Retourne: HTTP 400 — { error: 'Les champs email et password sont obligatoires' }
   */
  it('retourne 400 si un champ est manquant', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'a@b.com' })
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: 'Les champs email et password sont obligatoires' })
  })

  /**
   * Test    : POST /api/auth/login — email inconnu
   * Objectif: Vérifier que la connexion est refusée quand aucun compte ne correspond à l'email fourni
   * Retourne: HTTP 401 — { error: 'Email ou mot de passe incorrect' }
   */
  it("retourne 401 si l'email est inconnu", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(null)
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'unknown@example.com', password: 'secret' })
    expect(res.status).toBe(401)
    expect(res.body).toEqual({ error: 'Email ou mot de passe incorrect' })
  })

  /**
   * Test    : POST /api/auth/login — mot de passe incorrect
   * Objectif: Vérifier que la connexion est refusée quand le hash du mot de passe ne correspond pas
   * Retourne: HTTP 401 — { error: 'Email ou mot de passe incorrect' }
   */
  it('retourne 401 si le mot de passe est incorrect', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({
      user_id: 1,
      username: 'alice',
      email: 'alice@example.com',
      password_hash: hash('correct'),
      token: 'tok',
      is_admin: false,
      created_at: new Date(),
    })
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'wrong' })
    expect(res.status).toBe(401)
    expect(res.body).toEqual({ error: 'Email ou mot de passe incorrect' })
  })

  /**
   * Test    : POST /api/auth/login — connexion réussie
   * Objectif: Vérifier que la connexion retourne le token, le username, l'email et le statut is_admin
   * Retourne: HTTP 200 — objet avec token, username, email et is_admin
   */
  it('retourne 200 avec le token si les credentials sont valides', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({
      user_id: 1,
      username: 'alice',
      email: 'alice@example.com',
      password_hash: hash('secret'),
      token: 'my-bearer-token',
      is_admin: false,
      created_at: new Date(),
    })
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'secret' })
    expect(res.status).toBe(200)
    expect(res.body.token).toBe('my-bearer-token')
    expect(res.body.username).toBe('alice')
    expect(res.body.email).toBe('alice@example.com')
    expect(res.body.is_admin).toBe(false)
  })

  /**
   * Test    : POST /api/auth/login — connexion réussie quand user.token est null
   * Objectif: Vérifier que la route génère un nouveau token UUID et appelle prisma.user.update
   *           quand le champ token de l'utilisateur est null en base
   * Retourne: HTTP 200 — objet avec un token généré (string)
   */
  it('génère et sauvegarde un nouveau token si user.token est null', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({
      user_id: 1,
      username: 'alice',
      email: 'alice@example.com',
      password_hash: hash('secret'),
      token: null,
      is_admin: false,
      created_at: new Date(),
    })
    vi.mocked(prisma.user.update).mockResolvedValueOnce({
      user_id: 1,
      username: 'alice',
      email: 'alice@example.com',
      password_hash: hash('secret'),
      token: 'generated-uuid',
      is_admin: false,
      created_at: new Date(),
    })
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'secret' })
    expect(res.status).toBe(200)
    expect(typeof res.body.token).toBe('string')
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { user_id: 1 },
        data: expect.objectContaining({ token: expect.any(String) }),
      }),
    )
  })
})
