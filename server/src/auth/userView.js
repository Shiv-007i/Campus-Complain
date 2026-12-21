/** Prisma include that loads what every request needs to know about the signed-in user. */
export const VIEWER_INCLUDE = { categories: { select: { id: true } } }

/**
 * A user row as the rest of the server (and the domain rules) sees it:
 * no password hash, no token version, and category ids as a plain array.
 */
export function toViewer(user) {
  return {
    id: user.id,
    role: user.role,
    identifier: user.identifier,
    name: user.name,
    email: user.email,
    section: user.section,
    hostelRoom: user.hostelRoom,
    trade: user.trade,
    categoryIds: user.categories.map((c) => c.id),
  }
}
