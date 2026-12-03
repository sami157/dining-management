# 07: Admin shell and meal scheduling

**What to build:** Authorized administrators can enter the admin area and manage meal schedules in the migrated frontend.

**Blocked by:** 02: Firebase account access.

**Status:** ready-for-agent

- [ ] `/admin-dashboard` and `/admin-dashboard/meal-schedule` open the meal schedule behind the existing authentication and admin-role guards.
- [ ] Administrators can navigate weeks and use the existing schedule generation, edit, and delete flows.
- [ ] Availability, menus, weights, holidays, and deadlines retain their current behavior.
- [ ] The admin shell and schedule controls use shadcn-based styling and remain responsive.
