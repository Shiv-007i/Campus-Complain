import { PrismaClient } from '@prisma/client'

/** One database client for the whole server (each PrismaClient keeps its own connection pool). */
export const prisma = new PrismaClient()

const WRITE_CONFLICT = 'P2034'
const MAX_ATTEMPTS = 10

/**
 * Runs `work` in a transaction. MongoDB does not queue two transactions that change the
 * same document: the later one fails, so it is run again from the start on fresh data.
 */
export async function inTransaction(work, options) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await prisma.$transaction(work, options)
    } catch (err) {
      if (err.code !== WRITE_CONFLICT || attempt === MAX_ATTEMPTS) throw err
      await new Promise((resolve) => setTimeout(resolve, Math.random() * 50 * attempt))
    }
  }
}

/** Filter for "has no value": MongoDB keeps an explicit null and a missing field apart. */
export const isEmpty = (field) => ({
  OR: [{ [field]: null }, { [field]: { isSet: false } }],
})
