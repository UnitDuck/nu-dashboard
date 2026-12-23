import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const courses = sqliteTable("courses", {
  moodleId: integer("moodle_id").primaryKey(),
  name: text("name").notNull(),
  url: text("url"),
});

export const assignments = sqliteTable("assignments", {
  moodleId: integer("moodle_id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => courses.moodleId),
  title: text("title").notNull(),
  url: text("url"),
  dueAt: integer("due_at", { mode: "timestamp_ms" }),
  submitted: integer("submitted", { mode: "boolean" }),
});

export const gradeItems = sqliteTable("grade_items", {
  courseId: integer("course_id").notNull().references(() => courses.moodleId),
  moodleId: integer("moodle_id").notNull(),
  title: text("title").notNull(),
  kind: text("kind", { enum: ["item", "category_total", "course_total"] }),
  score: real("score"),
  maxScore: real("max_score"),
  categoryName: text("category_name"),
  weightPercent: real("weight_percent"),
  visible: integer("visible", { mode: "boolean" }).notNull().default(true),
}, (table) => [
  primaryKey({ columns: [table.courseId, table.moodleId] }),
]);

export const syncStatus = sqliteTable("sync_status", {
  id: integer("id").primaryKey(),
  scope: text("scope", { enum: ["courses", "assignments", "gradebook"] }).notNull(),
  courseId: integer("course_id").references(() => courses.moodleId),
  lastAttemptedAt: integer("last_attempted_at", { mode: "timestamp_ms" }).notNull(),
  lastSuccessfulAt: integer("last_successful_at", { mode: "timestamp_ms" }),
  lastErrorCode: text("last_error_code"),
}, (table) => [
  uniqueIndex("sync_status_global_scope").on(table.scope).where(sql`${table.courseId} is null`),
  uniqueIndex("sync_status_course_scope").on(table.scope, table.courseId),
  check("sync_status_scope_course", sql`
    (${table.scope} = 'courses' and ${table.courseId} is null)
    or (${table.scope} in ('assignments', 'gradebook') and ${table.courseId} is not null)
  `),
]);

export const examWatches = sqliteTable("exam_watches", {
  id: integer("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => courses.moodleId),
  gradeItemId: integer("grade_item_id"),
  startsAt: integer("starts_at", { mode: "timestamp_ms" }).notNull(),
  endsAt: integer("ends_at", { mode: "timestamp_ms" }).notNull(),
  status: text("status", { enum: ["active", "stopped", "expired", "completed"] }).notNull(),
}, (table) => [
  foreignKey({
    columns: [table.courseId, table.gradeItemId],
    foreignColumns: [gradeItems.courseId, gradeItems.moodleId],
  }),
  check("exam_watches_window", sql`${table.endsAt} > ${table.startsAt}`),
  check("exam_watches_status", sql`${table.status} in ('active', 'stopped', 'expired', 'completed')`),
]);

type AlertChange = {
  courseId: number;
  moodleId: number;
  title: string;
  kind: "assignment_added" | "grade_posted" | "grade_revised" | "gradebook_changed";
};

export const alertBatches = sqliteTable("alert_batches", {
  id: integer("id").primaryKey(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  changes: text("changes", { mode: "json" }).$type<AlertChange[]>().notNull(),
});

export const alertDeliveries = sqliteTable("alert_deliveries", {
  batchId: integer("batch_id").notNull().references(() => alertBatches.id, { onDelete: "cascade" }),
  channel: text("channel", { enum: ["message"] }).notNull(),
  status: text("status", { enum: ["pending", "sent", "failed"] }).notNull(),
  attemptCount: integer("attempt_count").notNull().default(0),
  nextAttemptAt: integer("next_attempt_at", { mode: "timestamp_ms" }),
  sentAt: integer("sent_at", { mode: "timestamp_ms" }),
}, (table) => [
  primaryKey({ columns: [table.batchId, table.channel] }),
  check("alert_deliveries_channel", sql`${table.channel} = 'message'`),
  check("alert_deliveries_status", sql`${table.status} in ('pending', 'sent', 'failed')`),
]);

