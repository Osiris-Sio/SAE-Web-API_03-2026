// api/prisma/seed.ts
// Peuplage initial de la base de données via Prisma
// Exécution : npx prisma db seed

import { createHash, randomUUID } from 'crypto'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex')
}

async function main() {
  // ─── Compte administrateur ──────────────────────────────────────────────────
  const admin = await prisma.user.upsert({
    where: { email: 'admin@localhost' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@localhost',
      password_hash: hashPassword('GesUi1@dmInù'),
      token: randomUUID(),
      is_admin: true,
    },
  })
  console.log(`Utilisateur admin créé (id=${admin.user_id})`)

  // ─── Compte de test (non-admin) ─────────────────────────────────────────────
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      username: 'Test',
      email: 'test@example.com',
      password_hash: hashPassword('password123'),
      token: randomUUID(),
      is_admin: false,
    },
  })
  console.log(`Utilisateur test créé (id=${testUser.user_id})`)

  console.log('Seed terminé avec succès.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
