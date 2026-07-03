import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "lucide-react";

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-zinc-100">Calendar</h2>
        <p className="text-sm text-zinc-500">
          Upcoming interviews and deadlines
        </p>
      </div>
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Calendar className="mb-4 h-12 w-12 text-zinc-600" />
          <p className="font-medium text-zinc-300">No upcoming events</p>
          <p className="mt-1 text-sm text-zinc-500">
            Interview dates and assessment deadlines will appear here
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
