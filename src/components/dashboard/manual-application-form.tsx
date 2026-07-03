"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ApplicationStatus, Resume } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: "APPLIED", label: "Applied" },
  { value: "ASSESSMENT", label: "Assessment" },
  { value: "INTERVIEW", label: "Interview" },
  { value: "OFFER", label: "Offer" },
  { value: "REJECTED", label: "Rejected" },
  { value: "FOLLOW_UP", label: "Follow-up" },
  { value: "NO_RESPONSE", label: "No Response" },
];

export function ManualApplicationForm() {
  const router = useRouter();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    companyName: "",
    jobTitle: "",
    roleId: "",
    latestStatus: "APPLIED" as ApplicationStatus,
    appliedDate: new Date().toISOString().slice(0, 10),
    nextStep: "",
    resumeId: "",
  });

  useEffect(() => {
    fetch("/api/resumes")
      .then((res) => res.json())
      .then((data: Resume[]) => {
        setResumes(data);
        const defaultResume = data.find((r) => r.isDefault);
        if (defaultResume) {
          setForm((f) => ({ ...f, resumeId: defaultResume.id }));
        }
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          resumeId: form.resumeId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create");
      router.push(`/applications/${data.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add Application Manually</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Company *">
            <Input
              required
              value={form.companyName}
              onChange={(e) =>
                setForm({ ...form, companyName: e.target.value })
              }
              placeholder="Amazon"
            />
          </Field>
          <Field label="Role">
            <Input
              value={form.jobTitle}
              onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
              placeholder="Software Engineer"
            />
          </Field>
          <Field label="Role ID">
            <Input
              value={form.roleId}
              onChange={(e) => setForm({ ...form, roleId: e.target.value })}
              placeholder="REQ-12345"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Status">
              <select
                className="flex h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-zinc-200"
                value={form.latestStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    latestStatus: e.target.value as ApplicationStatus,
                  })
                }
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Applied Date">
              <Input
                type="date"
                value={form.appliedDate}
                onChange={(e) =>
                  setForm({ ...form, appliedDate: e.target.value })
                }
              />
            </Field>
          </div>
          <Field label="Resume">
            <select
              className="flex h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-zinc-200"
              value={form.resumeId}
              onChange={(e) => setForm({ ...form, resumeId: e.target.value })}
            >
              <option value="">Use default resume</option>
              {resumes.map((resume) => (
                <option key={resume.id} value={resume.id}>
                  {resume.name}
                  {resume.isDefault ? " (Default)" : ""}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Next Step">
            <Input
              value={form.nextStep}
              onChange={(e) => setForm({ ...form, nextStep: e.target.value })}
              placeholder="Complete assessment by Friday"
            />
          </Field>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <div className="flex gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Application"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-zinc-500">
        {label}
      </label>
      {children}
    </div>
  );
}
