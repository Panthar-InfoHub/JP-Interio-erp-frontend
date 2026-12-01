import { apiClient } from "@/lib/api/client";
import type { ApiSuccess } from "@/types/api-response";
import type {
  AsmRanking,
  Dashboard,
  DashboardPeriodKey,
  ScanTrend,
  TrendDays,
} from "@/types/dashboard";

export const dashboardApi = {
  /** `GET /dashboard`: one address; the server picks the cards for who is asking (DEC-220). */
  get: async (params: { period: DashboardPeriodKey; rankAsmsBy: AsmRanking }) =>
    (await apiClient.get<ApiSuccess<Dashboard>>("/dashboard", { params })).data.data,

  /** `GET /dashboard/scan-trend`: scans per India day, Admin and Zonal Head (DEC-326). */
  scanTrend: async (days: TrendDays) =>
    (
      await apiClient.get<ApiSuccess<ScanTrend>>("/dashboard/scan-trend", {
        params: { days: String(days) },
      })
    ).data.data,
};
