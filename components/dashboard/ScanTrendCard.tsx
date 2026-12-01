"use client";

import { Minus, TrendingDown, TrendingUp } from "lucide-react";

import { EmptyState, ErrorState } from "@/components/common/StateMessages";
import { ScanTrendChart } from "@/components/dashboard/ScanTrendChart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TREND_DAYS, useScanTrend } from "@/hooks/dashboard/useDashboard";
import { formatCount } from "@/lib/format/number";
import { cn } from "@/lib/utils";
import type { TrendDays } from "@/types/dashboard";

const percent = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** "+18.4% vs last period", green up / red down, with an icon so colour is never alone. */
function ChangeBadge({ change, days }: { change: number | null; days: TrendDays }) {
  const explain = `Compared with the ${days} days before`;
  if (change === null) {
    return (
      <span
        title={`No scans in the ${days} days before, so there is nothing to compare with`}
        className="inline-flex items-center gap-1 rounded-md border bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground"
      >
        <Minus className="size-3" aria-hidden />— vs last period
      </span>
    );
  }
  const up = change > 0;
  const down = change < 0;
  const Icon = up ? TrendingUp : down ? TrendingDown : Minus;
  const text = `${up ? "+" : down ? "−" : ""}${percent.format(Math.abs(change))}%`;
  return (
    <span
      title={explain}
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold",
        up && "border-success/30 bg-success/10 text-success",
        down && "border-destructive/30 bg-destructive/10 text-destructive",
        !up && !down && "bg-muted text-muted-foreground",
      )}
    >
      <Icon className="size-3" aria-hidden />
      {text} vs last period
    </span>
  );
}

/** 7 Days / 30 Days / 90 Days. */
function RangeSwitch({
  value,
  onChange,
}: {
  value: TrendDays;
  onChange: (days: TrendDays) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Chart range"
      className="inline-flex shrink-0 self-start rounded-lg bg-muted p-1"
    >
      {TREND_DAYS.map((days) => {
        const active = days === value;
        return (
          <button
            key={days}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(days)}
            className={cn(
              "rounded-md px-3 py-1 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
              active
                ? "bg-card font-semibold text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {days} Days
          </button>
        );
      })}
    </div>
  );
}

/**
 * "Scan Volume Trend" (DEC-326): successful scans per India day for the last 7 / 30 / 90
 * days, the total and the change against the days before. Admin: the whole company;
 * Zonal Head: scans made in their zone. Has its own range switch, independent of the
 * page's period.
 */
export function ScanTrendCard({
  days,
  onDaysChange,
  scope,
}: {
  days: TrendDays;
  onDaysChange: (days: TrendDays) => void;
  scope: "company" | "zone";
}) {
  const trend = useScanTrend(days);
  const data = trend.data;

  return (
    <Card aria-label="Scan volume trend">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Scan Volume Trend</CardTitle>
            {data ? <ChangeBadge change={data.changePercent} days={data.days} /> : null}
          </div>
          <CardDescription>
            Successful QR scans per day{scope === "zone" ? " in your zone" : ""}, India time.
          </CardDescription>
        </div>
        <RangeSwitch value={days} onChange={onDaysChange} />
      </CardHeader>

      <CardContent>
        {data ? (
          <div
            className={cn(
              "flex flex-col gap-4 transition-opacity",
              trend.isPlaceholderData && "opacity-60",
            )}
            aria-busy={trend.isFetching}
          >
            <div className="flex items-baseline gap-2 border-t pt-4">
              <span className="text-3xl font-semibold tabular-nums">{formatCount(data.total)}</span>
              <span className="text-sm text-muted-foreground">Total scans in {data.days} days</span>
            </div>
            {data.total > 0 ? (
              <ScanTrendChart points={data.points} />
            ) : (
              <EmptyState
                title={`No scans in the last ${data.days} days`}
                description="The line appears as soon as partners scan JP Interio stickers."
              />
            )}
          </div>
        ) : trend.isError ? (
          <ErrorState error={trend.error} onRetry={() => void trend.refetch()} />
        ) : (
          <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading the chart">
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-56 w-full rounded-lg sm:h-64" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
