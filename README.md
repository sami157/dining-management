# Dining Management Frontend

The frontend for a web-based dining management system. Members register for meals and review their dining finances; administrators manage schedules, members, deposits, expenses, and monthly accounts.

The application uses Next.js App Router with JavaScript and exports static files for Vercel and Surge. It continues to use the companion Express/MongoDB backend without backend changes.

## Features

### Members

- Firebase email/password authentication
- Meal registration, cancellation, quantity updates, and comments
- Meal schedule, upcoming meals, and default meal preferences
- Profile management and next-day meal summary email preferences
- Meal totals, deposits, balances, and finalized financial information
- Personal registration and deregistration activity history

### Administrators

- Weekly meal schedule generation and editing
- Meal availability, menus, weights, holidays, and deadlines
- Member search and management
- Role, fixed deposit, and mosque fee management
- Late meal registration and cancellation on behalf of members
- Deposit and expense management
- Meal-rate calculations and monthly financial finalization
- Historical finalized-month data and user activity review

## Technology

- Next.js App Router and React 19 (JavaScript/JSX)
- shadcn/ui components and Tailwind CSS v4
- TanStack React Query
- Firebase Authentication
- Axios
- React Hook Form and Recharts
- Motion and Lottie animations

## Project structure

~~~text
src/
├── app/             Next.js routes and root layout
├── auth/            Firebase authentication provider
├── components/      Shared shell, domain components, and shadcn/ui
├── hooks/           Authentication, role, and API hooks
├── layouts/         Member and administrator dashboard shells
├── screens/         Screen content rendered by App Router pages
├── utils/           Roles, meal types, registration, and user helpers
└── lib/             Shared UI utilities
~~~

## Routes

| Area | Routes |
| --- | --- |
| Public | /, /login, /register |
| Member | /user-dashboard, /user-dashboard/meal-sheet, /user-dashboard/comments, /user-dashboard/financial-information, /user-dashboard/profile, /user-dashboard/activity-log, /user-profile |
| Administrator | /admin-dashboard, /admin-dashboard/meal-schedule, /admin-dashboard/fund-management, /admin-dashboard/member-management, /admin-dashboard/history, /admin-dashboard/activity-log |

The profile screen is available at both /user-dashboard/profile and /user-profile. Member and administrator route guards use the existing Firebase client authentication and backend role data.

## Prerequisites

- Node.js 20.9 or newer
- npm
- A running dining-management backend
- A Firebase project with Email/Password authentication enabled

## Getting started

From this directory:

~~~bash
npm install
npm run dev
~~~

Next.js starts the development server and prints its local URL.

## Environment variables

Create a .env.local file with the Firebase web-app configuration:

~~~env
NEXT_PUBLIC_FIREBASE_API_KEY=your-firebase-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-firebase-auth-domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-firebase-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-firebase-storage-bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-firebase-messaging-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-firebase-app-id
~~~

Firebase settings are read in firebase/firebase.init.js and included in the browser bundle at build time. These are Firebase web-app settings; do not place service-account credentials or other secrets in NEXT_PUBLIC variables. Do not commit .env.local.

API requests continue to use the base URL configured in src/hooks/useAxiosSecure.js. VITE_API_URL is not read by the frontend.

## Available scripts

~~~bash
npm run dev       # Start Next.js development mode
npm run build     # Create the static export in out/
npm run preview   # Serve out/ locally on http://localhost:4173
npm run lint      # Run ESLint
~~~

The preview server requires a completed build. Next.js static export does not use next start.

## Deployment

### Vercel

Connect the frontend repository to Vercel, use the Next.js framework preset, and run npm run build. Vercel detects the build output; if an output directory override is needed, use out. Configure the NEXT_PUBLIC_FIREBASE_* values in the project build environment before deploying. No Vite SPA rewrite is required.

### Surge

Build the static export, then publish the out directory with the Surge CLI. The public/CNAME file is copied into out and retains dining-management.surge.sh. The Vercel URL remains separate.

No deployment or DNS changes are performed by this repository build.

## Authentication and API requests

AuthProvider listens for Firebase auth state changes and exposes the current user through the application context. useAxiosSecure attaches the current Firebase ID token as a Bearer token to authenticated API requests.

The backend expects requests in this form:

~~~http
Authorization: Bearer <firebase_id_token>
Content-Type: application/json
~~~

For backend endpoints and request formats, see backend-reference.md. For the Next.js route and export behavior, see docs/nextjs-reference.md.

## Related project

The companion Express API provides Firebase token verification, MongoDB persistence, role-based authorization, and financial calculations.
