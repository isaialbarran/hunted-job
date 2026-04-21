import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "Hunted — Job Tracker",
  description: "Personal job search tracker for Isai's 3-month battle plan",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="max-w-6xl mx-auto p-6 md:p-8">
          <Nav />
          {children}
        </div>
      </body>
    </html>
  );
}
