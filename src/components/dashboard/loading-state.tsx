import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export function StatsCardsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="glass-card">
          <CardContent className="p-4 sm:p-5">
            <Skeleton className="mb-3 h-10 w-10 rounded-xl" />
            <Skeleton className="mb-2 h-3 w-24" />
            <Skeleton className="h-8 w-16" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Card className="glass-card">
      <CardContent className="space-y-3 p-6">
        <Skeleton className="h-6 w-40" />
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-lg" />
        ))}
      </CardContent>
    </Card>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
      <StatsCardsSkeleton />
      <div className="flex flex-col gap-4 xl:flex-row">
        <Skeleton className="h-72 flex-1 rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl xl:w-80" />
      </div>
      <TableSkeleton rows={8} />
    </div>
  );
}
