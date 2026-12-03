# ADR-0001: Use Next.js App Router with static export for both hosts

- Status: Accepted
- Date: 2026-11-28

## Context

The frontend is currently a React/Vite single-page application using React Router, Firebase browser authentication, TanStack Query, and an Axios client that attaches Firebase bearer tokens. It is deployed to Vercel and Surge. The user wants the whole active frontend migrated to Next.js and refactored with shadcn/ui, while retaining both hosts and keeping Firebase/API behavior client-side.

The Vercel project currently rewrites every request to `/index.html`, as expected for the Vite SPA. The Surge `CNAME` names `dining-management.surge.sh`. Those hosts will keep separate URLs.

## Decision

Use the Next.js App Router with JavaScript and configure the application to produce a static export. Use the same exported site for Vercel and Surge. Preserve client-side Firebase auth and the existing backend API flow; do not add a Next.js server dependency or change backend auth.

The UI migration will use shadcn/ui components and semantic CSS variables while retaining the current route structure, responsive behavior, Bumblebee default light palette, dark palette, and typography. Only currently routed screens are in scope.

Firebase web-app settings will use `NEXT_PUBLIC_FIREBASE_*` variables at build time. The existing API base URL remains hardcoded. The Surge CNAME remains `dining-management.surge.sh`; the Vercel deployment keeps its assigned URL.

## Consequences

### Positive

- One frontend codebase and one static build can be served by both selected hosts.
- Existing browser-based Firebase auth and direct bearer-token API calls can remain in place.
- App Router layouts can represent the shared public, member, and admin shells while retaining the current paths.

### Tradeoffs and constraints

- The app must remain compatible with static export. Next.js features requiring a live server or request-time dynamic behavior cannot be introduced without revisiting the dual-host decision.
- Browser Firebase state and data loading remain client-side; protected pages continue to depend on client guards and backend authorization.
- Firebase `NEXT_PUBLIC_*` values are embedded into client bundles at build time and must contain only public Firebase web-app configuration, never server secrets.
- The existing Vercel SPA rewrite must be removed or replaced because the exported Next app emits route-specific static files rather than relying on a single Vite `index.html` fallback.
- Deep links and refreshes for every active route must be checked on both hosts against the generated static route structure.

## Alternatives considered

- **Run a Next.js server on Vercel and keep a separate Vite/SPA build on Surge.** Rejected because it would maintain two frontend implementations and diverge from the request to migrate the whole frontend.
- **Use a Next.js server runtime on Vercel only.** Rejected because the user wants the migrated frontend deployed to Surge as well.
- **Keep Vite and add shadcn/ui without migrating.** Rejected because the user explicitly selected a full Next.js migration and a shadcn refactor.

## References

- [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)
- [shadcn/ui installation for Next.js](https://ui.shadcn.com/docs/installation/next)
- [Current router](../../src/router/routes.jsx)
- [Current frontend overview](../../README.md)
