import { FUNNEL_TARGETS } from "@/lib/kpis";

interface FunnelProps {
  funnel: {
    applications: number;
    responses: number;
    screenings: number;
    technicals: number;
    offers: number;
  };
}

const STEPS = [
  { key: "applications" as const, label: "Aplicaciones", target: FUNNEL_TARGETS.applications, sub: "~5/día" },
  { key: "responses" as const, label: "Respuestas", target: FUNNEL_TARGETS.responses, sub: "~14% rate" },
  { key: "screenings" as const, label: "Screenings", target: FUNNEL_TARGETS.screenings, sub: "calls iniciales" },
  { key: "technicals" as const, label: "Técnicas", target: FUNNEL_TARGETS.technicals, sub: "entrevistas" },
  { key: "offers" as const, label: "Ofertas", target: FUNNEL_TARGETS.offers, sub: "para negociar" },
];

export function FunnelView({ funnel }: FunnelProps) {
  return (
    <div className="grid gap-2 grid-cols-2 md:grid-cols-5">
      {STEPS.map((step) => {
        const value = funnel[step.key];
        const pct = step.target ? Math.min(100, Math.round((value / step.target) * 100)) : 0;
        return (
          <div
            key={step.key}
            className="card p-4 text-center relative overflow-hidden"
          >
            <div
              className="absolute bottom-0 left-0 h-0.5"
              style={{
                width: `${pct}%`,
                background: "rgb(var(--text-primary) / 0.5)",
              }}
            />
            <div className="text-[28px] font-medium tabular-nums leading-none">
              {value}
            </div>
            <div className="text-xs text-fg-secondary mt-1">
              {step.label}
            </div>
            <div className="text-[11px] text-fg-tertiary mt-0.5">
              target {step.target} · {step.sub}
            </div>
          </div>
        );
      })}
    </div>
  );
}
