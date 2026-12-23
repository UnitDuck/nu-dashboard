import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" className="frame workspace">
      <div className="page-heading">
        <h1>Page not found</h1>
      </div>
      <Link className="course-link" href="/">← Dashboard</Link>
    </main>
  );
}
