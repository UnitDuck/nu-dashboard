# App Router

- `layout.tsx` sets the document language and dashboard metadata.
- `page.tsx` renders `/` from SQLite at request time. It shows upcoming deadlines, confirmed overdue work, course navigation, and up to six distinct recorded grade updates.
- `dashboard.tsx` provides shared display components, due date formatting, and header links that carry the selected time zone across the dashboard, courses, and settings. `globals.css` styles all three views. `not-found.tsx` provides a way back from an unknown route or course.
- [Course detail](courses/%5BcourseId%5D/README.md) renders assignments and the gradebook. [Settings](settings/README.md) shows private Telegram setup and sends test messages.

Use the [local database setup](../README.md#local-database) to run the seeded preview. Check that upcoming deadlines are in order and that the overdue list only contains confirmed unsubmitted items with past deadlines. Compare Astana and UTC using the time zone control. With an empty migrated database, the home page shows a course empty state.

Open **Settings** with UTC selected and use the dashboard brand link to return. Both links should keep `tz=UTC`.
