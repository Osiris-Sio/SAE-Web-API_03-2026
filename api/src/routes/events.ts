// api/src/routes/events.ts

import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../client.js'
import { requireAuth } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()

/**
 * GET /api/events
 * Retourne la liste de tous les événements, triés par event_id décroissant.
 */
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const events = await prisma.eventInfo.findMany({
      orderBy: { event_id: 'desc' },
    })

    res.json(events)
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/events/:id
 * Retourne un événement par son event_id avec ses matchs associés.
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (isNaN(id)) {
      throw new AppError(400, 'L\'identifiant de l\'événement doit être un entier valide')
    }

    const eventItem = await prisma.eventInfo.findUnique({
      where: { event_id: id },
      include: { matches: true },
    })

    if (!eventItem) {
      throw new AppError(404, 'Aucun événement trouvé avec cet identifiant')
    }

    res.json(eventItem)
  } catch (err) {
    next(err)
  }
})

/**
 * POST /api/events  🔒 (token requis)
 * Crée un nouvel événement.
 * Body requis : event_id (Int), title (String)
 * Body optionnel : url, subtitle, dates, prize_pool, location
 */
router.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { event_id, title, url, subtitle, dates, prize_pool, location } = req.body

    if (event_id === undefined || event_id === null) {
      throw new AppError(400, 'Le champ event_id est obligatoire')
    }
    if (!title || String(title).trim() === '') {
      throw new AppError(400, 'Le champ title est obligatoire')
    }

    const newEvent = await prisma.eventInfo.create({
      data: {
        event_id: Number(event_id),
        title: String(title),
        url: url ? String(url) : undefined,
        subtitle: subtitle ? String(subtitle) : undefined,
        dates: dates ? String(dates) : undefined,
        prize_pool: prize_pool ? String(prize_pool) : undefined,
        location: location ? String(location) : undefined,
      },
    })

    res.status(201).json({ message: 'Événement créé avec succès', ...newEvent })
  } catch (err) {
    next(err)
  }
})

export default router
