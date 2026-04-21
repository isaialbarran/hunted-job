"use client";

import { useTransition } from "react";
import { updateStatus } from "@/lib/actions";
import { STATUS_LABEL, STATUS_ORDER, type Status } from "@/lib/types";

export function StatusSelect({
  id,
  status,
}: {
  id: string;
  status: Status;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <select
      defaultValue={status}
      disabled={pending}
      onChange={(e) => {
        const next = e.target.value;
        startTransition(async () => {
          await updateStatus(id, next);
        });
      }}
      style={{ minWidth: 130 }}
    >
      {STATUS_ORDER.map((s) => (
        <option key={s} value={s}>
          {STATUS_LABEL[s]}
        </option>
      ))}
    </select>
  );
}
