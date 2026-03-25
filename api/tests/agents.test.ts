// api/tests/agents.test.ts

import { vi, describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'

vi.mock('../src/client.js', () => ({
  prisma: {
    $queryRaw: vi.fn(),
    agentStat: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
  },
}))

import { app } from '../src/app.js'
import { prisma } from '../src/client.js'

const mockAgents = [
  { agent_name: 'Jett', total_utilization: '18.5', map_utilizations: null },
  { agent_name: 'Sage', total_utilization: '12.0', map_utilizations: null },
]

// ─── GET /api/agents ──────────────────────────────────────────────────────────

describe('GET /api/agents', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('retourne 200 avec la liste de tous les agents (tri desc par défaut)', async () => {
    vi.mocked(prisma.agentStat.findMany).mockResolvedValueOnce(mockAgents)
    const res = await request(app).get('/api/agents')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
    expect(prisma.agentStat.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { total_utilization: 'desc' } })
    )
  })

  it('retourne 200 trié par utilisation croissante avec ?sort=asc', async () => {
    vi.mocked(prisma.agentStat.findMany).mockResolvedValueOnce([...mockAgents].reverse())
    const res = await request(app).get('/api/agents?sort=asc')
    expect(res.status).toBe(200)
    expect(prisma.agentStat.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { total_utilization: 'asc' } })
    )
  })

  it('retourne 200 avec un tableau vide si aucun agent en base', async () => {
    vi.mocked(prisma.agentStat.findMany).mockResolvedValueOnce([])
    const res = await request(app).get('/api/agents')
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  it('retourne 500 si la base de données est inaccessible', async () => {
    vi.mocked(prisma.agentStat.findMany).mockRejectedValueOnce(new Error('DB error'))
    const res = await request(app).get('/api/agents')
    expect(res.status).toBe(500)
  })
})

// ─── GET /api/agents/:name ────────────────────────────────────────────────────

describe('GET /api/agents/:name', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('retourne 200 avec les stats de l\'agent si trouvé', async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(mockAgents[0])
    const res = await request(app).get('/api/agents/Jett')
    expect(res.status).toBe(200)
    expect(res.body.agent_name).toBe('Jett')
    expect(res.body.total_utilization).toBe('18.5')
  })

  it('utilise une recherche insensible à la casse', async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(mockAgents[0])
    await request(app).get('/api/agents/jett')
    expect(prisma.agentStat.findFirst).toHaveBeenCalledWith({
      where: { agent_name: { equals: 'jett', mode: 'insensitive' } },
    })
  })

  it('retourne 404 si l\'agent n\'existe pas', async () => {
    vi.mocked(prisma.agentStat.findFirst).mockResolvedValueOnce(null)
    const res = await request(app).get('/api/agents/Unknown')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Aucun agent nommé "Unknown" n\'a été trouvé' })
  })
})
