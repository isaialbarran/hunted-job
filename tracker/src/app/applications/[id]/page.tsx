import { notFound } from "next/navigation";
import {
  deleteApplication,
  getApplication,
  updateApplication,
} from "@/lib/actions";
import { ApplicationForm } from "@/components/ApplicationForm";

export const dynamic = "force-dynamic";

export default async function EditApplicationPage({
  params,
}: {
  params: { id: string };
}) {
  const app = await getApplication(params.id);
  if (!app) notFound();

  async function save(fd: FormData) {
    "use server";
    await updateApplication(params.id, fd);
  }

  async function del(_fd: FormData) {
    "use server";
    await deleteApplication(params.id);
  }

  return (
    <main className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">
          {app.company} · {app.role}
        </h1>
        <p className="text-sm text-fg-secondary">
          Created {new Date(app.created_at).toLocaleDateString()} · Updated{" "}
          {new Date(app.updated_at).toLocaleDateString()}
        </p>
      </div>
      <ApplicationForm
        initial={app}
        action={save}
        deleteAction={del}
      />
    </main>
  );
}
