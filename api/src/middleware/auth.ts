// src/middleware/auth.ts

// Importations
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../client.js'
import { AppError } from './errorHandler.js'

// Middleware d'authentification
export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    next(
      new AppError(
        401,
        "Token d'authentification manquant ou mal formaté, veuillez vous reconnecter",
      ),
    )
    return
  }
  const token = header.slice(7)
  const user = await prisma.user.findUnique({ where: { token } })
  if (!user) {
    next(new AppError(401, 'Token invalide ou expiré, veuillez vous reconnecter'))
    return
  }
  next()
}
