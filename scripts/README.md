# Database and scheduled commands

- `migrate.ts` applies the checked-in Drizzle migrations. Run `npm run db:migrate` from the repository root. The command uses the shared database client and records completed migrations.
- `seed.ts` inserts invented offline examples for all seven tables, including a failed Telegram delivery with a retry time. Run `npm run db:seed` after migrating with an explicit `DATABASE_PATH` for a dedicated development database. Fresh fixtures set deadlines relative to the first run so the dashboard has upcoming and overdue examples. Reruns recognize unchanged relative-date and fixed-date fixtures, including older fixtures with an extra delivery row. The command refuses other existing data.

The future TypeScript scheduler entry point will call `src/server/sync/` every 10 minutes to determine which checks are due and process pending deliveries. It will use the same SQLite file as the web app.

Verify the database commands with a throwaway SQLite path. Run both commands twice and inspect the fixture to confirm that a published score, blank grade, and published zero are distinct. When adding the scheduler, verify that it exits cleanly when no work is due and that rerunning a completed slot is safe. Update this guide when files in this folder change.
