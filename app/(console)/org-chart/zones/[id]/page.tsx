import type { Metadata } from "next";
import { Suspense } from "react";

import { RequirePermission } from "@/components/common/RequirePermission";
import { ZoneTeamScreen } from "@/components/org-chart/ZoneTeamScreen";

export const metadata: Metadata = { title: "Zone's ASMs" };

// The id comes from the address (useParams) and the table keeps its state there too.
export default function ZoneTeamPage() {
  return (
    <RequirePermission anyOf={["users.view"]}>
      <Suspense>
        <ZoneTeamScreen />
      </Suspense>
    </RequirePermission>
  );
}
