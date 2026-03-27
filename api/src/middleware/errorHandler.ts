// src/middleware/errorHandler.ts

// Importations
import type { Request, Response, NextFunction } from 'express'

// Classe d'erreur personnalisée pour les erreurs
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message)
    this.name = 'AppError'
  }
}

// Middleware de gestion des erreurs
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message })
    return
  }
  console.log(err)
  res.status(500).json({ error: 'Une erreur interne est survenue, veuillez réessayer plus tard' })
}
