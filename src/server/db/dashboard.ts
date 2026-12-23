import { and, asc, desc, eq, gte, isNotNull, lt, lte, or, sql } from "drizzle-orm";
import { openDatabase } from "./client";
import { alertBatches, assignments, courses, gradeItems } from "./schema";

export function readHome(now: Date) {
  const db = openDatabase();
  try {
    return db.transaction((tx) => {
      const enrolledCourses = tx.select().from(courses)
        .orderBy(asc(courses.name), asc(courses.moodleId)).all();
      const deadlines = tx.select({ assignment: assignments, course: courses }).from(assignments)
        .innerJoin(courses, eq(assignments.courseId, courses.moodleId))
        .where(or(
          gte(assignments.dueAt, now),
          and(lt(assignments.dueAt, now), eq(assignments.submitted, false)),
        ))
        .orderBy(asc(assignments.dueAt), asc(assignments.moodleId)).all();

      const published = tx.select({ grade: gradeItems, course: courses }).from(gradeItems)
        .innerJoin(courses, eq(gradeItems.courseId, courses.moodleId))
        .where(and(eq(gradeItems.visible, true), isNotNull(gradeItems.score))).all();
      const publishedById = new Map(published.map((entry) => [
        `${entry.grade.courseId}:${entry.grade.moodleId}`, entry,
      ]));
      const batches = tx.select().from(alertBatches).where(lte(alertBatches.createdAt, now))
        .orderBy(desc(alertBatches.createdAt), desc(alertBatches.id)).all();
      const recentGrades = [];
      for (const batch of batches) {
        for (const change of batch.changes) {
          if (change.kind !== "grade_posted" && change.kind !== "grade_revised") continue;
          const key = `${change.courseId}:${change.moodleId}`;
          const entry = publishedById.get(key);
          if (!entry) continue;
          recentGrades.push({ ...entry, kind: change.kind, recordedAt: batch.createdAt });
          publishedById.delete(key);
          if (recentGrades.length === 6) break;
        }
        if (recentGrades.length === 6) break;
      }

      return {
        courses: enrolledCourses,
        upcoming: deadlines.filter(({ assignment }) => assignment.dueAt && assignment.dueAt >= now),
        overdue: deadlines.filter(({ assignment }) => assignment.dueAt && assignment.dueAt < now),
        recentGrades,
      };
    });
  } finally {
    db.$client.close();
  }
}

export function readCourse(courseId: number) {
  const db = openDatabase();
  try {
    return db.transaction((tx) => {
      const course = tx.select().from(courses).where(eq(courses.moodleId, courseId)).get();
      if (!course) return null;

      return {
        course,
        assignments: tx.select().from(assignments).where(eq(assignments.courseId, courseId))
          .orderBy(sql`${assignments.dueAt} is null`, asc(assignments.dueAt), asc(assignments.moodleId)).all(),
        grades: tx.select().from(gradeItems)
          .where(and(eq(gradeItems.courseId, courseId), eq(gradeItems.visible, true)))
          .orderBy(asc(gradeItems.title), asc(gradeItems.moodleId)).all(),
      };
    });
  } finally {
    db.$client.close();
  }
}
