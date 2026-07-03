"use client";

import { useEffect, useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { CalendarEvent } from "@/lib/calendar-events";
import { cn } from "@/lib/utils";

const TYPE_STYLES: Record<CalendarEvent["type"], string> = {
  applied: "bg-violet-500",
  deadline: "bg-amber-500",
  interview: "bg-emerald-500",
};

interface CalendarViewProps {
  events: CalendarEvent[];
}

export function CalendarView({ events }: CalendarViewProps) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState<Date | null>(new Date());

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month));
    const end = endOfWeek(endOfMonth(month));
    return eachDayOfInterval({ start, end });
  }, [month]);

  const eventsForDay = (day: Date) =>
    events.filter((e) => isSameDay(new Date(e.date), day));

  const selectedEvents = selected ? eventsForDay(selected) : [];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="glass-card lg:col-span-2">
        <CardContent className="p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-zinc-100">
              {format(month, "MMMM yyyy")}
            </h3>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMonth((m) => subMonths(m, 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setMonth(startOfMonth(new Date()));
                  setSelected(new Date());
                }}
              >
                Today
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMonth((m) => addMonths(m, 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium uppercase tracking-wider text-zinc-600">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-2">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day) => {
              const dayEvents = eventsForDay(day);
              const inMonth = isSameMonth(day, month);
              const isSelected = selected && isSameDay(day, selected);

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => setSelected(day)}
                  className={cn(
                    "relative flex min-h-[52px] flex-col items-center rounded-lg p-1.5 text-sm transition-colors sm:min-h-[64px]",
                    inMonth ? "text-zinc-300" : "text-zinc-700",
                    isSelected && "bg-violet-500/20 ring-1 ring-violet-500/40",
                    !isSelected && "hover:bg-white/[0.04]"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium",
                      isToday(day) && "bg-violet-600 text-white"
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  <div className="mt-1 flex gap-0.5">
                    {dayEvents.slice(0, 3).map((e) => (
                      <span
                        key={e.id}
                        className={cn("h-1 w-1 rounded-full", TYPE_STYLES[e.type])}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-4 text-xs text-zinc-500">
            {(
              Object.entries(TYPE_STYLES) as [CalendarEvent["type"], string][]
            ).map(([type, color]) => (
              <span key={type} className="flex items-center gap-1.5 capitalize">
                <span className={cn("h-2 w-2 rounded-full", color)} />
                {type}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardContent className="p-4 sm:p-6">
          <h3 className="mb-4 text-sm font-semibold text-zinc-200">
            {selected ? format(selected, "EEEE, MMM d") : "Select a day"}
          </h3>
          {selectedEvents.length === 0 ? (
            <p className="text-sm text-zinc-500">No events on this day</p>
          ) : (
            <ul className="space-y-3">
              {selectedEvents.map((event) => (
                <li
                  key={event.id}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 animate-fade-in"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        TYPE_STYLES[event.type]
                      )}
                    />
                    <p className="text-sm font-medium text-zinc-200">
                      {event.company}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">{event.title}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
