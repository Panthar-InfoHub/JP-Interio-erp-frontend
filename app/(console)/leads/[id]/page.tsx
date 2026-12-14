import type { Metadata } from "next";
import { Suspense } from "react";

import { RequirePermission } from "@/components/common/RequirePermission";
import { LeadDetailScreen } from "@/components/leads/detail/LeadDetailScreen";

export const metadata: Metadata = { title: "Lead" };

// One sales lead (F15): Admin and every Sub-Admin. The lead id comes from the address
// (useParams), so the screen sits in Suspense.
export default function LeadPage() {
  return (
    <RequirePermission anyOf={["leads.view"]} zoneFree>
      <Suspense>
        <LeadDetailScreen />
      </Suspense>
    </RequirePermission>
  );
}
