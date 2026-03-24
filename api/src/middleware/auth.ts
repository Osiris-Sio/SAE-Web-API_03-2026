import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../client.js'
import { AppError } from './errorHandler.js'

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    next(new AppError(401, 'Missing or invalid Authorization header'))
    return
  }
  const token = header.slice(7)
  const user = await prisma.user.findUnique({ where: { token } })
  if (!user) {
    next(new AppError(401, 'Invalid token'))
    return
  }
  next()
}
