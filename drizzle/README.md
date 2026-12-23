# Database migrations

SQLite migrations and schema snapshots live here. `0000_initial.sql` creates the seven dashboard tables, their keys, and constraints. Fresh databases accept only the `message` delivery channel, used for Telegram. Databases with the baseline already applied keep their existing schema and rows. The baseline retains its journal tag and timestamp so the migrator recognizes it as applied. The schema and output paths are declared in the root `drizzle.config.ts`.

`meta/_journal.json` lists migration tags in application order. `meta/0000_snapshot.json` records the schema after the baseline migration. Keep the journal and snapshots with their SQL migrations. Drizzle Kit reads names in `meta/` without a leading underscore as JSON snapshots, so the tracked metadata guide lives here.

Keep new migrations and their metadata in the existing format. The installed Drizzle Kit 0.18.1 predates the `generate` command and the v6 SQLite snapshots. Test migration changes against a fresh throwaway `DATABASE_PATH` and a copy of a database on the previous migration. Rerun `npm run db:migrate` to check that the migrations are already recorded. Update this guide when files in this folder change and add a guide in any new source leaf folder.
