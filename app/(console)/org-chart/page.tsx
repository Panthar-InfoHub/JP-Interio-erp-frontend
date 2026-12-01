import type { Metadata } from "next";
import { Suspense } from "react";

import { RequirePermission } from "@/components/common/RequirePermission";
import { OrgChartScreen } from "@/components/org-chart/OrgChartScreen";

export const metadata: Metadata = { title: "Org chart" };

// The table keeps its search and page in the address (useSearchParams), so it sits in Suspense.
export default function OrgChartPage() {
  return (
    <RequirePermission anyOf={["users.view"]}>
      <Suspense>
        <OrgChartScreen />
      </Suspense>
    </RequirePermission>
  );
}
