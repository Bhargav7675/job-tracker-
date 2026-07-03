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
      <Card className="h-full">
        <CardHeader className="pb-2">
          <CardTitle>Status Distribution</CardTitle>
          <p className="text-sm text-zinc-500">Breakdown by current status</p>
        </CardHeader>
        <CardContent className="flex h-[320px] items-center justify-center">
          <p className="text-sm text-zinc-500">No application data yet</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">
          Applications by Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={85}
                paddingAngle={3}
                dataKey="count"
                strokeWidth={0}
              >
                {data.map((entry) => (
                  <Cell key={entry.prismaStatus} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "12px",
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
            <span className="text-3xl font-bold text-zinc-100">{total}</span>
            <span className="text-xs text-zinc-500">Total</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {data.map((item) => (
            <div key={item.prismaStatus} className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.fill }}
              />
              <span className="truncate text-xs text-zinc-400">
                {APPLICATION_STATUS_LABELS[item.prismaStatus]}
              </span>
              <span className="ml-auto text-xs font-medium text-zinc-300">
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
