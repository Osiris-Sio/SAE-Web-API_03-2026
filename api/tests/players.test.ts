// api/tests/players.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    playerStat: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
    },
  },
}))

import { app } from '../src/app.js'
import { prisma } from '../src/client.js'

const mockPlayer1 = {
  player_id: 1, player: 'TenZ', player_name: 'Tyson Ngo', team: 'SEN',
  agents: 'Jett,Reyna', agents_count: 2, rounds: 300, rating: '1.25',
  acs: '280.5', kd_ratio: '1.40', kast: '75%', adr: '165.2',
  kpr: '0.850', apr: '0.300', fkpr: '0.150', fdpr: '0.100',
  hs_percent: '30%', cl_percent: '20%', clutches: '5/10',
  k_max: 30, kills: 255, deaths: 182, assists: 90,
  first_kills: 45, first_deaths: 30,
}

const mockPlayer2 = {
  player_id: 2, player: 'nAts', player_name: 'Ayaz Akhmetshin', team: 'PRX',
  agents: 'Cypher,Killjoy', agents_count: 2, rounds: 280, rating: '1.15',
  acs: '220.0', kd_ratio: '1.20', kast: '78%', adr: '145.0',
  kpr: '0.700', apr: '0.350', fkpr: '0.100', fdpr: '0.090',
  hs_percent: '22%', cl_percent: '35%', clutches: '8/12',
  k_max: 25, kills: 196, deaths: 163, assists: 98,
  first_kills: 28, first_deaths: 25,
}

// ─── GET /api/players ─────────────────────────────────────────────────────────

describe('GET /api/players', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('retourne 200 avec tous les joueurs sans filtre', async () => {
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce([mockPlayer1, mockPlayer2])
    const res = await request(app).get('/api/players')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
  })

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
      })
    )
  })

  it('filtre par agent avec ?agent=Jett', async () => {
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce([mockPlayer1])
    const res = await request(app).get('/api/players?agent=Jett')
    expect(res.status).toBe(200)
    expect(prisma.playerStat.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          agents: { contains: 'Jett', mode: 'insensitive' },
        }),
      })
    )
  })

  it('trie par acs avec ?sort=acs', async () => {
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce([mockPlayer1, mockPlayer2])
    await request(app).get('/api/players?sort=acs')
    expect(prisma.playerStat.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: { acs: { sort: 'desc', nulls: 'last' } },
      })
    )
  })

  it('retourne 200 avec un tableau vide si aucun joueur trouvé', async () => {
    vi.mocked(prisma.playerStat.findMany).mockResolvedValueOnce([])
    const res = await request(app).get('/api/players?team=UNKNOWN')
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  it('retourne 500 si la base de données est inaccessible', async () => {
    vi.mocked(prisma.playerStat.findMany).mockRejectedValueOnce(new Error('DB error'))
    const res = await request(app).get('/api/players')
    expect(res.status).toBe(500)
  })
})

// ─── GET /api/players/:id ─────────────────────────────────────────────────────

describe('GET /api/players/:id', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('retourne 200 avec les stats du joueur si trouvé', async () => {
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(mockPlayer1)
    const res = await request(app).get('/api/players/1')
    expect(res.status).toBe(200)
    expect(res.body.player_id).toBe(1)
    expect(res.body.player).toBe('TenZ')
  })

  it('retourne 404 si le joueur n\'existe pas', async () => {
    vi.mocked(prisma.playerStat.findUnique).mockResolvedValueOnce(null)
    const res = await request(app).get('/api/players/9999')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Aucun joueur trouvé avec l\'identifiant 9999' })
  })

  it('retourne 400 si l\'id n\'est pas un nombre', async () => {
    const res = await request(app).get('/api/players/abc')
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: 'L\'identifiant du joueur doit être un entier valide' })
  })
})
