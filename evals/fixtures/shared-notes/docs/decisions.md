# Decisions

1. **Notes and links are kept in memory.** The map of links can be passed in, so that a test can look at what is stored.
2. **Time comes from a function passed to `Notes`.** Every boundary can be tested.
3. **The caller is already authenticated.** `userId` comes from the session, never from user input.
4. **An expired link can be extended by the owner and then works again.** Only revoking is final.
5. **Tokens are hashed with plain SHA-256.** They are random and long, so a slow password hash would add nothing.
6. **No runtime dependencies.** Node.js runs the TypeScript files directly; `typescript` only checks the types.
