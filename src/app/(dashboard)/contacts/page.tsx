import { Card, CardContent } from "@/components/ui/card";
import { Users } from "lucide-react";

export default function ContactsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-zinc-100">Contacts</h2>
        <p className="text-sm text-zinc-500">
          Recruiters and hiring managers from your applications
        </p>
      </div>
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Users className="mb-4 h-12 w-12 text-zinc-600" />
          <p className="font-medium text-zinc-300">No contacts yet</p>
          <p className="mt-1 text-sm text-zinc-500">
            Recruiter contacts will be extracted from your emails automatically
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
