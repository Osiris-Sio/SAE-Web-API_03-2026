import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { createHash, randomUUID } from 'crypto'
import { prisma } from '../client.js'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

/**
 * POST /api/auth/register
 * Enregistre un nouvel utilisateur avec un username, email et password.
 * Retourne un token d'authentification à utiliser pour les requêtes authentifiées.
 * Body params :
 *   username: string (obligatoire)
 *   email: string (obligatoire)
 *   password: string (obligatoire)
 */
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, email, password, is_admin } = req.body
    if (!username || !email || !password) {
      throw new AppError(400, 'Les champs username, email et password sont obligatoires')
    }

    const isAdmin = typeof is_admin === 'boolean' ? is_admin : false

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    })
    if (existing) {
      throw new AppError(409, "Ce nom d'utilisateur ou cette adresse email est déjà utilisé(e)")
    }

    const token = randomUUID()
    await prisma.user.create({
      data: { username, email, password_hash: hashPassword(password), token, is_admin: isAdmin },
    })

    res
      .status(201)
      .json({
        message: 'Compte créé avec succès, bienvenue !',
        token,
        username,
        email,
        is_admin: isAdmin,
      })
  } catch (err) {
    next(err)
  }
})

/**
 * POST /api/auth/login
 * Authentifie un utilisateur avec son email et son password.
 * Retourne un token d'authentification à utiliser pour les requêtes authentifiées.
 * Body params :
 *   email: string (obligatoire)
 *   password: string (obligatoire)
 */
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      throw new AppError(400, 'Les champs email et password sont obligatoires')
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || user.password_hash !== hashPassword(password)) {
      throw new AppError(401, 'Email ou mot de passe incorrect')
    }

    let token = user.token
    if (!token) {
      token = randomUUID()
      await prisma.user.update({
        where: { user_id: user.user_id },
        data: { token },
      })
    }

    res
      .status(200)
      .json({
        message: 'Connexion réussie',
        token,
        username: user.username,
        email: user.email,
        is_admin: user.is_admin,
      })
  } catch (err) {
    next(err)
  }
})

export default router
