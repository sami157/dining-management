# Frontend authentication reference

This guide documents the current Next.js frontend authentication flow. Firebase handles browser identity; the Dining Management API supplies application profiles and roles.

## Authentication flow

1. Firebase is initialized lazily in the browser by firebase/firebase.init.js.
2. AuthProvider subscribes to Firebase auth state and exposes the current user, loading state, and auth actions through useAuth.
3. Client route guards wait for that initial auth check before redirecting.
4. useRole loads the application role from the backend by email.
5. useAxiosSecure requests a Firebase ID token for each authenticated API call and sends it as a Bearer token.
6. The backend verifies the Firebase token and enforces active-user, role, ownership, and input rules.

The frontend does not create a separate session cookie or manage Firebase tokens in local storage.

## Firebase configuration

Firebase client settings are read from these build-time environment variables:

~~~env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
~~~

Set them in .env.local for local development and in the hosting provider's build environment. Next.js includes NEXT_PUBLIC values in the browser bundle, so use them only for Firebase web-app configuration. Never expose Firebase Admin service-account credentials.

The Firebase initializer returns null during server rendering and creates the browser app only when called in the browser. AuthProvider calls it from useEffect.

## Auth provider

Auth state lives in src/auth/AuthProvider.jsx and src/auth/AuthContext.jsx. Client components read it through src/hooks/useAuth.js.

The provider exposes:

- user and loading
- createUser(email, password)
- signInUser(email, password)
- resetPasswordByEmail(email)
- signOutUser()
- updateUserProfile(name, image)
- errorMessage and its setter

Firebase's onAuthStateChanged listener clears the initial loading state and publishes auth changes. Keep Firebase-dependent UI inside client components. The provider is mounted by src/components/ClientProviders.jsx under the App Router root layout.

## Sign-in and registration

The login screen is src/screens/Login.jsx. It signs in through Firebase, supports Firebase password reset, and supports the existing admin-assisted recovery flow. After successful sign-in, the client navigates with Next.js routing.

Registration is in src/screens/Registration.jsx. It creates the Firebase account and then posts the app profile through the existing registration helper and Axios client. Those two operations are separate; a profile API failure after Firebase account creation can leave an account without a matching app profile. No transaction or recovery behavior was added as part of the frontend migration.

## Password recovery

The email reset calls Firebase sendPasswordResetEmail through resetPasswordByEmail.

Admin-assisted recovery continues to use the existing endpoints:

| Method | Route | Purpose |
| --- | --- | --- |
| POST | /auth/recover-password | Reset a password using a recovery code. |
| POST | /auth/admin/create-recovery-code | Allow a super admin to create a temporary recovery code. |

The login screen exposes the recovery form. Member management exposes code generation only to users permitted by the current role check.

## Role resolution and route guards

src/hooks/useRole.js queries GET /users/get-role/:email with the React Query key ['user-role', user.email]. The fallback role is member. The current frontend recognizes admin and super_admin as administrator roles.

The App Router applies these client guards:

- src/components/PrivateRoute.jsx redirects signed-out users to /login after Firebase loading completes.
- src/components/AdminRoute.jsx redirects users without an administrator role to /user-dashboard.
- src/app/user-dashboard/layout.jsx protects member routes.
- src/app/admin-dashboard/layout.jsx applies authentication and administrator-role guards.
- src/app/user-profile/page.jsx separately protects the standalone profile route.

Client guards control navigation and visibility. The backend remains responsible for authorization on API requests and mutations.

## Authenticated API client

src/hooks/useAxiosSecure.js owns the shared Axios instance. The API base URL remains hardcoded there. The VITE_API_URL environment variable is not read.

When a Firebase user exists, the Axios request interceptor calls user.getIdToken() and adds:

~~~http
Authorization: Bearer <firebase_id_token>
Content-Type: application/json
~~~

Use this hook for authenticated backend requests so all screens share the same token behavior.

## Static export boundary

The frontend is exported as static files. Authentication and route guards therefore run in the browser, and application data continues to come from the existing API. Keep this flow compatible with static hosting; do not add server-cookie auth, middleware, API routes, or server actions as part of the frontend migration.

See docs/nextjs-reference.md for the route map, environment setup, and Vercel/Surge export details.

