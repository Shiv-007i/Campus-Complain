import { PrismaClient } from '@prisma/client'

/** One database client for the whole server (each PrismaClient keeps its own connection pool). */
export const prisma = new PrismaClient()
