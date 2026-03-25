import { Router } from 'express'
import type { Request, Response, NextFunction } from 'express'
import { createHash, randomUUID } from 'crypto'
import { prisma } from '../client.js'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, email, password } = req.body
    if (!username || !email || !password) {
      throw new AppError(400, 'username, email and password are required')
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    })
    if (existing) {
      throw new AppError(409, 'Username or email already in use')
    }

    const token = randomUUID()
    await prisma.user.create({
      data: { username, email, password_hash: hashPassword(password), token },
    })

    res.status(201).json({ token, username, email })
  } catch (err) {
    next(err)
  }
})

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      throw new AppError(400, 'email and password are required')
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || user.password_hash !== hashPassword(password)) {
      throw new AppError(401, 'Invalid credentials')
    }

    res.status(200).json({ token: user.token, username: user.username, email: user.email })
  } catch (err) {
    next(err)
  }
})

export default router
