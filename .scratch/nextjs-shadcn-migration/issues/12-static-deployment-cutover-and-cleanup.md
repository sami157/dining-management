# 12: Static deployment cutover and cleanup

**What to build:** The completed Next.js frontend becomes the only frontend and can be built as a static site for both Vercel and Surge.

**Blocked by:**

- 01: Static Next shell and shadcn theme.
- 02: Firebase account access.
- 03: Member meal overview and registration.
- 04: Member profile and email preferences.
- 05: Member comments and activity history.
- 06: Member financial information.
- 07: Admin shell and meal scheduling.
- 08: Admin member management.
- 09: Admin fund management.
- 10: Admin history.
- 11: Admin activity log.

**Status:** ready-for-agent

- [ ] Default development, build, and lint commands target the completed Next.js app; obsolete Vite and React Router configuration and daisyUI usage are removed.
- [ ] The static build emits the full app to `out/`, and the same export supports direct navigation and refresh for every active route on both hosts.
- [ ] Vercel serves the static Next output without the old Vite `index.html` rewrite, and Surge retains its existing `dining-management.surge.sh` CNAME.
- [ ] No backend API contract or auth behavior changes are needed for the cutover.
- [ ] README and Next.js migration guidance document local Firebase `NEXT_PUBLIC_*` variables, the hardcoded API URL, build commands, and both static deployment flows.
- [ ] Lint, production build, and a manual smoke pass for public, member, admin, theme, responsive, auth-guard, and deep-link behavior succeed.
