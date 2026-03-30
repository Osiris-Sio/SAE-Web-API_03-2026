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
    const id = parseInt(req.params.id as string, 10)
    if (isNaN(id)) {
      throw new AppError(400, "L'identifiant de l'événement doit être un entier valide")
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
 * POST /api/events
 * Crée un nouvel événement (event_id auto-incrémenté).
 * Body requis : title
 * Body optionnel : url, subtitle, dates, prize_pool, location
 */
router.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, url, subtitle, dates, prize_pool, location } = req.body

    if (!title || String(title).trim() === '') {
      throw new AppError(400, 'Le champ title est obligatoire')
    }

    const newEvent = await prisma.eventInfo.create({
      data: {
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

/**
 * PUT /api/events/:id
 * Remplace totalement les données d'un événement.
 * Body requis : title
 * Body optionnel : url, subtitle, dates, prize_pool, location (absents → null)
 */
router.put('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id as string, 10)
    if (isNaN(id)) {
      throw new AppError(400, "L'identifiant de l'événement doit être un entier valide")
    }
    const existing = await prisma.eventInfo.findUnique({ where: { event_id: id } })
    if (!existing) {
      throw new AppError(404, 'Aucun événement trouvé avec cet identifiant')
    }

    const { title, url, subtitle, dates, prize_pool, location } = req.body
    if (!title || String(title).trim() === '') {
      throw new AppError(400, 'Le champ title est obligatoire')
    }

    const updated = await prisma.eventInfo.update({
      where: { event_id: id },
      data: {
        title: String(title),
        url: url !== undefined ? String(url) : null,
        subtitle: subtitle !== undefined ? String(subtitle) : null,
        dates: dates !== undefined ? String(dates) : null,
        prize_pool: prize_pool !== undefined ? String(prize_pool) : null,
        location: location !== undefined ? String(location) : null,
      },
    })
    res.status(200).json({ message: 'Événement mis à jour avec succès', ...updated })
  } catch (err) {
    next(err)
  }
})

/**
 * PATCH /api/events/:id
 * Met à jour partiellement les données d'un événement.
 * Body optionnel : title, url, subtitle, dates, prize_pool, location
 */
router.patch('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id as string, 10)
    if (isNaN(id)) {
      throw new AppError(400, "L'identifiant de l'événement doit être un entier valide")
    }
    const existing = await prisma.eventInfo.findUnique({ where: { event_id: id } })
    if (!existing) {
      throw new AppError(404, 'Aucun événement trouvé avec cet identifiant')
    }

    const { title, url, subtitle, dates, prize_pool, location } = req.body
    const data: Record<string, unknown> = {}
    if (title !== undefined) data.title = String(title)
    if (url !== undefined) data.url = String(url)
    if (subtitle !== undefined) data.subtitle = String(subtitle)
    if (dates !== undefined) data.dates = String(dates)
    if (prize_pool !== undefined) data.prize_pool = String(prize_pool)
    if (location !== undefined) data.location = String(location)

    const updated = await prisma.eventInfo.update({ where: { event_id: id }, data })
    res.status(200).json({ message: 'Événement mis à jour partiellement', ...updated })
  } catch (err) {
    next(err)
  }
})

/**
 * DELETE /api/events/:id
 * Supprime un événement (et ses matchs associés en cascade).
 */
router.delete('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id as string, 10)
    if (isNaN(id)) {
      throw new AppError(400, "L'identifiant de l'événement doit être un entier valide")
    }
    const existing = await prisma.eventInfo.findUnique({ where: { event_id: id } })
    if (!existing) {
      throw new AppError(404, 'Aucun événement trouvé avec cet identifiant')
    }

    await prisma.eventInfo.delete({ where: { event_id: id } })
    res.status(200).json({ message: `Événement ${id} supprimé avec succès` })
  } catch (err) {
    next(err)
  }
})

export default router
