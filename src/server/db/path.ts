import { resolve } from "node:path";

export function databasePath() {
  return resolve(process.env.DATABASE_PATH || "nu-dashboard.sqlite");
}
