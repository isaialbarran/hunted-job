export function KpiCard({
  label,
  value,
  unit,
  target,
  tone,
}: {
  label: string;
  value: number | string;
  unit?: string;
  target?: number | string;
  tone?: "ok" | "warn" | "bad";
}) {
  const toneColor =
    tone === "ok"
      ? "#065F46"
      : tone === "warn"
        ? "#7A5200"
        : tone === "bad"
          ? "#991B1B"
          : undefined;
  return (
    <div className="chip">
      <div className="text-xs text-fg-secondary mb-1">{label}</div>
      <div className="flex items-baseline gap-2">
        <div
          className="text-2xl font-medium tabular-nums"
          style={toneColor ? { color: toneColor } : undefined}
        >
          {value}
        </div>
        {unit ? (
          <div className="text-xs text-fg-secondary">{unit}</div>
        ) : null}
        {target !== undefined ? (
          <div className="text-xs text-fg-tertiary ml-auto">
            / {target}
          </div>
        ) : null}
      </div>
    </div>
  );
}
