"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APPLICATION_STATUS_LABELS } from "@/types";
import type { ApplicationStatus } from "@prisma/client";

interface StatusDonutChartProps {
  data: {
    prismaStatus: ApplicationStatus;
    count: number;
    fill: string;
  }[];
}

export function StatusDonutChart({ data }: StatusDonutChartProps) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  if (total === 0) {
    return (
      <Card className="h-full w-full xl:w-[380px] xl:shrink-0">
        <CardHeader className="pb-2">
          <CardTitle>Status Distribution</CardTitle>
          <p className="text-sm text-zinc-500">Breakdown by current status</p>
        </CardHeader>
        <CardContent className="flex h-[320px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
              <span className="text-2xl text-zinc-600">—</span>
            </div>
            <p className="text-sm text-zinc-500">No application data yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full w-full xl:w-[380px] xl:shrink-0">
      <CardHeader className="pb-2">
        <CardTitle>Status Distribution</CardTitle>
        <p className="text-sm text-zinc-500">Breakdown by current status</p>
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
                outerRadius={95}
                paddingAngle={4}
                dataKey="count"
                strokeWidth={0}
              >
                {data.map((entry) => (
                  <Cell key={entry.prismaStatus} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0d1117",
                  border: "1px solid rgba(139,92,246,0.25)",
                  borderRadius: "12px",
                  boxShadow: "0 16px 32px rgba(0,0,0,0.5)",
                }}
                formatter={(value, _name, props) => [
                  `${value} applications`,
                  APPLICATION_STATUS_LABELS[
                    props.payload.prismaStatus as ApplicationStatus
                  ],
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold tracking-tight kpi-value">
              {total}
            </span>
            <span className="text-xs text-zinc-500">Total</span>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          {data.map((item) => (
            <div
              key={item.prismaStatus}
              className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/[0.03]"
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white/10"
                style={{ backgroundColor: item.fill }}
              />
              <span className="flex-1 truncate text-xs text-zinc-400">
                {APPLICATION_STATUS_LABELS[item.prismaStatus]}
              </span>
              <span className="text-xs font-semibold tabular-nums text-zinc-300">
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
