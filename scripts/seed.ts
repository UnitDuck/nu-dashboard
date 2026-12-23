import { isDeepStrictEqual } from "node:util";
import { openDatabase } from "../src/server/db/client.ts";
import {
  alertBatches,
  alertDeliveries,
  assignments,
  courses,
  examWatches,
  gradeItems,
  syncStatus,
} from "../src/server/db/schema.ts";

const firstCheck = new Date("2026-09-14T04:00:00.000Z");
const latestCheck = new Date("2026-09-14T05:00:00.000Z");
const nextCheck = new Date("2026-09-14T06:00:00.000Z");

const sampleCourses: (typeof courses.$inferSelect)[] = [
  { moodleId: 101, name: "Sample Calculus", url: "https://moodle.example/course/view.php?id=101" },
  { moodleId: 102, name: "Sample History", url: "https://moodle.example/course/view.php?id=102" },
];

const sampleAssignments: (typeof assignments.$inferSelect)[] = [
  {
    moodleId: 201,
    courseId: 101,
    title: "Problem Set 1",
    url: "https://moodle.example/mod/assign/view.php?id=201",
    dueAt: new Date("2026-09-13T15:00:00.000Z"),
    submitted: true,
  },
  {
    moodleId: 202,
    courseId: 101,
    title: "Problem Set 2",
    url: "https://moodle.example/mod/assign/view.php?id=202",
    dueAt: new Date("2026-09-15T15:00:00.000Z"),
    submitted: false,
  },
  {
    moodleId: 203,
    courseId: 102,
    title: "Reading Response",
    url: null,
    dueAt: null,
    submitted: null,
  },
];

const sampleGrades: (typeof gradeItems.$inferSelect)[] = [
  {
    courseId: 101, moodleId: 301, title: "Problem Set 1", kind: "item",
    score: 16, maxScore: 20, categoryName: "Problem Sets", weightPercent: 15, visible: true,
  },
  {
    courseId: 101, moodleId: 302, title: "Problem Set 2", kind: "item",
    score: null, maxScore: 20, categoryName: "Problem Sets", weightPercent: 15, visible: true,
  },
  {
    courseId: 101, moodleId: 303, title: "Warm-up Quiz", kind: "item",
    score: 0, maxScore: 5, categoryName: null, weightPercent: null, visible: true,
  },
  {
    courseId: 101, moodleId: 304, title: "Course total", kind: "course_total",
    score: 16, maxScore: 25, categoryName: null, weightPercent: null, visible: true,
  },
];

const sampleSyncStatus: (typeof syncStatus.$inferSelect)[] = [
  {
    id: 1, scope: "courses", courseId: null,
    lastAttemptedAt: latestCheck, lastSuccessfulAt: latestCheck, lastErrorCode: null,
  },
  {
    id: 2, scope: "assignments", courseId: 101,
    lastAttemptedAt: latestCheck, lastSuccessfulAt: latestCheck, lastErrorCode: null,
  },
  {
    id: 3, scope: "gradebook", courseId: 101,
    lastAttemptedAt: latestCheck, lastSuccessfulAt: firstCheck, lastErrorCode: "timeout",
  },
  {
    id: 4, scope: "gradebook", courseId: 102,
    lastAttemptedAt: latestCheck, lastSuccessfulAt: null, lastErrorCode: "timeout",
  },
];

const sampleWatches: (typeof examWatches.$inferSelect)[] = [
  { id: 1, courseId: 101, gradeItemId: 302, startsAt: latestCheck, endsAt: nextCheck, status: "active" },
  { id: 2, courseId: 102, gradeItemId: null, startsAt: firstCheck, endsAt: latestCheck, status: "expired" },
];

const sampleBatches: (typeof alertBatches.$inferSelect)[] = [
  {
    id: 1,
    createdAt: firstCheck,
    changes: [{ courseId: 101, moodleId: 303, title: "Warm-up Quiz", kind: "grade_posted" }],
  },
];

const sampleDeliveries: (typeof alertDeliveries.$inferSelect)[] = [
  { batchId: 1, channel: "message", status: "failed", attemptCount: 1, nextAttemptAt: nextCheck, sentAt: null },
];

