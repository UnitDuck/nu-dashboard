# Course detail route

`page.tsx` renders `/courses/[courseId]` for a stable Moodle course ID. It reads assignments and the visible gradebook from `src/server/db/dashboard.ts` and uses the shared components in `app/dashboard.tsx`.

Assignments are sorted by deadline, with undated rows last. Course and activity links use their recorded Moodle URLs when available. The gradebook shows published and blank grades, maximum scores, course and category totals, and available categories and weights.

Use the seeded preview to verify `/courses/101` for zero, ungraded, submitted and overdue examples, and `/courses/102` for an unknown submission and an empty gradebook. Check that an unknown course ID returns 404 and that the Dashboard link preserves the selected time zone.
