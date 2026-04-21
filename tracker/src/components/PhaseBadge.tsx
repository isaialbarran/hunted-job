import { PHASES } from "@/lib/kpis";

export function PhaseBadge({ phase }: { phase: (typeof PHASES)[number] }) {
  return (
    <span
      className="inline-block text-xs font-medium px-3 py-1 rounded-md whitespace-nowrap"
      style={{ background: phase.tone.bg, color: phase.tone.fg }}
    >
      Fase {phase.id}
    </span>
  );
}
