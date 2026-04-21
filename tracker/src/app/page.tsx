import Link from "next/link";
import { listApplications } from "@/lib/actions";
import { computeKpis, daysElapsedInPhase, daysInPhase } from "@/lib/kpis";
import { KpiCard } from "@/components/KpiCard";
import { FunnelView } from "@/components/FunnelView";
import { PhaseBadge } from "@/components/PhaseBadge";
import { StatusBadge } from "@/components/StatusBadge";
import type { Application } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  let apps: Application[] = [];
  let loadError: string | null = null;
  try {
    apps = await listApplications();
  } catch (e) {
    loadError = e instanceof Error ? e.message : String(e);
  }

  const kpis = computeKpis(apps);
  const phase = kpis.phase;
  const phaseDays = daysInPhase(phase);
  const phaseElapsed = daysElapsedInPhase(phase);

  const todayTone =
    kpis.today >= kpis.todayTarget
      ? "ok"
      : kpis.today >= kpis.todayTarget - 2
        ? "warn"
        : "bad";
  const paceTone =
    kpis.pace >= 0 ? "ok" : kpis.pace > -10 ? "warn" : "bad";

  const hotLeads = apps
    .filter(
      (a) =>
        a.next_action_date &&
        new Date(a.next_action_date) <=
          new Date(Date.now() + 3 * 86400000) &&
        !["rejected", "ghosted", "withdrawn"].includes(a.status),
    )
    .sort(
      (a, b) =>
        new Date(a.next_action_date ?? 0).getTime() -
        new Date(b.next_action_date ?? 0).getTime(),
    )
    .slice(0, 6);

  return (
    <main className="space-y-6">
      {loadError ? (
        <div className="card p-4 text-sm" style={{ color: "#991B1B" }}>
          <strong>Supabase error:</strong> {loadError}
          <div className="text-fg-secondary mt-1">
            Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in
            your .env.local, and verify the schema in supabase/schema.sql has
            been run.
          </div>
        </div>
      ) : null}

      <section className="card p-5">
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <PhaseBadge phase={phase} />
          <div>
            <div className="text-lg font-medium">{phase.name}</div>
            <div className="text-sm text-fg-secondary">
              {phase.start} → {phase.end} · día {phaseElapsed} de {phaseDays}
            </div>
          </div>
        </div>

        <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
          <KpiCard
            label="Apps hoy"
            value={kpis.today}
            target={kpis.todayTarget}
            tone={todayTone}
          />
          <KpiCard
            label="Apps esta semana"
            value={kpis.week}
            target={kpis.weekTarget}
          />
          <KpiCard
            label="Outreach semana"
            value={kpis.outreachThisWeek}
            target={kpis.outreachWeekTarget}
          />
          <KpiCard
            label="Pace vs plan"
            value={kpis.pace >= 0 ? `+${kpis.pace}` : `${kpis.pace}`}
            unit={`(esperado ${kpis.expectedByToday})`}
            tone={paceTone}
          />
        </div>

        <div className="grid gap-3 grid-cols-2 md:grid-cols-4 mt-3">
          <KpiCard
            label="Total acumulado"
            value={kpis.cumulative}
            target={kpis.cumulativeTarget}
          />
          <KpiCard label="En screening" value={kpis.counts.screening} />
          <KpiCard
            label="En técnica/take-home"
            value={kpis.counts.tech + kpis.counts.take_home}
          />
          <KpiCard label="Ofertas activas" value={kpis.counts.offer} />
        </div>
      </section>

      <section>
        <h2 className="text-base font-medium mb-3">Funnel — 3 meses</h2>
        <FunnelView funnel={kpis.funnel} />
      </section>

      {hotLeads.length > 0 ? (
        <section className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-medium">
              Follow-ups esta semana
            </h2>
            <Link
              href="/applications"
              className="text-sm text-fg-secondary no-underline"
            >
              ver todas →
            </Link>
          </div>
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Empresa</th>
                <th>Rol</th>
                <th>Status</th>
                <th>Next action</th>
              </tr>
            </thead>
            <tbody>
              {hotLeads.map((a) => (
                <tr key={a.id}>
                  <td className="tabular-nums">{a.next_action_date}</td>
                  <td>
                    <Link
                      href={`/applications/${a.id}`}
                      className="no-underline"
                    >
                      {a.company}
                    </Link>
                  </td>
                  <td className="text-fg-secondary">{a.role}</td>
                  <td>
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="text-fg-secondary">{a.next_action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      {apps.length === 0 && !loadError ? (
        <section className="card p-8 text-center">
          <p className="text-fg-secondary mb-4">
            No applications yet. Start the pipeline.
          </p>
          <Link href="/applications/new" className="btn">
            + New application
          </Link>
        </section>
      ) : null}
    </main>
  );
}
