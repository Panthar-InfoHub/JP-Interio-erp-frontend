import type { Metadata } from "next";
import { Suspense } from "react";

import { RequirePermission } from "@/components/common/RequirePermission";
import { ZonalHeadTeamScreen } from "@/components/org-chart/ZonalHeadTeamScreen";

export const metadata: Metadata = { title: "Zonal Head's team" };

// The id comes from the address (useParams) and the table keeps its state there too.
export default function ZonalHeadTeamPage() {
  return (
    <RequirePermission anyOf={["users.view"]}>
      <Suspense>
        <ZonalHeadTeamScreen />
      </Suspense>
    </RequirePermission>
  );
}
