"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

import { dashboardApi } from "@/lib/api/dashboard.api";
import { queryKeys } from "@/lib/query/queryKeys";
import type { AsmRanking, DashboardPeriodKey, TrendDays } from "@/types/dashboard";

const PERIODS: readonly DashboardPeriodKey[] = ["today", "month", "all"];
const RANKINGS: readonly AsmRanking[] = ["points", "scans", "newPartners"];
export const TREND_DAYS: readonly TrendDays[] = [7, 30, 90];
const DEFAULT_TREND_DAYS: TrendDays = 30;

/**
 * Period, ASM ranking and the scan chart's range, kept in the page address (DEC-236,
 * DEC-326): `?period=today&rank=scans&trend=7`. Defaults (this month, by points, 30 days)
 * are left out of the address.
 * Uses useSearchParams: the page needs a <Suspense> boundary.
 */
export function useDashboardParams() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const rawPeriod = searchParams.get("period") as DashboardPeriodKey | null;
  const rawRank = searchParams.get("rank") as AsmRanking | null;
  const period: DashboardPeriodKey = rawPeriod && PERIODS.includes(rawPeriod) ? rawPeriod : "month";
  const rankAsmsBy: AsmRanking = rawRank && RANKINGS.includes(rawRank) ? rawRank : "points";
  const rawTrend = Number(searchParams.get("trend")) as TrendDays;
  const trendDays: TrendDays = TREND_DAYS.includes(rawTrend) ? rawTrend : DEFAULT_TREND_DAYS;

  const update = useCallback(
    (key: "period" | "rank" | "trend", value: string, fallback: string) => {
      const next = new URLSearchParams(searchParams.toString());
      if (value === fallback) next.delete(key);
      else next.set(key, value);
      const text = next.toString();
      router.replace(text ? `${pathname}?${text}` : pathname, { scroll: false });
    },
    [searchParams, router, pathname],
  );

  return {
    period,
    rankAsmsBy,
    setPeriod: (value: DashboardPeriodKey) => update("period", value, "month"),
    setRankAsmsBy: (value: AsmRanking) => update("rank", value, "points"),
    trendDays,
    setTrendDays: (value: TrendDays) => update("trend", String(value), String(DEFAULT_TREND_DAYS)),
  };
}

/**
 * The scan chart's numbers (DEC-326), Admin and Zonal Head only. Same rules as the
 * dashboard: on open and on "Refresh" (the key is under the `dashboard` root); switching
 * the range keeps the old line on screen (dimmed) until the new one arrives.
 */
export function useScanTrend(days: TrendDays, enabled = true) {
  return useQuery({
    queryKey: queryKeys.dashboard.scanTrend(days),
    queryFn: () => dashboardApi.scanTrend(days),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/**
 * The dashboard numbers. Loaded when the page opens and on "Refresh" only (DEC-236):
 * no polling, no refetch on window focus. Switching period keeps the old numbers on
 * screen (dimmed) until the new ones arrive.
 */
export function useDashboard(period: DashboardPeriodKey, rankAsmsBy: AsmRanking) {
  return useQuery({
    queryKey: queryKeys.dashboard.view(period, rankAsmsBy),
    queryFn: () => dashboardApi.get({ period, rankAsmsBy }),
    placeholderData: keepPreviousData,
  });
}
