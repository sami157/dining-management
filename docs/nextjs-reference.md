# Next.js frontend reference

This repository uses the Next.js App Router with JavaScript and produces a static export. The frontend continues to use Firebase in the browser and the existing dining-management API.

## Route ownership

The route tree lives in src/app. Pages under user-dashboard are wrapped by the Firebase client guard and the member dashboard shell. Pages under admin-dashboard are wrapped by the Firebase client guard, the existing administrator-role guard, and the administrator shell.

The supported paths are:

| Area | Paths |
| --- | --- |
| Public | /, /login, /register |
| Member | /user-dashboard, /user-dashboard/meal-sheet, /user-dashboard/comments, /user-dashboard/financial-information, /user-dashboard/profile, /user-dashboard/activity-log, /user-profile |
| Administrator | /admin-dashboard, /admin-dashboard/meal-schedule, /admin-dashboard/fund-management, /admin-dashboard/member-management, /admin-dashboard/history, /admin-dashboard/activity-log |

The standalone /user-profile route and nested /user-dashboard/profile route both render the same profile screen. /admin-dashboard opens the meal schedule, matching the former route configuration.

## Client providers and authentication

src/app/layout.jsx provides the shared navigation and footer. src/components/ClientProviders.jsx contains the React Query provider, Firebase AuthProvider, and notification toaster. Firebase initialization is lazy and browser-only; route guards wait for auth state before redirecting.

Authenticated API requests continue through src/hooks/useAxiosSecure.js. It obtains an ID token from the authenticated Firebase user and adds it as a Bearer token. The API base URL remains hardcoded in that hook; VITE_API_URL has no effect.

## Firebase configuration

Provide these build-time browser variables in .env.local for local development and in the hosting provider's build environment:

~~~env
NEXT_PUBLIC_FIREBASE_API_KEY=your-firebase-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-firebase-auth-domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-firebase-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-firebase-storage-bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-firebase-messaging-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-firebase-app-id
~~~

Next.js replaces NEXT_PUBLIC variables in the browser bundle at build time. They are web-app configuration, not a place for Firebase service-account data or other secrets.

## Static export

next.config.mjs sets output to export and trailingSlash to true. Running npm run build emits HTML, JavaScript, styles, and static assets in out/. The routes are emitted as directory index files so static servers can resolve direct navigation and refreshes. The public/CNAME file is copied into the export for Surge.

This frontend must remain compatible with a static host. Do not add API routes, server actions, middleware or proxy behavior, server-cookie authentication, request-time headers, or other request-dependent Next.js features.

Useful upstream references:

- Next.js static export: https://nextjs.org/docs/app/guides/static-exports
- Next.js trailingSlash export behavior: https://nextjs.org/docs/pages/api-reference/config/next-config-js/trailingSlash
- Vercel build configuration: https://vercel.com/docs/builds/configure-a-build
- Surge publishing and CNAME behavior: https://surge.sh/docs/cli/publishing

## Local commands

~~~bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
~~~

The preview script serves the exported files on localhost:4173 and returns the exported 404 page for unknown paths. It is a static file server; it does not emulate Firebase auth or the backend.

## Hosting

### Vercel

Use the Next.js framework preset and run npm run build. Vercel detects the framework build output; if a manual output directory override is needed, set it to out. Add the NEXT_PUBLIC_FIREBASE_* build variables. Vercel's assigned URL stays separate from the Surge domain.

### Surge

Publish the out directory with the Surge CLI. The exported CNAME keeps dining-management.surge.sh. No publishing or DNS operation is part of the build workflow.
