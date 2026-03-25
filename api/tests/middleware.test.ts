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
    app.get('/test', (_req, _res, next) => { next(thrownError) })
    app.use(errorHandler)
    return app
  }

  it('retourne statusCode et message pour une AppError', async () => {
    const res = await request(buildApp(new AppError(422, 'Unprocessable'))).get('/test')
    expect(res.status).toBe(422)
    expect(res.body).toEqual({ error: 'Unprocessable' })
  })

  it('retourne 500 pour une erreur inconnue', async () => {
    const res = await request(buildApp(new Error('Boom'))).get('/test')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: 'Une erreur interne est survenue, veuillez réessayer plus tard' })
  })
})

// ─── requireAuth ──────────────────────────────────────────────────────────────

describe('requireAuth', () => {
  function buildApp() {
    const app = express()
    app.get('/protected', requireAuth, (_req, res) => { res.status(200).json({ ok: true }) })
    app.use(errorHandler)
    return app
  }

  beforeEach(() => { vi.clearAllMocks() })

  it('retourne 401 si le header Authorization est absent', async () => {
    const res = await request(buildApp()).get('/protected')
    expect(res.status).toBe(401)
    expect(res.body).toEqual({ error: 'Token d\'authentification manquant ou mal formaté, veuillez vous reconnecter' })
  })

  it('retourne 401 si le header ne commence pas par Bearer', async () => {
    const res = await request(buildApp()).get('/protected').set('Authorization', 'Basic abc')
    expect(res.status).toBe(401)
    expect(res.body).toEqual({ error: 'Token d\'authentification manquant ou mal formaté, veuillez vous reconnecter' })
  })

  it('retourne 401 si le token est invalide (pas en DB)', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(null)
    const res = await request(buildApp()).get('/protected').set('Authorization', 'Bearer invalid-token')
    expect(res.status).toBe(401)
    expect(res.body).toEqual({ error: 'Token invalide ou expiré, veuillez vous reconnecter' })
  })

  it('appelle next() et retourne 200 si le token est valide', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce({
      user_id: 1,
      username: 'alice',
      email: 'alice@example.com',
      password_hash: 'hashed',
      token: 'valid-token',
      created_at: new Date(),
    })
    const res = await request(buildApp()).get('/protected').set('Authorization', 'Bearer valid-token')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ ok: true })
  })
})
