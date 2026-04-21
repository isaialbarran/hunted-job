"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Application, Status } from "@/lib/types";
import { STATUS_LABEL, STATUS_ORDER } from "@/lib/types";
import { StatusSelect } from "./StatusSelect";

function fmtSalary(a: Application) {
  if (a.salary_min == null && a.salary_max == null) return "—";
  const cur = a.currency ?? "";
  if (a.salary_min != null && a.salary_max != null) {
    return `${a.salary_min.toLocaleString()}–${a.salary_max.toLocaleString()} ${cur}`;
  }
  return `${(a.salary_min ?? a.salary_max)!.toLocaleString()} ${cur}`;
}

export function ApplicationsTable({ apps }: { apps: Application[] }) {
  const [statusFilter, setStatusFilter] = useState<Status | "all">("all");
  const [minMatch, setMinMatch] = useState<number>(0);
  const [q, setQ] = useState<string>("");

  const filtered = useMemo(() => {
    return apps.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (minMatch > 0 && (a.match_score ?? 0) < minMatch) return false;
      if (q) {
        const hay =
          `${a.company} ${a.role} ${a.platform ?? ""} ${(a.required_stack ?? []).join(" ")}`.toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      return true;
    });
  }, [apps, statusFilter, minMatch, q]);

  return (
    <>
      <div className="card p-4 mb-4 grid gap-3 md:grid-cols-4">
        <div>
          <label>Buscar</label>
          <input
            type="text"
            placeholder="empresa, rol, stack…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div>
          <label>Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as Status | "all")}
          >
            <option value="all">Todos</option>
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Match mínimo</label>
          <select
            value={minMatch}
            onChange={(e) => setMinMatch(Number(e.target.value))}
          >
            <option value={0}>Cualquiera</option>
            <option value={5}>≥ 5</option>
            <option value={6}>≥ 6</option>
            <option value={7}>≥ 7</option>
            <option value={8}>≥ 8</option>
          </select>
        </div>
        <div className="flex items-end">
          <div className="text-sm text-fg-secondary">
            {filtered.length} de {apps.length}
          </div>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Empresa</th>
              <th>Rol</th>
              <th>Plataforma</th>
              <th>CV</th>
              <th>Match</th>
              <th>Salary</th>
              <th>Status</th>
              <th>Next</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr key={a.id}>
                <td className="tabular-nums text-fg-secondary">
                  {a.applied_date}
                </td>
                <td>
                  <Link
                    href={`/applications/${a.id}`}
                    className="font-medium no-underline"
                  >
                    {a.company}
                  </Link>
                  {a.red_flags ? (
                    <div
                      className="text-[11px] mt-0.5"
                      style={{ color: "#991B1B" }}
                    >
                      ⚠ {a.red_flags}
                    </div>
                  ) : null}
                </td>
                <td className="text-fg-secondary">
                  {a.role}
                  {a.remote_eu ? (
                    <span className="ml-1 text-[10px] text-fg-tertiary">
                      · EU remote
                    </span>
                  ) : null}
                </td>
                <td className="text-fg-secondary">{a.platform ?? "—"}</td>
                <td className="text-fg-secondary">{a.cv_version ?? "—"}</td>
                <td className="tabular-nums">
                  {a.match_score ?? "—"}
                  {a.match_score != null ? (
                    <span className="text-fg-tertiary">/10</span>
                  ) : null}
                </td>
                <td className="text-fg-secondary whitespace-nowrap">
                  {fmtSalary(a)}
                </td>
                <td>
                  <StatusSelect id={a.id} status={a.status} />
                </td>
                <td className="text-fg-secondary text-xs">
                  {a.next_action_date ? (
                    <>
                      <div className="tabular-nums">{a.next_action_date}</div>
                      <div>{a.next_action}</div>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td>
                  <div className="flex gap-2">
                    {a.job_url ? (
                      <a
                        href={a.job_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-fg-secondary no-underline"
                      >
                        ↗
                      </a>
                    ) : null}
                    <Link
                      href={`/applications/${a.id}`}
                      className="text-xs text-fg-secondary no-underline"
                    >
                      edit
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="text-center text-fg-secondary py-8">
                  Nada coincide con los filtros.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
