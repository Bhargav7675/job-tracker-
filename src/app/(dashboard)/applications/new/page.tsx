import { ManualApplicationForm } from "@/components/dashboard/manual-application-form";

export default function NewApplicationPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
          Add Application
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Manually track an application Gmail may have missed
        </p>
      </div>
      <ManualApplicationForm />
    </div>
  );
}
