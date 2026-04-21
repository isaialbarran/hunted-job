import type { Status } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/types";

const STATUS_STYLE: Record<Status, { bg: string; fg: string }> = {
  applied: { bg: "#EEEDFE", fg: "#3C3489" },
  screening: { bg: "#E1F5EE", fg: "#085041" },
  tech: { bg: "#FFF3D6", fg: "#7A5200" },
  take_home: { bg: "#FFE8D1", fg: "#8A4500" },
  final: { bg: "#D9EBFE", fg: "#1E3A8A" },
  offer: { bg: "#D1FAE5", fg: "#065F46" },
  rejected: { bg: "#FEE2E2", fg: "#991B1B" },
  ghosted: { bg: "#E5E7EB", fg: "#4B5563" },
  withdrawn: { bg: "#E5E7EB", fg: "#4B5563" },
};

export function StatusBadge({ status }: { status: Status }) {
  const style = STATUS_STYLE[status];
  return (
    <span
      className="inline-block text-xs font-medium px-2.5 py-1 rounded-md whitespace-nowrap"
      style={{ background: style.bg, color: style.fg }}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
