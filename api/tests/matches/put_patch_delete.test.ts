// api/tests/matches/put_patch_delete.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    match: {
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
  },
}))

import { app } from '../../src/app.js'
import { prisma } from '../../src/client.js'

const mockMatch1 = {
  match_id: 1,
  date_matches: '2024-01-20',
  time_matches: '18:00',
  team1: 'SEN',
  score1: 2,
  team2: 'NRG',
  score2: 1,
  score: '2-1',
  winner: 'SEN',
  status: 'Completed',
  week: 'Week 1',
  stage: 'Regular Season',
  match_title: 'SEN vs NRG',
  event: 'VCT Americas',
  date_overview: null,
  format: 'Bo3',
  teams: 'SEN,NRG',
  maps_played: 3,
  patch: '8.01',
  pick_ban_info: null,
  event_id: 42,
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

// ─── PUT /api/matches/:id ───────────────────────────────────────────────────

describe('PUT /api/matches/:id', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : PUT /api/matches/:id — identifiant non numérique
   * Objectif: Vérifier que la validation de l'id retourne 400 si la valeur n'est pas un entier
   * Retourne: HTTP 400
   */
  it("retourne 400 si l'id n'est pas un entier", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .put('/api/matches/abc')
      .set('Authorization', 'Bearer valid-token')
      .send({ team1: 'SEN', team2: 'NRG', event_id: 42 })
    expect(res.status).toBe(400)
  })

  /**
   * Test    : PUT /api/matches/:id — match introuvable
   * Objectif: Vérifier qu'un identifiant inconnu déclenche une erreur 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si le match n'existe pas", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(null)
    const res = await request(app)
      .put('/api/matches/9999')
      .set('Authorization', 'Bearer valid-token')
      .send({ team1: 'SEN', team2: 'NRG', event_id: 42 })
    expect(res.status).toBe(404)
  })

  /**
   * Test    : PUT /api/matches/:id — champs obligatoires team1/team2 manquants
   * Objectif: Vérifier que l'absence de team1 et team2 déclenche une erreur 400
   * Retourne: HTTP 400
   */
  it('retourne 400 si team1 et team2 sont absents', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(mockMatch1)
    const res = await request(app)
      .put('/api/matches/1')
      .set('Authorization', 'Bearer valid-token')
      .send({ event_id: 42 })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  /**
   * Test    : PUT /api/matches/:id — champ obligatoire event_id manquant
   * Objectif: Vérifier que l'absence de event_id déclenche une erreur 400
   * Retourne: HTTP 400
   */
  it('retourne 400 si event_id est absent', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(mockMatch1)
    const res = await request(app)
      .put('/api/matches/1')
      .set('Authorization', 'Bearer valid-token')
      .send({ team1: 'SEN', team2: 'NRG' })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  /**
   * Test    : PUT /api/matches/:id — mise à jour complète réussie
   * Objectif: Vérifier que le match est mis à jour et que la réponse contient les nouvelles données
   * Retourne: HTTP 200 — objet avec match_id 1 et team1 'SEN'
   */
  it('retourne 200 avec les données mises à jour', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(mockMatch1)
    vi.mocked(prisma.match.update).mockResolvedValueOnce(mockMatch1)
    const res = await request(app)
      .put('/api/matches/1')
      .set('Authorization', 'Bearer valid-token')
      .send({ team1: 'SEN', team2: 'NRG', event_id: 42 })
    expect(res.status).toBe(200)
    expect(res.body.match_id).toBe(1)
    expect(res.body.team1).toBe('SEN')
  })

  /**
   * Test    : PUT /api/matches/:id — erreur FK (P2003 event_id inexistant)
   * Objectif: Vérifier que l'erreur Prisma P2003 sur event_id est convertie en 400
   * Retourne: HTTP 400 — { error: "L'event_id fourni ne correspond à aucun événement existant" }
   */
  it("retourne 400 si l'event_id ne correspond à aucun événement (P2003)", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(mockMatch1)
    vi.mocked(prisma.match.update).mockRejectedValueOnce({ code: 'P2003', message: 'FK violation' })
    const res = await request(app)
      .put('/api/matches/1')
      .set('Authorization', 'Bearer valid-token')
      .send({ team1: 'SEN', team2: 'NRG', event_id: 9999 })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  /**
   * Test    : PUT /api/matches/:id — mise à jour avec tous les champs optionnels
   * Objectif: Vérifier les branches truthy de tous les champs optionnels du PUT match
   * Retourne: HTTP 200
   */
  it('retourne 200 avec tous les champs optionnels fournis', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(mockMatch1)
    vi.mocked(prisma.match.update).mockResolvedValueOnce(mockMatch1)
    const res = await request(app)
      .put('/api/matches/1')
      .set('Authorization', 'Bearer valid-token')
      .send({
        team1: 'SEN',
        team2: 'NRG',
        event_id: 42,
        date_matches: '2024-01-20',
        time_matches: '18:00',
        score1: 2,
        score2: 1,
        score: '2-1',
        winner: 'SEN',
        status: 'Completed',
        week: 'Week 1',
        stage: 'Regular Season',
        match_title: 'SEN vs NRG',
        event: 'VCT Americas',
        date_overview: '2024-01-20T20:00:00.000Z',
        format: 'Bo3',
        teams: 'SEN,NRG',
        maps_played: 3,
        patch: '8.01',
        pick_ban_info: 'Ascent,Bind',
      })
    expect(res.status).toBe(200)
    expect(res.body.match_id).toBe(1)
  })
})

