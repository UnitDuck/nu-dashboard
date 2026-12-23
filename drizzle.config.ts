import { databasePath } from "./src/server/db/path";

export default {
  dialect: "sqlite",
  schema: "./src/server/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: databasePath() },
};
