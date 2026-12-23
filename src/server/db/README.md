# Database

- `path.ts` resolves `DATABASE_PATH` from the process environment, defaulting to `nu-dashboard.sqlite` in the working directory. Run app and CLI processes with the same path or working directory to share a database.
- `client.ts` provides `openDatabase()`, which opens SQLite with foreign-key enforcement and wraps the connection in Drizzle. A caller owns the returned connection and can close it with `db.$client.close()`.
- `schema.ts` defines the SQLite tables. The migration and seed commands use the same schema and client. Generated migrations belong in `drizzle/`.
- `dashboard.ts` reads transaction-consistent home and course data from SQLite and closes each connection. The home query classifies deadlines by UTC instant and uses the latest recorded posting or revision for each currently visible published grade. Course reads sort dated assignments first and filter grade items by student visibility.

Courses and assignments are keyed by their Moodle IDs. Grade items use the Moodle course and grade item IDs together. A blank score and unknown submission status use SQL `NULL`. A published zero and a confirmed unsubmitted assignment use numeric zero. Assignment dates and optional grade metadata may also be null. Drizzle maps integer UTC epoch milliseconds to JavaScript `Date` values.

Sync status has one enrollment scope and one row per course and source for assignments and grades. A failed attempt can keep its own time and error code while retaining the last successful time. Store a short error code that excludes account data and credentials.

An exam watch has a course and can reference a grade item from that course. Preserve an item referenced by a watch if it disappears from a later complete snapshot and set `visible` to false. Alert batches store structured change summaries. Each batch can have one Telegram delivery with its own status and retry timing. The stored channel identifier is `message`, which preserves compatibility with existing records.

Run `npm run typecheck` after changing the database client. Review schema changes with their [migration and metadata](../../../drizzle/README.md), then apply them to a throwaway database with `npm run db:migrate`. Update this guide when files in this folder change.
