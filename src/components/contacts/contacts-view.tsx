"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { formatDate } from "@/lib/utils";

interface Contact {
  email: string;
  name: string;
  company: string;
  applicationId: string;
  lastContact: string;
  count: number;
}

export function ContactsView() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/contacts")
      .then((r) => r.json())
      .then((data) => setContacts(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-white/5" />
        ))}
      </div>
    );
  }

  if (contacts.length === 0) {
    return (
      <EmptyState
        title="No contacts yet"
        description="Recruiter and hiring contacts are extracted from your application emails after sync."
      />
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {contacts.map((contact) => (
        <Card key={contact.email} className="card-hover glass-card">
          <CardContent className="flex items-start gap-3 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 ring-1 ring-violet-500/25">
              <Users className="h-4 w-4 text-violet-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-zinc-200">{contact.name}</p>
              <p className="truncate text-xs text-zinc-500">{contact.company}</p>
              <a
                href={`mailto:${contact.email}`}
                className="mt-1 flex items-center gap-1 truncate text-xs text-violet-400 hover:underline"
              >
                <Mail className="h-3 w-3 shrink-0" />
                {contact.email}
              </a>
              <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-600">
                <span>{contact.count} emails</span>
                <span>Last {formatDate(contact.lastContact)}</span>
              </div>
            </div>
            <Link
              href={`/applications/${contact.applicationId}`}
              className="shrink-0 text-xs text-zinc-500 hover:text-violet-400"
            >
              View
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
