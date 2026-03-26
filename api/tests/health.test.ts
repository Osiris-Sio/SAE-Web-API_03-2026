// api/tests/none.test.ts

// Importation des modules de test et de supertest pour les requêtes HTTP
import { vi, describe, it, expect } from 'vitest'
import request from 'supertest'

// Mock du client Prisma – doit être déclaré avant tout import de app.ts
vi.mock('../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
  },
}))

// Importation de l'application Express après le mock
import { app } from '../src/app.js'
import { prisma } from '../src/client.js'

// Tests pour la route de santé de l'API
describe('GET /api/health', () => {
  /**
   * Test    : GET /api/health — base de données accessible
   * Objectif: Vérifier que l'API retourne un statut 'ok' quand $queryRaw réussit
   * Retourne: HTTP 200 — { status: 'ok', api: 'up', database: 'up' }
   */
  it('retourne 200 quand la DB est accessible', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValueOnce([{ '?column?': 1 }])

    const res = await request(app).get('/api/health')

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ status: 'ok', api: 'up', database: 'up' })
  })
  
  /**
   * Test    : GET /api/health — base de données inaccessible
   * Objectif: Vérifier que l'API retourne un statut 'error' quand $queryRaw échoue (connexion refusée)
   * Retourne: HTTP 503 — { status: 'error', api: 'up', database: 'down' }
   */
  it('retourne 503 quand la DB est inaccessible', async () => {
    vi.mocked(prisma.$queryRaw).mockRejectedValueOnce(new Error('Connection refused'))

    const res = await request(app).get('/api/health')

    expect(res.status).toBe(503)
    expect(res.body).toMatchObject({ status: 'error', api: 'up', database: 'down' })
  })
})
