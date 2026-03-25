// ./src/client.ts

// Importation
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg';

// Initialisation du client Prisma avec l'adaptateur PostgreSQL
const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL
});
export const prisma = new PrismaClient({ adapter })