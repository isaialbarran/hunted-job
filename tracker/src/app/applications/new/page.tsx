import { createApplication } from "@/lib/actions";
import { ApplicationForm } from "@/components/ApplicationForm";

export default function NewApplicationPage() {
  return (
    <main className="space-y-4">
      <h1 className="text-xl font-semibold">New application</h1>
      <ApplicationForm action={createApplication} />
    </main>
  );
}
