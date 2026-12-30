# ADR 001 — Static browser application

Accepted under D7–D10. Use React, strict TypeScript, Vite, plain CSS and local data. Simple page state and 50-row pagination suit a paste-and-check tool. No backend, persistence, runtime AI or registry calls. This keeps inputs local and precludes confirmation of issuance. Defer workers until profiling warrants one. Vitest covers domain logic. Playwright covers critical UI flows. Public hosting requires separate approval.
