"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Resume } from "@prisma/client";
import { FileText, Pencil, Star, Trash2, Upload, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/dashboard/empty-state";

export function ResumeUploadForm({ resumes }: { resumes: Resume[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [settingDefault, setSettingDefault] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const setAsDefault = async (resumeId: string) => {
    setSettingDefault(resumeId);
    try {
      await fetch(`/api/resumes/${resumeId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDefault: true }),
      });
      router.refresh();
    } finally {
      setSettingDefault(null);
    }
  };

  const startRename = (resume: Resume) => {
    setRenamingId(resume.id);
    setRenameValue(resume.name);
    setConfirmDeleteId(null);
  };

  const cancelRename = () => {
    setRenamingId(null);
    setRenameValue("");
  };

  const saveRename = async (resumeId: string) => {
    const trimmed = renameValue.trim();
    if (!trimmed) return;

    try {
      const res = await fetch(`/api/resumes/${resumeId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Rename failed");
      }
      cancelRename();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Rename failed");
    }
  };

  const deleteResume = async (resumeId: string) => {
    setDeletingId(resumeId);
    try {
      const res = await fetch(`/api/resumes/${resumeId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Delete failed");
      }
      setConfirmDeleteId(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError("Please select a file");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("name", name || file.name.replace(/\.[^.]+$/, ""));
      formData.append("isDefault", String(isDefault));

      const res = await fetch("/api/resumes", {
        method: "POST",
        body: formData,
      });

      const raw = await res.text();
      let data: { error?: string } = {};
      if (raw) {
        try {
          data = JSON.parse(raw) as { error?: string };
        } catch {
          throw new Error(
            res.ok
              ? "Upload succeeded but response was invalid"
              : "Upload failed — server error. Try again or contact support."
          );
        }
      }

      if (!res.ok) {
        throw new Error(data.error ?? "Upload failed");
      }

      setName("");
      setIsDefault(false);
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base">Upload Resume</CardTitle>
          <CardDescription>
            Upload PDF or Word documents to track which resume you used for each
            application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-500">
                Resume name
              </label>
              <Input
                placeholder="e.g. Software Engineer Resume"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-500">
                File (PDF or Word)
              </label>
              <Input
                ref={fileRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-zinc-400">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="rounded border-white/20 bg-white/5"
              />
              Set as default resume
            </label>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <Button type="submit" disabled={uploading}>
              <Upload className="h-4 w-4" />
              {uploading ? "Uploading..." : "Upload Resume"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base">Your Resumes</CardTitle>
        </CardHeader>
        <CardContent>
          {resumes.length === 0 ? (
            <EmptyState
              title="No resumes yet"
              description="Upload your first resume to start tracking which version you used for each application."
            />
          ) : (
            <div className="space-y-3">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-500/10">
                        <FileText className="h-5 w-5 text-violet-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        {renamingId === resume.id ? (
                          <div className="flex items-center gap-2">
                            <Input
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              className="h-8 text-sm"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveRename(resume.id);
                                if (e.key === "Escape") cancelRename();
                              }}
                            />
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 shrink-0 text-emerald-400"
                              onClick={() => saveRename(resume.id)}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 shrink-0"
                              onClick={cancelRename}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <p className="truncate font-medium text-zinc-200">
                              {resume.name}
                            </p>
                            {resume.isDefault && (
                              <Badge variant="secondary" className="gap-1 shrink-0">
                                <Star className="h-3 w-3" />
                                Default
                              </Badge>
                            )}
                          </div>
                        )}
                        <p className="text-xs text-zinc-500">
                          {resume.fileName} · {(resume.fileSize / 1024).toFixed(0)} KB
                        </p>
                      </div>
                    </div>

                    {renamingId !== resume.id && (
                      <div className="flex shrink-0 items-center gap-1">
                        {!resume.isDefault && (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={settingDefault === resume.id}
                            onClick={() => setAsDefault(resume.id)}
                            className="hidden text-xs sm:inline-flex"
                          >
                            {settingDefault === resume.id ? "..." : "Default"}
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-zinc-400 hover:text-zinc-200"
                          onClick={() => startRename(resume)}
                          title="Rename"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-zinc-400 hover:text-red-400"
                          onClick={() =>
                            setConfirmDeleteId(
                              confirmDeleteId === resume.id ? null : resume.id
                            )
                          }
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>

                  {confirmDeleteId === resume.id && (
                    <div className="mt-3 flex items-center justify-between rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2">
                      <p className="text-xs text-red-300">
                        Delete this resume? Linked applications will be unassigned.
                      </p>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={deletingId === resume.id}
                          onClick={() => deleteResume(resume.id)}
                        >
                          {deletingId === resume.id ? "Deleting..." : "Delete"}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
