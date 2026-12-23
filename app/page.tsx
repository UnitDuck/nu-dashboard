import Link from "next/link";
import { readHome } from "../src/server/db/dashboard";
import {
  AssignmentRow,
  DashboardHeader,
  dashboardHref,
  GradeScore,
  LocalTime,
  MoodleLink,
  Panel,
  selectedTimeZone,
  type DashboardSearchParams,
} from "./dashboard";

export const dynamic = "force-dynamic";

export default async function HomePage({ searchParams }: { searchParams: DashboardSearchParams }) {
  const timeZone = selectedTimeZone((await searchParams).tz);
  const now = new Date();
  const { courses, upcoming, overdue, recentGrades } = readHome(now);
  const today = new Intl.DateTimeFormat("en", { timeZone, dateStyle: "full" }).format(now);
  const courseHref = (id: number) => dashboardHref(`/courses/${id}`, timeZone);

  return (
    <>
      <DashboardHeader timeZone={timeZone} />
      <main id="main-content" className="frame workspace">
        <div className="page-heading">
          <h1>Dashboard</h1>
          <p className="page-date">{today}</p>
        </div>
        {courses.length === 0 ? (
          <Panel id="courses" title="No courses yet">
            <p className="empty-state">Your dashboard will show deadlines and grades once course data is available.</p>
          </Panel>
        ) : (
          <div className="dashboard-grid">
            <div className="panel-stack">
              <Panel id="upcoming" title="Upcoming deadlines" meta={<span className="count">{upcoming.length}</span>}>
                {upcoming.length > 0 ? (
                  <ul className="data-list">
                    {upcoming.map(({ assignment, course }) => (
                      <AssignmentRow
                        key={assignment.moodleId}
                        assignment={assignment}
                        timeZone={timeZone}
                        courseLink={{ href: courseHref(course.moodleId), name: course.name }}
                      />
                    ))}
                  </ul>
                ) : <p className="empty-state">No upcoming assignment deadlines.</p>}
              </Panel>
              <Panel id="overdue" title="Overdue" meta={<span className="count count-overdue">{overdue.length}</span>}>
                {overdue.length > 0 ? (
                  <ul className="data-list">
                    {overdue.map(({ assignment, course }) => (
                      <AssignmentRow
                        key={assignment.moodleId}
                        assignment={assignment}
                        timeZone={timeZone}
                        courseLink={{ href: courseHref(course.moodleId), name: course.name }}
                        overdue
                      />
                    ))}
                  </ul>
                ) : <p className="empty-state">No confirmed overdue assignments.</p>}
              </Panel>
            </div>

            <div className="panel-stack">
              <Panel id="courses" title="My courses">
                <ul className="data-list">
                  {courses.map((course) => (
                    <li className="data-row course-row" key={course.moodleId}>
                      <Link className="course-link row-title" href={courseHref(course.moodleId)}>{course.name}</Link>
                      <MoodleLink url={course.url} name={course.name} />
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel id="recent-grades" title="Recent grade updates">
                {recentGrades.length ? (
                  <ul className="data-list">
                    {recentGrades.map(({ grade, course, kind, recordedAt }) => (
                      <li className="data-row" key={`${grade.courseId}:${grade.moodleId}`}>
                        <div className="row-main">
                          <p className="row-title">{grade.title}</p>
                          <Link className="row-detail course-link" href={courseHref(course.moodleId)}>{course.name}</Link>
                          <p className="row-detail">
                            {kind === "grade_posted" ? "Posting recorded" : "Revision recorded"}{" "}
                            <LocalTime date={recordedAt} timeZone={timeZone} />
                          </p>
                        </div>
                        <GradeScore grade={grade} />
                      </li>
                    ))}
                  </ul>
                ) : <p className="empty-state">No grade updates have been recorded. Open a course to see its gradebook.</p>}
              </Panel>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
