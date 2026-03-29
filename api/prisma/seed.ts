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
      password_hash: '00c3c687fd5ca9de18468493218306c09ab815811406cf4734392ea47f77f1aa',
      token: randomUUID(),
      is_admin: true,
    },
  })
  console.log(`Utilisateur admin créé (id=${admin.user_id})`)

  // ─── Compte de test (non-admin) ─────────────────────────────────────────────
  const testUser = await prisma.user.upsert({
    where: { email: 'user@valOracle.com' },
    update: {},
    create: {
      username: 'Test',
      email: 'user@valOracle.com',
      password_hash: '618e5950370876d75dbf6993e3aff9765975df84cda7c0e1efc2dedbce88ef31',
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
