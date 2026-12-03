# Next.js and shadcn frontend migration

Status: Ready for implementation; implementation has not started.
Date: 2026-11-28
Repository: `dining-management/`

## Goal

Replace the current Vite and React Router frontend with a JavaScript Next.js App Router frontend. Refresh the active interface using shadcn/ui while preserving the current dining app structure, behavior, and Bumblebee/dark color palettes. Produce one static export that can be deployed to both Vercel and Surge.

## Confirmed decisions

- Use the Next.js App Router and keep JavaScript/JSX; do not convert the app to TypeScript.
- Replace Vite and React Router in one coordinated migration. Next.js becomes the only frontend.
- Migrate active routes only. Dormant Ramadan-specific variants are not part of the new app.
- Use shadcn/ui components to replace daisyUI presentation on active screens. Keep the familiar screen structure, responsive behavior, and current light/dark identity.
- Keep Firebase browser authentication, the current client-side bearer-token API flow, React Query, and existing backend behavior. No backend changes are included.
- Build a static export for both Vercel and Surge. Keep the deployment URLs separate: Vercel's assigned URL and the existing `dining-management.surge.sh` Surge URL.
- Keep the API base URL hardcoded as it is now. Rename the Firebase browser configuration from Vite variables to `NEXT_PUBLIC_*` variables for Next.js.

## Current route scope

The current `src/router/routes.jsx` is the source of truth for this migration.

| Area | Routes | Access and behavior to preserve |
| --- | --- | --- |
| Public | `/`, `/login`, `/register` | Home varies by sign-in state; login and registration use Firebase and the existing backend registration flow. |
| Member | `/user-dashboard`, `/user-dashboard/meal-sheet`, `/user-dashboard/comments`, `/user-dashboard/financial-information`, `/user-dashboard/profile`, `/user-dashboard/activity-log`, `/user-profile` | Keep the Firebase client guard, existing member navigation, meal and finance interactions, activity history, and profile email-summary preference. |
| Admin | `/admin-dashboard`, `/admin-dashboard/meal-schedule`, `/admin-dashboard/fund-management`, `/admin-dashboard/member-management`, `/admin-dashboard/history`, `/admin-dashboard/activity-log` | Keep authentication and admin-role guards, admin navigation, schedule management, finance, member management, history, and activity review. `/admin-dashboard` currently opens the meal schedule. |
| Not found | All other paths | Keep a branded not-found screen. |

The standalone `/user-profile` route and the nested `/user-dashboard/profile` route are both live and must remain addressable.

## Architecture and implementation outline

1. Replace the Vite project entry and scripts with Next.js App Router conventions, retaining JavaScript. Configure static output and the existing Tailwind CSS v4 stack for shadcn/ui.
2. Translate the current CSS theme into shadcn semantic CSS variables. Keep Bumblebee as the default light theme and retain the dark palette and current theme toggle. Preserve the current font families and Bengali text styling.
3. Add a client provider boundary for Firebase `AuthProvider`, TanStack Query, and notifications. Keep Firebase-dependent pages and guards client-side so they can read browser auth state.
4. Port the shared navigation, footer, member/admin shells, and every active route. Preserve paths, access behavior, API calls, loading and error states, form behavior, and responsive layouts.
5. Replace active daisyUI controls and patterns with shadcn/ui components where appropriate, including buttons, inputs, selects, cards, badges, tables, menus, dialogs, and sheets. Keep specialized charting, animation, and domain-specific UI behavior where shadcn has no equivalent.
6. Preserve the API base URL in `src/hooks/useAxiosSecure.js` (or its Next equivalent). Map Firebase settings to `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, and `NEXT_PUBLIC_FIREBASE_APP_ID`. Document local `.env.local` and hosting build-time configuration; do not commit values.
7. Remove Vite/daisyUI-only configuration and dependencies after active screens are migrated. Replace the Vercel Vite SPA rewrite with configuration suitable for the exported Next route files. Retain the Surge `CNAME` value.
8. Update the README and `docs/nextjs-reference.md` to describe the completed route map, environment variables, local commands, and Vercel/Surge static deployment flow.

## Static deployment constraints

The build must not depend on Next.js request-time server features. Authentication remains in Firebase in the browser and application data continues to come from the existing Express API. Do not add Next API routes, server actions, request-dependent route handlers, middleware/proxy behavior, or server-cookie auth as part of this migration. The current route set is fixed, so each route should be emitted by the static build and tested by direct navigation and refresh on both hosts.

Next.js documents static export as emitting HTML and assets into `out/` for static hosts; it also lists request-dependent features such as cookies, rewrites, headers, proxy, and server actions as unsupported in this mode: [Static exports](https://nextjs.org/docs/app/guides/static-exports).

## Out of scope

- Backend routes, data models, authorization, or API response changes.
- TypeScript conversion.
- Porting dormant Ramadan variants into the active Next app.
- New user-facing features or business rules.
- Publishing either deployment or changing DNS/custom-domain settings.

## Acceptance criteria

- The frontend runs with Next.js and the App Router; no Vite or React Router runtime remains.
- Every route in the table above resolves, including direct loads and refreshes from exported files.
- Firebase login, registration, password reset, logout, loading/redirect behavior, and existing admin role checks work as before.
- Authenticated API requests continue to include the Firebase ID token and use the current configured backend URL.
- Existing member, admin, meal, finance, profile, activity, form, chart, and notification behavior is preserved.
- Active screens use shadcn/ui primitives and the app's semantic theme tokens instead of daisyUI components/classes. Bumblebee remains the default light palette; the dark palette and toggle continue to work.
- `npm run lint` succeeds and `npm run build` emits an `out/` static export.
- A manual smoke pass covers public routes, representative signed-in member and admin routes, access redirects, theme switching, responsive layouts, and direct route refreshes against a static file server.
- README and migration/deployment documentation match the resulting implementation. No secrets are committed.

## Implementation order

1. Scaffold Next.js, JavaScript configuration, shadcn/ui, static export, and Firebase public-variable names.
2. Port global styles, theme control, fonts, and providers.
3. Port shared shell and public pages, then Firebase client auth and guards.
4. Port member and admin layouts and active pages, preserving API and interaction behavior.
5. Complete shadcn refactor, remove obsolete Vite/daisyUI setup, and configure Vercel/Surge static output.
6. Update docs and complete lint, static build, and manual route smoke checks.
