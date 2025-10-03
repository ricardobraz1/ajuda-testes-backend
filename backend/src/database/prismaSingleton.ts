import { PrismaClient } from '@prisma/client'

// This pattern prevents creating multiple instances of Prisma Client
// during development with hot-reloading.

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    // Optional: logs all queries to the console, which is great for debugging
    log: ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma