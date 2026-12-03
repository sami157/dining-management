# 02: Firebase account access

**What to build:** Visitors can create an account, sign in, reset a password, and sign out through the migrated frontend using the existing Firebase and backend account flows.

**Blocked by:** 01: Static Next shell and shadcn theme.

**Status:** ready-for-agent

- [ ] Registration creates the Firebase account and corresponding application profile through the existing backend flow.
- [ ] Sign-in, password reset, sign-out, loading states, and post-auth navigation preserve current behavior.
- [ ] Authenticated API calls continue to send the Firebase ID token as a Bearer token to the existing hardcoded API base URL.
- [ ] Firebase browser configuration is read from the agreed `NEXT_PUBLIC_FIREBASE_*` build variables without committing their values.
