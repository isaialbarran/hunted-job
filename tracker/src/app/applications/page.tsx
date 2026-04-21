import Link from "next/link";
import { listApplications } from "@/lib/actions";
import { ApplicationsTable } from "@/components/ApplicationsTable";
import type { Application } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ApplicationsPage() {
  let apps: Application[] = [];
  let loadError: string | null = null;
  try {
    apps = await listApplications();
  } catch (e) {
    loadError = e instanceof Error ? e.message : String(e);
  }

  return (
    <main className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Applications</h1>
        <Link href="/applications/new" className="btn">
          + New
        </Link>
      </div>
      {loadError ? (
        <div className="card p-4 text-sm" style={{ color: "#991B1B" }}>
          Supabase error: {loadError}
        </div>
      ) : (
        <ApplicationsTable apps={apps} />
      )}
    </main>
  );
}
