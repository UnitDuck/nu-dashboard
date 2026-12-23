# nu-dashboard WIP

A private Moodle dashboard for a Nazarbayev University student. The home page shows upcoming deadlines, confirmed overdue work, enrolled courses, and recent grade updates. Each course has its own assignment list and gradebook.

## Local development

Use Node.js 24 or later. Run these commands from the repository root to start with an empty dashboard. To preview sample data, use the seed commands below and start the preview from that same PowerShell session.

```sh
npm install
npm run db:migrate
npm run dev -- --hostname 127.0.0.1
```

Open [the local dashboard](http://127.0.0.1:3000). Run `npm run typecheck` and `npm run build` to check the project. If a restricted Windows environment prevents Turbopack from creating a junction for SQLite, add `--webpack` after the `--` in the dev or build command.

The dashboard and course pages render from SQLite. Use the **Time zone** control to switch from the default of Astana (`Asia/Almaty`). The selected zone stays in dashboard, course, and settings links for the current visit and can be shared in a URL such as `/?tz=UTC`. Deadlines are ordered and checked against the current instant in UTC, then displayed in the selected zone. Recent grade updates show when a posting or revision was recorded. Grades in the current snapshot remain available in the course gradebook.

Open **Settings** to send a test to your private Telegram bot chat after adding the [local notification configuration](src/server/notifications/README.md#local-configuration).

SQLite defaults to `nu-dashboard.sqlite` in the working directory. Set `DATABASE_PATH` in the process environment to make the app database client, migration command, seed command, and future scheduler use the same local file.

## Local database

Run `npm run db:migrate` from the repository root to apply the checked-in migrations. Rerun it after pulling new migrations. See the [migrations guide](drizzle/README.md) when editing the schema.

To populate an offline development database, run these commands in the same PowerShell session. Use a `.sqlite` path so Git ignores the database and its sidecar files.

```powershell
$env:DATABASE_PATH = 'nu-dashboard-dev.sqlite'
npm run db:migrate
npm run db:seed
```

The seed requires an explicit `DATABASE_PATH`. It inserts samples into an empty migrated database and dates a fresh fixture relative to the first seed run so you can see upcoming and overdue work. Reruns keep the original dates, including for the older fixed-date fixture, and refuse modified data. Seed a new path to preview fresh deadlines. Use a separate path for Moodle imports.

## Repository map

| Path | Responsibility |
| --- | --- |
| [app/](app/README.md) | Next.js App Router pages and authenticated dashboard actions. |
| [src/server/integrations/moodle/](src/server/integrations/moodle/README.md) | Approved Moodle access, validation, and data mapping. |
| [src/server/sync/](src/server/sync/README.md) | Sync scheduling, snapshot comparison, and change recording. |
| [src/server/notifications/](src/server/notifications/README.md) | Telegram setup and test sends, plus future alert formatting, delivery, and retries. |
| [src/server/db/](src/server/db/README.md) | SQLite client, schema, and queries. |
| [drizzle/](drizzle/README.md) | Generated migrations and schema snapshots. |
| [scripts/](scripts/README.md) | Migration and offline seed commands, plus the future scheduler. |

Update the folder's `README.md` alongside changes in a source leaf folder. Local planning and agent instructions may be available in `DESIGN.md`, `ROADMAP.md`, and `AGENTS.md`. Git ignores those files, environment files, and local SQLite data.
