"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Resume } from "@prisma/client";
import { Button } from "@/components/ui/button";

interface ResumeSelectorProps {
  applicationId: string;
  resumes: Resume[];
  currentResumeId: string | null;
}

export function ResumeSelector({
  applicationId,
  resumes,
  currentResumeId,
}: ResumeSelectorProps) {
  const router = useRouter();
  const defaultId =
    resumes.find((r) => r.isDefault)?.id ?? currentResumeId ?? "";
  const [selected, setSelected] = useState(currentResumeId ?? defaultId);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId: selected || null }),
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  if (resumes.length === 0) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-zinc-500">No resumes uploaded yet.</p>
        <Button variant="outline" size="sm" asChild>
          <a href="/resumes">Upload a resume</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <select
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
        className="flex h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-zinc-200"
      >
        <option value="">No resume selected</option>
        {resumes.map((resume) => (
          <option key={resume.id} value={resume.id}>
            {resume.name}
            {resume.isDefault ? " (Default)" : ""}
          </option>
        ))}
      </select>
      <Button
        size="sm"
        onClick={handleSave}
        disabled={saving || selected === (currentResumeId ?? "")}
      >
        {saving ? "Saving..." : "Save"}
      </Button>
    </div>
  );
}
