import Link from "next/link";
import type { Application } from "@/lib/types";
import { PLATFORMS, STATUS_LABEL, STATUS_ORDER } from "@/lib/types";

interface Props {
  action: (fd: FormData) => void | Promise<void>;
  initial?: Application | null;
  deleteAction?: (fd: FormData) => void | Promise<void>;
}

export function ApplicationForm({ action, initial, deleteAction }: Props) {
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form action={action} className="space-y-6">
      <Section title="Basics">
        <Row>
          <Field label="Empresa *">
            <input
              name="company"
              type="text"
              required
              defaultValue={initial?.company ?? ""}
            />
          </Field>
          <Field label="Rol *">
            <input
              name="role"
              type="text"
              required
              placeholder="Senior Frontend Engineer"
              defaultValue={initial?.role ?? ""}
            />
          </Field>
        </Row>
        <Row>
          <Field label="Plataforma">
            <select
              name="platform"
              defaultValue={initial?.platform ?? ""}
            >
              <option value="">—</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Job URL">
            <input
              name="job_url"
              type="url"
              placeholder="https://…"
              defaultValue={initial?.job_url ?? ""}
            />
          </Field>
          <Field label="CV usado">
            <input
              name="cv_version"
              type="text"
              placeholder="e.g. senior-frontend-v3"
              defaultValue={initial?.cv_version ?? ""}
            />
          </Field>
        </Row>
        <Row>
          <Field label="Fecha aplicación">
            <input
              name="applied_date"
              type="date"
              defaultValue={initial?.applied_date ?? today}
            />
          </Field>
          <Field label="Status">
            <select name="status" defaultValue={initial?.status ?? "applied"}>
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </Field>
        </Row>
      </Section>

      <Section title="Requisitos & match">
        <Row>
          <Field label="Stack requerido (coma separado)">
            <input
              name="required_stack"
              type="text"
              placeholder="react, nextjs, typescript, graphql"
              defaultValue={(initial?.required_stack ?? []).join(", ")}
            />
          </Field>
          <Field label="Seniority">
            <select
              name="seniority"
              defaultValue={initial?.seniority ?? ""}
            >
              <option value="">—</option>
              <option value="mid">Mid</option>
              <option value="senior">Senior</option>
              <option value="staff">Staff</option>
              <option value="principal">Principal</option>
              <option value="lead">Lead / EM</option>
            </select>
          </Field>
          <Field label="Match score (0–10)">
            <input
              name="match_score"
              type="number"
              min={0}
              max={10}
              step={1}
              defaultValue={initial?.match_score ?? ""}
            />
          </Field>
        </Row>
        <Row>
          <Field label="Red flags" full>
            <input
              name="red_flags"
              type="text"
              placeholder="e.g. no remote full EU, salary opaque, recent layoffs"
              defaultValue={initial?.red_flags ?? ""}
            />
          </Field>
        </Row>
      </Section>

      <Section title="Compensación & ubicación">
        <Row>
          <Field label="Salary min">
            <input
              name="salary_min"
              type="number"
              min={0}
              step={1000}
              defaultValue={initial?.salary_min ?? ""}
            />
          </Field>
          <Field label="Salary max">
            <input
              name="salary_max"
              type="number"
              min={0}
              step={1000}
              defaultValue={initial?.salary_max ?? ""}
            />
          </Field>
          <Field label="Currency">
            <select
              name="currency"
              defaultValue={initial?.currency ?? "EUR"}
            >
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
              <option value="PLN">PLN</option>
              <option value="CHF">CHF</option>
            </select>
          </Field>
        </Row>
        <Row>
          <Field label="Remote policy">
            <select
              name="remote_policy"
              defaultValue={initial?.remote_policy ?? ""}
            >
              <option value="">—</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site</option>
            </select>
          </Field>
          <Field label="Timezone">
            <input
              name="timezone"
              type="text"
              placeholder="CET, UTC±2"
              defaultValue={initial?.timezone ?? ""}
            />
          </Field>
          <Field label="Remote EU">
            <label className="inline-flex items-center gap-2 mt-2 text-sm text-fg-primary">
              <input
                name="remote_eu"
                type="checkbox"
                defaultChecked={initial?.remote_eu ?? false}
                style={{ width: "auto" }}
              />
              Full EU remote OK
            </label>
          </Field>
        </Row>
      </Section>

      <Section title="Seguimiento">
        <Row>
          <Field label="Next action">
            <input
              name="next_action"
              type="text"
              placeholder="Follow-up email, prep system design, send cover letter…"
              defaultValue={initial?.next_action ?? ""}
            />
          </Field>
          <Field label="Next action date">
            <input
              name="next_action_date"
              type="date"
              defaultValue={initial?.next_action_date ?? ""}
            />
          </Field>
        </Row>
        <Row>
          <Field label="Notas" full>
            <textarea
              name="notes"
              placeholder="Recruiter name, interview feedback, process details…"
              defaultValue={initial?.notes ?? ""}
            />
          </Field>
        </Row>
      </Section>

      <div className="flex items-center justify-between pt-2">
        <Link href="/applications" className="btn btn-secondary">
          Cancel
        </Link>
        <div className="flex gap-2">
          {deleteAction && initial ? (
            <button
              type="submit"
              formAction={deleteAction}
              className="btn btn-danger"
              formNoValidate
            >
              Delete
            </button>
          ) : null}
          <button type="submit" className="btn">
            {initial ? "Save" : "Create"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card p-5">
      <h2 className="text-sm font-medium mb-4">{title}</h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-3 md:grid-cols-3 items-start">{children}</div>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={full ? "md:col-span-3" : ""}>
      <label>{label}</label>
      {children}
    </div>
  );
}
