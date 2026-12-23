import Link from "next/link";
import type { ReactNode } from "react";
import type { assignments, gradeItems } from "../src/server/db/schema";

const timeZones = [
  { value: "Asia/Almaty", label: "Astana" },
  { value: "UTC", label: "UTC" },
  { value: "Europe/London", label: "London" },
  { value: "America/New_York", label: "New York" },
];
const defaultTimeZone = timeZones[0].value;

export type DashboardSearchParams = Promise<{ tz?: string | string[] }>;
type Assignment = typeof assignments.$inferSelect;
type Grade = typeof gradeItems.$inferSelect;

export function selectedTimeZone(value: string | string[] | undefined) {
  if (typeof value !== "string" || !/^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+)*$/.test(value)) {
    return defaultTimeZone;
  }
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return value;
  } catch {
    return defaultTimeZone;
  }
}

export function dashboardHref(path: string, timeZone: string) {
  return timeZone === defaultTimeZone ? path : `${path}?tz=${encodeURIComponent(timeZone)}`;
}

export function DashboardHeader({ timeZone, onSettings }: { timeZone: string; onSettings?: boolean }) {
  return (
    <header className="site-header">
      <div className="frame header-inner">
        <Link href={dashboardHref("/", timeZone)} className="brand">
          <span className="brand-mark" aria-hidden="true">NU</span>
          <span>Student Dashboard</span>
        </Link>
        <div className="header-controls">
          <Link className="settings-link" href={dashboardHref("/settings", timeZone)}
            aria-current={onSettings ? "page" : undefined}>Settings</Link>
          <form className="zone-picker" method="get">
            <label htmlFor="tz">Time zone</label>
            <select id="tz" name="tz" defaultValue={timeZone}>
              {timeZones.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              {!timeZones.some(({ value }) => value === timeZone) && (
                <option value={timeZone}>{timeZone.replaceAll("_", " ")}</option>
              )}
            </select>
            <button type="submit">Apply</button>
          </form>
        </div>
      </div>
    </header>
  );
}

export function LocalTime({ date, timeZone }: { date: Date; timeZone: string }) {
  const label = new Intl.DateTimeFormat("en", {
    timeZone,
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
  return <time dateTime={date.toISOString()}>{label}</time>;
}

export function MoodleLink({ url, name }: { url: string | null; name: string }) {
  const link = url ? URL.parse(url) : null;
  if (!link || link.protocol !== "https:" || link.username || link.password) return null;
  return (
    <a className="moodle-link" href={link.href} aria-label={`Open ${name} in Moodle`}>
      Moodle <span aria-hidden="true">↗</span>
    </a>
  );
}

export function Panel({ id, title, meta, children }: {
  id: string;
  title: string;
  meta?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="panel" aria-labelledby={id}>
      <div className="panel-heading">
        <h2 id={id}>{title}</h2>
        {meta}
      </div>
      {children}
    </section>
  );
}

export function AssignmentRow({ assignment, timeZone, courseLink, overdue }: {
  assignment: Assignment;
  timeZone: string;
  courseLink?: { href: string; name: string };
  overdue?: boolean;
}) {
  const status = assignment.submitted === null ? "unknown" : assignment.submitted ? "submitted" : "unsubmitted";
  const labels = { unknown: "Submission unknown", submitted: "Submitted", unsubmitted: "Not submitted" };

  return (
    <li className="data-row">
      <div className="row-main">
        <p className="row-title">{assignment.title}</p>
        {courseLink && <Link className="row-detail course-link" href={courseLink.href}>{courseLink.name}</Link>}
        <p className="row-detail">
          {assignment.dueAt ? <>Due <LocalTime date={assignment.dueAt} timeZone={timeZone} /></> : "No deadline"}
        </p>
      </div>
      <div className="row-side">
        <span className={`status status-${overdue ? "overdue" : status}`}>
          {overdue ? "Overdue · " : ""}{labels[status]}
        </span>
        <MoodleLink url={assignment.url} name={assignment.title} />
      </div>
    </li>
  );
}

const numberFormat = new Intl.NumberFormat("en", { maximumSignificantDigits: 15 });

export function GradeScore({ grade }: { grade: Grade }) {
  if (grade.score === null) return <span className="score-blank">Ungraded</span>;
  return (
    <span className="score">
      {numberFormat.format(grade.score)}
      {grade.maxScore !== null && <span className="score-max"> / {numberFormat.format(grade.maxScore)}</span>}
    </span>
  );
}

export function GradeRow({ grade }: { grade: Grade }) {
  return (
    <li className="data-row">
      <div className="row-main">
        <p className="row-title">{grade.title}</p>
        {grade.kind === "category_total" && <p className="row-detail">Category total</p>}
        {grade.categoryName && grade.categoryName !== grade.title && <p className="row-detail">{grade.categoryName}</p>}
        {grade.weightPercent !== null && <p className="row-detail">Weight {numberFormat.format(grade.weightPercent)}%</p>}
      </div>
      <div className="row-side">
        <GradeScore grade={grade} />
        {grade.score === null && grade.maxScore !== null && (
          <p className="row-detail">Max {numberFormat.format(grade.maxScore)}</p>
        )}
      </div>
    </li>
  );
}