// Keep recognition of the original fixed-date fixture. Only empty databases get
// the relative dates and extra examples.
const originalSample = {
  courses: sampleCourses,
  assignments: sampleAssignments,
  grades: sampleGrades,
  sync: sampleSyncStatus,
  watches: sampleWatches,
  batches: sampleBatches,
  deliveries: sampleDeliveries,
};

function sampleAt(anchor: Date): typeof originalSample {
  const hour = 60 * 60 * 1000;
  const shift = (date: Date) => new Date(anchor.getTime() + date.getTime() - latestCheck.getTime());
  const relativeAssignments = sampleAssignments.map((assignment) => ({
    ...assignment,
    dueAt: assignment.dueAt && shift(assignment.dueAt),
  }));
  return {
    ...originalSample,
    assignments: [
      ...relativeAssignments,
      {
        moodleId: 204, courseId: 101, title: "Practice Worksheet",
        url: "https://moodle.example/mod/assign/view.php?id=204",
        dueAt: new Date(anchor.getTime() - 3 * hour), submitted: false,
      },
      {
        moodleId: 205, courseId: 102, title: "Source Analysis",
        url: "https://moodle.example/mod/assign/view.php?id=205",
        dueAt: new Date(anchor.getTime() + 12 * hour), submitted: null,
      },
    ],
    sync: sampleSyncStatus.map((row) => ({
      ...row,
      lastAttemptedAt: shift(row.lastAttemptedAt),
      lastSuccessfulAt: row.lastSuccessfulAt && shift(row.lastSuccessfulAt),
    })),
    watches: sampleWatches.map((row) => ({
      ...row,
      startsAt: shift(row.startsAt),
      endsAt: shift(row.endsAt),
    })),
    batches: sampleBatches.map((row) => ({ ...row, createdAt: shift(row.createdAt) })),
    deliveries: sampleDeliveries.map((row) => ({
      ...row,
      nextAttemptAt: row.nextAttemptAt && shift(row.nextAttemptAt),
      sentAt: row.sentAt && shift(row.sentAt),
    })),
  };
}

if (!process.env.DATABASE_PATH?.trim()) {
  throw new Error("Set DATABASE_PATH to a dedicated development SQLite file and run db:migrate first.");
}

const db = openDatabase();
try {
  const seeded = db.transaction((tx) => {
    const deliveryRows = tx.select().from(alertDeliveries)
      .orderBy(alertDeliveries.batchId, alertDeliveries.channel).all();
    const existing = {
      courses: tx.select().from(courses).orderBy(courses.moodleId).all(),
      assignments: tx.select().from(assignments).orderBy(assignments.moodleId).all(),
      grades: tx.select().from(gradeItems).orderBy(gradeItems.courseId, gradeItems.moodleId).all(),
      sync: tx.select().from(syncStatus).orderBy(syncStatus.id).all(),
      watches: tx.select().from(examWatches).orderBy(examWatches.id).all(),
      batches: tx.select().from(alertBatches).orderBy(alertBatches.id).all(),
      // Older databases can contain delivery rows outside the current Telegram fixture.
      deliveries: deliveryRows.filter((delivery) => delivery.channel === "message"),
    };

    if (isDeepStrictEqual(existing, originalSample)) return false;
    const anchor = existing.sync.find((row) => row.id === 1)?.lastAttemptedAt;
    if (anchor && isDeepStrictEqual(existing, sampleAt(anchor))) return false;
    if (deliveryRows.length > 0 || Object.values(existing).some((rows) => rows.length > 0)) {
      throw new Error("Seed requires an empty dashboard database or the original sample rows. Use a separate DATABASE_PATH.");
    }

    const sample = sampleAt(new Date());
    tx.insert(courses).values(sample.courses).run();
    tx.insert(assignments).values(sample.assignments).run();
    tx.insert(gradeItems).values(sample.grades).run();
    tx.insert(syncStatus).values(sample.sync).run();
    tx.insert(examWatches).values(sample.watches).run();
    tx.insert(alertBatches).values(sample.batches).run();
    tx.insert(alertDeliveries).values(sample.deliveries).run();
    return true;
  }, { behavior: "immediate" });

  console.log(seeded ? "Sample dashboard data added." : "Sample dashboard data is already present.");
} finally {
  db.$client.close();
}