// ─── PATCH /api/matches/:id ─────────────────────────────────────────────────

describe('PATCH /api/matches/:id', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : PATCH /api/matches/:id — identifiant non numérique
   * Objectif: Vérifier que la validation de l'id retourne 400 si la valeur n'est pas un entier
   * Retourne: HTTP 400
   */
  it("retourne 400 si l'id n'est pas un entier", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .patch('/api/matches/abc')
      .set('Authorization', 'Bearer valid-token')
      .send({ winner: 'NRG' })
    expect(res.status).toBe(400)
  })

  /**
   * Test    : PATCH /api/matches/:id — match introuvable
   * Objectif: Vérifier qu'un identifiant inconnu déclenche une erreur 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si le match n'existe pas", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(null)
    const res = await request(app)
      .patch('/api/matches/9999')
      .set('Authorization', 'Bearer valid-token')
      .send({ winner: 'NRG' })
    expect(res.status).toBe(404)
  })

  /**
   * Test    : PATCH /api/matches/:id — mise à jour partielle réussie
   * Objectif: Vérifier que la mise à jour partielle fonctionne et retourne les données mises à jour
   * Retourne: HTTP 200 — message + données match
   */
  it('retourne 200 avec la mise à jour partielle', async () => {
    const patchedMatch = { ...mockMatch1, winner: 'NRG' }
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(mockMatch1)
    vi.mocked(prisma.match.update).mockResolvedValueOnce(patchedMatch)
    const res = await request(app)
      .patch('/api/matches/1')
      .set('Authorization', 'Bearer valid-token')
      .send({ winner: 'NRG' })
    expect(res.status).toBe(200)
    expect(res.body.match_id).toBe(1)
  })

  /**
   * Test    : PATCH /api/matches/:id — erreur FK (P2003 event_id inexistant)
   * Objectif: Vérifier que l'erreur Prisma P2003 sur event_id est convertie en 400
   * Retourne: HTTP 400
   */
  it("retourne 400 si l'event_id ne correspond à aucun événement (P2003)", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(mockMatch1)
    vi.mocked(prisma.match.update).mockRejectedValueOnce({ code: 'P2003', message: 'FK violation' })
    const res = await request(app)
      .patch('/api/matches/1')
      .set('Authorization', 'Bearer valid-token')
      .send({ event_id: 9999 })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  /**
   * Test    : PATCH /api/matches/:id — patch avec tous les champs optionnels
   * Objectif: Vérifier les branches truthy de tous les champs optionnels du PATCH match
   * Retourne: HTTP 200
   */
  it('retourne 200 avec tous les champs optionnels fournis', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(mockMatch1)
    vi.mocked(prisma.match.update).mockResolvedValueOnce(mockMatch1)
    const res = await request(app)
      .patch('/api/matches/1')
      .set('Authorization', 'Bearer valid-token')
      .send({
        team1: 'SEN',
        team2: 'NRG',
        event_id: 42,
        date_matches: '2024-01-20',
        time_matches: '18:00',
        score1: 2,
        score2: 1,
        score: '2-1',
        winner: 'NRG',
        status: 'Completed',
        week: 'Week 2',
        stage: 'Playoffs',
        match_title: 'SEN vs NRG G2',
        event: 'VCT Americas',
        date_overview: '2024-01-20T22:00:00.000Z',
        format: 'Bo5',
        teams: 'SEN,NRG',
        maps_played: 5,
        patch: '8.02',
        pick_ban_info: 'Ascent,Bind,Lotus',
      })
    expect(res.status).toBe(200)
    expect(res.body.match_id).toBe(1)
  })
})

// ─── DELETE /api/matches/:id ────────────────────────────────────────────────

describe('DELETE /api/matches/:id', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Test    : DELETE /api/matches/:id — identifiant non numérique
   * Objectif: Vérifier que la validation de l'id retourne 400 si la valeur n'est pas un entier
   * Retourne: HTTP 400
   */
  it("retourne 400 si l'id n'est pas un entier", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const res = await request(app)
      .delete('/api/matches/abc')
      .set('Authorization', 'Bearer valid-token')
    expect(res.status).toBe(400)
  })

  /**
   * Test    : DELETE /api/matches/:id — match introuvable
   * Objectif: Vérifier qu'un identifiant inconnu déclenche une erreur 404
   * Retourne: HTTP 404
   */
  it("retourne 404 si le match n'existe pas", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(null)
    const res = await request(app)
      .delete('/api/matches/9999')
      .set('Authorization', 'Bearer valid-token')
    expect(res.status).toBe(404)
  })

  /**
   * Test    : DELETE /api/matches/:id — suppression réussie
   * Objectif: Vérifier que le match est supprimé et que la réponse confirme la suppression
   * Retourne: HTTP 200 — { message: 'Match 1 supprimé avec succès' }
   */
  it('retourne 200 avec le message de confirmation de suppression', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    vi.mocked(prisma.match.findUnique).mockResolvedValueOnce(mockMatch1)
    vi.mocked(prisma.match.delete).mockResolvedValueOnce(mockMatch1)
    const res = await request(app)
      .delete('/api/matches/1')
      .set('Authorization', 'Bearer valid-token')
    expect(res.status).toBe(200)
    expect(res.body.message).toContain('1')
  })
})
