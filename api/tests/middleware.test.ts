// api/tests/middleware.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import express from 'express'

// Mock du client Prisma – doit être déclaré avant tout import qui l'utilise
vi.mock('../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    user: {
      findUnique: vi.fn(),
    },
  },
}))

import { AppError, errorHandler } from '../src/middleware/errorHandler.js'
import { requireAuth } from '../src/middleware/auth.js'
import { prisma } from '../src/client.js'

// ─── AppError ────────────────────────────────────────────────────────────────

describe('AppError', () => {
  /**
   * Test    : Instanciation de AppError
   * Objectif: Vérifier que AppError initialise correctement statusCode, message et name, et qu'elle étend Error
   * Retourne: Instance avec statusCode 404, message 'Not found', name 'AppError'
   */
  it('crée une erreur avec statusCode et message corrects', () => {
    const err = new AppError(404, 'Not found')
    expect(err.statusCode).toBe(404)
    expect(err.message).toBe('Not found')
    expect(err.name).toBe('AppError')
    expect(err instanceof Error).toBe(true)
  })
})

// ─── errorHandler ─────────────────────────────────────────────────────────────

describe('errorHandler', () => {
  function buildApp(thrownError: unknown) {
    const app = express()
    app.get('/test', (_req, _res, next) => {
      next(thrownError)
    })
    app.use(errorHandler)
    return app
  }

  /**
   * Test    : errorHandler — propagation d'une AppError
   * Objectif: Vérifier que errorHandler utilise le statusCode de l'AppError et retourne son message dans la réponse
   * Retourne: HTTP 422 — { error: 'Unprocessable' }
   */
  it('retourne statusCode et message pour une AppError', async () => {
    const res = await request(buildApp(new AppError(422, 'Unprocessable'))).get('/test')
    expect(res.status).toBe(422)
    expect(res.body).toEqual({ error: 'Unprocessable' })
  })

  /**
   * Test    : errorHandler — propagation d'une erreur générique
   * Objectif: Vérifier que toute erreur non-AppError est masquée et retourne un message générique 500
   * Retourne: HTTP 500 — { error: 'Une erreur interne est survenue, veuillez réessayer plus tard' }
   */
  it('retourne 500 pour une erreur inconnue', async () => {
    const res = await request(buildApp(new Error('Boom'))).get('/test')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({
      error: 'Une erreur interne est survenue, veuillez réessayer plus tard',
    })
  })
})

// ─── requireAuth ──────────────────────────────────────────────────────────────

describe('requireAuth', () => {
  function buildApp() {
    const app = express()
    app.get('/protected', requireAuth, (_req, res) => {
      res.status(200).json({ ok: true })
    })
    app.use(errorHandler)
    return app
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : requireAuth — header Authorization absent
   * Objectif: Vérifier que requireAuth bloque la requête quand aucun header Authorization n'est envoyé
   * Retourne: HTTP 401 — message 'Token d'authentification manquant ou mal formaté'
   */
  it('retourne 401 si le header Authorization est absent', async () => {
    const res = await request(buildApp()).get('/protected')
    expect(res.status).toBe(401)
    expect(res.body).toEqual({
      error: "Token d'authentification manquant ou mal formaté, veuillez vous reconnecter",
    })
  })

  /**
   * Test    : requireAuth — header Authorization au format invalide (pas de Bearer)
   * Objectif: Vérifier que requireAuth rejette les headers qui ne commencent pas par 'Bearer '
   * Retourne: HTTP 401 — message 'Token d'authentification manquant ou mal formaté'
   */
  it('retourne 401 si le header ne commence pas par Bearer', async () => {
    const res = await request(buildApp()).get('/protected').set('Authorization', 'Basic abc')
    expect(res.status).toBe(401)
    expect(res.body).toEqual({
      error: "Token d'authentification manquant ou mal formaté, veuillez vous reconnecter",
    })
  })

  /**
   * Test    : requireAuth — token inexistant en base
   * Objectif: Vérifier que requireAuth rejette un token valide en format mais absent de la base de données
   * Retourne: HTTP 401 — message 'Token invalide ou expiré'
   */
  it('retourne 401 si le token est invalide (pas en DB)', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(null)
    const res = await request(buildApp())
      .get('/protected')
      .set('Authorization', 'Bearer invalid-token')
    expect(res.status).toBe(401)
    expect(res.body).toEqual({ error: 'Token invalide ou expiré, veuillez vous reconnecter' })
  })

  /**
   * Test    : requireAuth — token valide trouvé en base
   * Objectif: Vérifier que requireAuth appelle next() et laisse passer la requête quand le token est reconnu
   * Retourne: HTTP 200 — { ok: true } (réponse du handler suivant)
   */
  it('appelle next() et retourne 200 si le token est valide', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({
      user_id: 1,
      username: 'alice',
      email: 'alice@example.com',
      password_hash: 'hashed',
      token: 'valid-token',
      is_admin: false,
      created_at: new Date(),
    })
    const res = await request(buildApp())
      .get('/protected')
      .set('Authorization', 'Bearer valid-token')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ ok: true })
  })
})
