import Link from "next/link";
import { notFound } from "next/navigation";
import { readCourse } from "../../../src/server/db/dashboard";
import {
  AssignmentRow,
  DashboardHeader,
  dashboardHref,
  GradeRow,
  MoodleLink,
  Panel,
  selectedTimeZone,
  type DashboardSearchParams,
} from "../../dashboard";

export const dynamic = "force-dynamic";

export default async function CoursePage({ params, searchParams }: {
  params: Promise<{ courseId: string }>;
  searchParams: DashboardSearchParams;
}) {
  const { courseId } = await params;
  const id = Number(courseId);
  if (!/^[1-9]\d*$/.test(courseId) || !Number.isSafeInteger(id)) notFound();

  const data = readCourse(id);
  if (!data) notFound();
  const { course, assignments, grades } = data;
  const timeZone = selectedTimeZone((await searchParams).tz);
  const now = new Date();
  const totals = grades.filter((grade) => grade.kind === "course_total");
  const gradebook = grades.filter((grade) => grade.kind !== "course_total");

  return (
    <>
      <DashboardHeader timeZone={timeZone} />
      <main id="main-content" className="frame workspace">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href={dashboardHref("/", timeZone)}>← Dashboard</Link>
        </nav>
        <div className="page-heading course-heading">
          <h1>{course.name}</h1>
          <MoodleLink url={course.url} name={course.name} />
        </div>
        <div className="dashboard-grid">
          <Panel id="assignments" title="Assignments" meta={<span className="count">{assignments.length}</span>}>
            {assignments.length ? (
              <ul className="data-list">
                {assignments.map((assignment) => (
                  <AssignmentRow
                    key={assignment.moodleId}
                    assignment={assignment}
                    timeZone={timeZone}
                    overdue={assignment.dueAt !== null && assignment.dueAt < now && assignment.submitted === false}
                  />
                ))}
              </ul>
            ) : <p className="empty-state">No assignments are available for this course.</p>}
          </Panel>
          <Panel id="grades" title="Gradebook">
            {totals.length > 0 && (
              <ul className="data-list grade-totals">
                {totals.map((grade) => <GradeRow key={grade.moodleId} grade={grade} />)}
              </ul>
            )}
            {gradebook.length > 0 && (
              <ul className="data-list">
                {gradebook.map((grade) => <GradeRow key={grade.moodleId} grade={grade} />)}
              </ul>
            )}
            {!grades.length && <p className="empty-state">No visible grades are available for this course.</p>}
          </Panel>
        </div>
      </main>
    </>
  );
}
