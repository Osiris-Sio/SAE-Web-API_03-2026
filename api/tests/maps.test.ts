// api/tests/maps.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    mapStat: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
  },
}))

import { app } from '../src/app.js'
import { prisma } from '../src/client.js'

const mockMaps = [
  { map_name: 'Ascent', times_played: 120, attack_win_percent: '51%', defense_win_percent: '49%' },
  { map_name: 'Bind', times_played: 98, attack_win_percent: '48%', defense_win_percent: '52%' },
]

// ─── GET /api/maps ────────────────────────────────────────────────────────────

describe('GET /api/maps', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('retourne 200 avec la liste de toutes les maps (tri desc par défaut)', async () => {
    vi.mocked(prisma.mapStat.findMany).mockResolvedValueOnce(mockMaps)
    const res = await request(app).get('/api/maps')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
    expect(prisma.mapStat.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { times_played: 'desc' } })
    )
  })

  it('retourne 200 trié croissant avec ?sort=asc', async () => {
    vi.mocked(prisma.mapStat.findMany).mockResolvedValueOnce([...mockMaps].reverse())
    const res = await request(app).get('/api/maps?sort=asc')
    expect(res.status).toBe(200)
    expect(prisma.mapStat.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { times_played: 'asc' } })
    )
  })

  it('retourne 200 avec un tableau vide si aucune map en base', async () => {
    vi.mocked(prisma.mapStat.findMany).mockResolvedValueOnce([])
    const res = await request(app).get('/api/maps')
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  it('retourne 500 si la base de données est inaccessible', async () => {
    vi.mocked(prisma.mapStat.findMany).mockRejectedValueOnce(new Error('DB error'))
    const res = await request(app).get('/api/maps')
    expect(res.status).toBe(500)
  })
})

// ─── GET /api/maps/:name ──────────────────────────────────────────────────────

describe('GET /api/maps/:name', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('retourne 200 avec les stats de la map si trouvée', async () => {
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(mockMaps[0])
    const res = await request(app).get('/api/maps/Ascent')
    expect(res.status).toBe(200)
    expect(res.body.map_name).toBe('Ascent')
    expect(res.body.times_played).toBe(120)
  })

  it('utilise une recherche insensible à la casse', async () => {
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(mockMaps[0])
    await request(app).get('/api/maps/ascent')
    expect(prisma.mapStat.findFirst).toHaveBeenCalledWith({
      where: { map_name: { equals: 'ascent', mode: 'insensitive' } },
    })
  })

  it('retourne 404 si la map n\'existe pas', async () => {
    vi.mocked(prisma.mapStat.findFirst).mockResolvedValueOnce(null)
    const res = await request(app).get('/api/maps/Unknown')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Aucune map nommée "Unknown" n\'a été trouvée' })
  })
})
