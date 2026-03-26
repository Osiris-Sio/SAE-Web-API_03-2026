// api/src/app.ts

// Importation des modules nécessaires
import express from 'express'
import type { Request, Response } from 'express'
import swaggerUi from 'swagger-ui-express'
import { prisma } from './client.js'
import { errorHandler } from './middleware/errorHandler.js'
import { swaggerSpec } from './swagger/index.js'
import authRouter from './routes/auth.js'
import agentsRouter from './routes/agents.js'
import mapsRouter from './routes/maps.js'
import playersRouter from './routes/players.js'
import matchesRouter from './routes/matches.js'
import eventsRouter from './routes/events.js'
import predictionsRouter from './routes/predictions/index.js'

// Création de l'application Express
export const app = express()

// Middleware pour parser le JSON dans les requêtes
app.use(express.json())

// Sérialisation des BigInt en nombre (nécessaire pour det_match_plyr_id)
app.set('json replacer', (_key: string, value: unknown) =>
  typeof value === 'bigint' ? Number(value) : value,
)

app.use('/api/auth', authRouter)
app.use('/api/agents', agentsRouter)
app.use('/api/maps', mapsRouter)
app.use('/api/players', playersRouter)
app.use('/api/matches', matchesRouter)
app.use('/api/events', eventsRouter)
app.use('/api/predictions', predictionsRouter)

// Documentation Swagger — accessible sur GET /api/docs
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// Route de santé pour vérifier la connectivité à la base de données
app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.status(200).json({ status: 'ok', api: 'up', database: 'up' })
  } catch {
    res.status(503).json({ status: 'error', api: 'up', database: 'down' })
  }
})

app.use(errorHandler)
