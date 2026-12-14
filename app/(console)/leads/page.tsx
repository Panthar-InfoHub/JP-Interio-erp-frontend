import type { Metadata } from "next";
import { Suspense } from "react";

import { RequirePermission } from "@/components/common/RequirePermission";
import { LeadsScreen } from "@/components/leads/LeadsScreen";

export const metadata: Metadata = { title: "Leads" };

// Sales leads (F15): Admin and every Sub-Admin. The tab and the list's filters live in the
// address (useSearchParams), so the screen sits in Suspense.
export default function LeadsPage() {
  return (
    <RequirePermission anyOf={["leads.view"]} zoneFree>
      <Suspense>
        <LeadsScreen />
      </Suspense>
    </RequirePermission>
  );
}
