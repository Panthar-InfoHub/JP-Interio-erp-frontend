"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatCount } from "@/lib/format/number";
import { formatDay } from "@/lib/format/istDay";
import type { ScanTrend } from "@/types/dashboard";

const config = {
  scans: { label: "Scans", color: "var(--chart-1)" },
} satisfies ChartConfig;

/** Axis numbers stay short: 950, 12K, 1.2L (Indian style). */
const compact = new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 });

type Point = ScanTrend["points"][number];

/**
 * Scans per India day as one area line (DEC-326). One series, so no legend: the card title
 * names it. 2px line, soft fill, light horizontal guides only; hover / touch shows a
 * crosshair and the day's exact count. Today's point carries a dot. A hidden table gives
 * screen readers the same numbers.
 */
export function ScanTrendChart({ points }: { points: Point[] }) {
  const lastIndex = points.length - 1;

  return (
    <>
      <ChartContainer
        config={config}
        className="aspect-auto h-56 w-full sm:h-64"
        role="img"
        aria-label={`Scans per day from ${formatDay(points[0]?.date ?? "")} to ${formatDay(points[lastIndex]?.date ?? "")}`}
      >
        <AreaChart data={points} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="scan-trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-scans)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--color-scans)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={28}
            interval="preserveStartEnd"
            tickFormatter={(value: string) => formatDay(value)}
          />
          <YAxis
            width={40}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            tickFormatter={(value: number) => compact.format(value)}
          />
          <ChartTooltip
            cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
            content={
              <ChartTooltipContent
                indicator="line"
                labelFormatter={(value) => formatDay(String(value), true)}
                formatter={(value) => (
                  <div className="flex w-full items-center justify-between gap-4">
                    <span className="text-muted-foreground">Scans</span>
                    <span className="font-medium text-foreground tabular-nums">
                      {formatCount(Number(value))}
                    </span>
                  </div>
                )}
              />
            }
          />
          <Area
            dataKey="scans"
            type="monotone"
            stroke="var(--color-scans)"
            strokeWidth={2}
            fill="url(#scan-trend-fill)"
            isAnimationActive={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
            dot={(props: { cx?: number; cy?: number; index?: number }) =>
              props.index === lastIndex && props.cx !== undefined && props.cy !== undefined ? (
                <circle
                  key="today"
                  cx={props.cx}
                  cy={props.cy}
                  r={4}
                  fill="var(--color-scans)"
                  stroke="var(--card)"
                  strokeWidth={2}
                />
              ) : (
                <g key={props.index} />
              )
            }
          />
        </AreaChart>
      </ChartContainer>

      <table className="sr-only">
        <caption>Scans per day</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Scans</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.date}>
              <td>{formatDay(point.date, true)}</td>
              <td>{formatCount(point.scans)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
