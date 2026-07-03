"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APPLICATION_STATUS_LABELS } from "@/types";
import type { ApplicationStatus } from "@prisma/client";
import { cn } from "@/lib/utils";

interface StatusDonutChartProps {
  data: {
    prismaStatus: ApplicationStatus;
    count: number;
    percent: number;
    fill: string;
  }[];
}

export function StatusDonutChart({ data }: StatusDonutChartProps) {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  const total = data.reduce((sum, item) => sum + item.count, 0);
  const activeItem = activeIndex != null ? data[activeIndex] : null;

  const goToStatus = (status: ApplicationStatus) => {
    router.push(`/applications?status=${status}`);
  };

  if (total === 0) {
    return (
      <Card className="glass-card h-full w-full xl:w-[380px] xl:shrink-0">
        <CardHeader className="pb-2">
          <CardTitle>Application Status</CardTitle>
          <p className="text-sm text-zinc-500">Your pipeline at a glance</p>
        </CardHeader>
        <CardContent className="flex h-[320px] items-center justify-center">
          <p className="text-sm text-zinc-500">No application data yet</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "glass-card h-full w-full xl:w-[380px] xl:shrink-0 chart-enter",
        mounted && "chart-enter-active"
      )}
    >
      <CardHeader className="pb-2">
        <CardTitle>Application Status</CardTitle>
        <p className="text-sm text-zinc-500">
          {activeItem
            ? `${APPLICATION_STATUS_LABELS[activeItem.prismaStatus]} · ${activeItem.percent}%`
            : "Hover or click a segment"}
        </p>
      </CardHeader>
      <CardContent>
        <div className="relative mx-auto h-[220px] w-full max-w-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={68}
                outerRadius={activeIndex != null ? 100 : 95}
                paddingAngle={3}
                dataKey="count"
                strokeWidth={0}
                isAnimationActive
                animationDuration={900}
                animationEasing="ease-out"
                onMouseEnter={(_, index) => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
                onClick={(_, index) => goToStatus(data[index].prismaStatus)}
                style={{ cursor: "pointer" }}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.prismaStatus}
                    fill={entry.fill}
                    opacity={
                      activeIndex === null || activeIndex === index ? 1 : 0.3
                    }
                    style={{ transition: "opacity 0.2s ease" }}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0d1117",
                  border: "1px solid rgba(139,92,246,0.25)",
                  borderRadius: "12px",
                }}
                formatter={(value, _name, props) => {
                  const p = props.payload as { percent: number };
                  return [
                    `${value} (${p.percent}%)`,
                    APPLICATION_STATUS_LABELS[
                      props.payload.prismaStatus as ApplicationStatus
                    ],
                  ];
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold tracking-tight kpi-value">
              {activeItem ? activeItem.count : total}
            </span>
            <span className="text-xs text-zinc-500">
              {activeItem
                ? `${activeItem.percent}%`
                : "Total"}
            </span>
          </div>
        </div>

        <div className="mt-5 space-y-1.5">
          {data.map((item, index) => (
            <button
              key={item.prismaStatus}
              type="button"
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              onClick={() => goToStatus(item.prismaStatus)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors",
                activeIndex === index
                  ? "bg-violet-500/10 ring-1 ring-violet-500/20"
                  : "hover:bg-white/[0.03]"
              )}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.fill }}
              />
              <span className="flex-1 truncate text-xs text-zinc-400">
                {APPLICATION_STATUS_LABELS[item.prismaStatus]}
              </span>
              <div className="flex items-center gap-2">
                <div className="hidden h-1 w-16 overflow-hidden rounded-full bg-white/10 sm:block">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${item.percent}%`,
                      backgroundColor: item.fill,
                    }}
                  />
                </div>
                <span className="w-8 text-right text-xs font-semibold tabular-nums text-zinc-300">
                  {item.percent}%
                </span>
                <span className="w-6 text-right text-[10px] tabular-nums text-zinc-600">
                  {item.count}
                </span>
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
