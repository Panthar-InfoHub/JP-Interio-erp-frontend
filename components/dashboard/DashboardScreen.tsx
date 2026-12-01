"use client";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";

import { ErrorState } from "@/components/common/StateMessages";
import { PeriodSwitch } from "@/components/dashboard/PeriodSwitch";
import {
  AdminDashboardView,
  SubAdminDashboardView,
  ZonalHeadDashboardView,
} from "@/components/dashboard/views";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard, useDashboardParams, useScanTrend } from "@/hooks/dashboard/useDashboard";
import { formatDateTime } from "@/lib/format/date";
import { queryKeys } from "@/lib/query/queryKeys";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-busy="true" aria-label="Loading the dashboard">
      {[0, 1, 2].map((section) => (
        <div key={section} className="flex flex-col gap-3">
          <Skeleton className="h-5 w-32" />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((card) => (
              <Skeleton key={card} className="h-24 rounded-xl" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * The home page for every web role. One call (`GET /dashboard`); the server sends the
 * cards for this person (Admin: company, Sub-Admin: their areas, Zonal Head: their zone).
 */
export function DashboardScreen() {
  const name = useAuthStore((state) => state.user?.name);
  const { period, rankAsmsBy, setPeriod, setRankAsmsBy, trendDays, setTrendDays } =
    useDashboardParams();
  const dashboard = useDashboard(period, rankAsmsBy);
  const data = dashboard.data;
  // Start the scan chart's request together with the cards (no waterfall); only the
  // Admin and a Zonal Head with a zone get the chart (DEC-326). The card reads the same cache.
  const getsTrend = useAuthStore(
    (state) =>
      state.user?.role.key === "admin" ||
      (state.user?.role.key === "zonal_head" && Boolean(state.user.zone)),
  );
  useScanTrend(trendDays, getsTrend);
  const queryClient = useQueryClient();
  // Refresh reloads everything on the page: the cards and the scan chart (DEC-236, DEC-326).
  const refreshing = useIsFetching({ queryKey: queryKeys.dashboard.all }) > 0;
  const refresh = () =>
    void queryClient.refetchQueries({ queryKey: queryKeys.dashboard.all, type: "active" });

  const header = (
    <PageHeader
      title={name ? `Welcome, ${name}` : "Dashboard"}
      description={
        data ? `Numbers as of ${formatDateTime(data.period.to)}` : "Your numbers at a glance."
      }
      actions={
        <>
          <PeriodSwitch value={period} onChange={setPeriod} />
          <Button
            variant="outline"
            onClick={refresh}
            disabled={refreshing}
            aria-label="Refresh the numbers"
          >
            <RefreshCw data-icon="inline-start" className={cn(refreshing && "animate-spin")} />
            Refresh
          </Button>
        </>
      }
    />
  );

  if (!data) {
    return (
      <>
        {header}
        {dashboard.isError ? (
          <div className="rounded-xl border bg-card shadow-sm">
            <ErrorState error={dashboard.error} onRetry={() => void dashboard.refetch()} />
          </div>
        ) : (
          <DashboardSkeleton />
        )}
      </>
    );
  }

  const rankProps = { rankAsmsBy, onRankChange: setRankAsmsBy };
  const trendProps = { trendDays, onTrendDaysChange: setTrendDays };

  return (
    <>
      {header}
      <div
        className={cn("transition-opacity", dashboard.isPlaceholderData && "opacity-60")}
        aria-busy={dashboard.isFetching}
      >
        {data.role === "admin" ? (
          <AdminDashboardView data={data} {...rankProps} {...trendProps} />
        ) : data.role === "sub_admin" ? (
          <SubAdminDashboardView data={data} />
        ) : data.role === "zonal_head" ? (
          <ZonalHeadDashboardView data={data} {...rankProps} {...trendProps} />
        ) : null}
      </div>
    </>
  );
}
