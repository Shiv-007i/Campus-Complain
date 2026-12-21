import { registerHooks } from 'node:module'

/*
 * The business rules live once, in client/src/domain (D-022), and import each
 * other with the client's '@/' alias. This hook teaches Node the same alias, so
 * the server runs exactly the same rules as the website.
 */
const CLIENT_SRC = new URL('../../client/src/', import.meta.url)

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      return nextResolve(new URL(specifier.slice(2), CLIENT_SRC).href, context)
    }
    return nextResolve(specifier, context)
  },
})
