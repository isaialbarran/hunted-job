import type { Application, Status } from "./types";

// Battle plan — April 21 → July 13, 2026
export const PHASES = [
  {
    id: 1,
    name: "Saturación — pipeline masivo",
    start: "2026-04-21",
    end: "2026-05-18",
    appsPerDay: 5,
    outreachPerWeek: 5,
    cumulativeTarget: 140,
    tone: { bg: "#EEEDFE", fg: "#3C3489" },
  },
  {
    id: 2,
    name: "Conversión — entrevistas y negociación",
    start: "2026-05-19",
    end: "2026-06-15",
    appsPerDay: 3,
    outreachPerWeek: 5,
    cumulativeTarget: 220,
    tone: { bg: "#E1F5EE", fg: "#085041" },
  },
  {
    id: 3,
    name: "Cierre — oferta firmada",
    start: "2026-06-16",
    end: "2026-07-13",
    appsPerDay: 2,
    outreachPerWeek: 3,
    cumulativeTarget: 280,
    tone: { bg: "#FAECE7", fg: "#712B13" },
  },
] as const;

export const FUNNEL_TARGETS = {
  applications: 280,
  responses: 40,
  screenings: 15,
  technicals: 6,
  offers: 2,
} as const;

const OUTREACH_SOURCES = new Set(["outreach", "referral", "direct"]);

function parseLocalDate(iso: string): Date {
  // Treat as local calendar date (YYYY-MM-DD)
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function todayLocal(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function startOfWeek(d: Date): Date {
  // ISO week — Monday start
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1 - day);
  const r = new Date(d);
  r.setDate(d.getDate() + diff);
  r.setHours(0, 0, 0, 0);
  return r;
}

export function currentPhase(date = todayLocal()) {
  for (const p of PHASES) {
    const start = parseLocalDate(p.start);
    const end = parseLocalDate(p.end);
    if (date >= start && date <= end) return p;
  }
  // Before phase 1 → return phase 1; after phase 3 → return phase 3
  if (date < parseLocalDate(PHASES[0].start)) return PHASES[0];
  return PHASES[PHASES.length - 1];
}

export function daysInPhase(phase: (typeof PHASES)[number]) {
  const start = parseLocalDate(phase.start);
  const end = parseLocalDate(phase.end);
  const ms = end.getTime() - start.getTime();
  return Math.round(ms / 86400000) + 1;
}

export function daysElapsedInPhase(
  phase: (typeof PHASES)[number],
  today = todayLocal(),
) {
  const start = parseLocalDate(phase.start);
  if (today < start) return 0;
  const end = parseLocalDate(phase.end);
  const clamped = today > end ? end : today;
  const ms = clamped.getTime() - start.getTime();
  return Math.round(ms / 86400000) + 1;
}

export interface Kpis {
  today: number;
  todayTarget: number;
  week: number;
  weekTarget: number;
  outreachThisWeek: number;
  outreachWeekTarget: number;
  phase: (typeof PHASES)[number];
  cumulative: number;
  cumulativeTarget: number;
  pace: number; // cumulative - expected
  expectedByToday: number;
  funnel: {
    applications: number;
    responses: number;
    screenings: number;
    technicals: number;
    offers: number;
  };
  counts: Record<Status, number>;
}

const RESPONDED: Set<Status> = new Set([
  "screening",
  "tech",
  "take_home",
  "final",
  "offer",
  "rejected",
]);
const SCREENING_PLUS: Set<Status> = new Set([
  "screening",
  "tech",
  "take_home",
  "final",
  "offer",
]);
const TECH_PLUS: Set<Status> = new Set(["tech", "take_home", "final", "offer"]);

export function computeKpis(apps: Application[]): Kpis {
  const today = todayLocal();
  const weekStart = startOfWeek(today);
  const phase = currentPhase(today);

  // How many days into the 3-month plan
  const planStart = parseLocalDate(PHASES[0].start);
  const planEnd = parseLocalDate(PHASES[PHASES.length - 1].end);
  const clampedToday = today > planEnd ? planEnd : today < planStart ? planStart : today;
  const daysElapsedPlan = Math.round(
    (clampedToday.getTime() - planStart.getTime()) / 86400000,
  ) + 1;
  const totalPlanDays = Math.round(
    (planEnd.getTime() - planStart.getTime()) / 86400000,
  ) + 1;
  const expectedByToday = Math.round(
    (FUNNEL_TARGETS.applications * daysElapsedPlan) / totalPlanDays,
  );

  let todayCount = 0;
  let weekCount = 0;
  let outreachWeek = 0;
  const counts: Record<Status, number> = {
    applied: 0,
    screening: 0,
    tech: 0,
    take_home: 0,
    final: 0,
    offer: 0,
    rejected: 0,
    ghosted: 0,
    withdrawn: 0,
  };

  const funnel = {
    applications: 0,
    responses: 0,
    screenings: 0,
    technicals: 0,
    offers: 0,
  };

  for (const app of apps) {
    counts[app.status] = (counts[app.status] ?? 0) + 1;
    funnel.applications += 1;
    if (RESPONDED.has(app.status)) funnel.responses += 1;
    if (SCREENING_PLUS.has(app.status)) funnel.screenings += 1;
    if (TECH_PLUS.has(app.status)) funnel.technicals += 1;
    if (app.status === "offer") funnel.offers += 1;

    const applied = parseLocalDate(app.applied_date);
    if (applied.getTime() === today.getTime()) todayCount += 1;
    if (applied >= weekStart && applied <= today) {
      weekCount += 1;
      if (app.platform && OUTREACH_SOURCES.has(app.platform)) outreachWeek += 1;
    }
  }

  return {
    today: todayCount,
    todayTarget: phase.appsPerDay,
    week: weekCount,
    weekTarget: phase.appsPerDay * 7,
    outreachThisWeek: outreachWeek,
    outreachWeekTarget: phase.outreachPerWeek,
    phase,
    cumulative: funnel.applications,
    cumulativeTarget: phase.cumulativeTarget,
    pace: funnel.applications - expectedByToday,
    expectedByToday,
    funnel,
    counts,
  };
}
