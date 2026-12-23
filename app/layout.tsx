import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "NU Student Dashboard",
  description: "Moodle deadlines, submissions, and grades in one place.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to dashboard content</a>
        {children}
      </body>
    </html>
  );
}
