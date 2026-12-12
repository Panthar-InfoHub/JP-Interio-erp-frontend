import type { Metadata } from "next";
import { Suspense } from "react";

import { RequirePermission } from "@/components/common/RequirePermission";
import { AddPartnerScreen } from "@/components/partners/onboarding/AddPartnerScreen";

export const metadata: Metadata = { title: "Add partner" };

// Add a partner from the panel (F14, DEC-341, DEC-342). The screen also checks the role
// (Admin / Sub-Admin): ASMs and Sales Executives hold `partners.onboard` for the field app.
// The open onboarding is in the address (`?id=`), read with useSearchParams: hence Suspense.
export default function AddPartnerPage() {
  return (
    <RequirePermission anyOf={["partners.onboard"]}>
      <Suspense>
        <AddPartnerScreen />
      </Suspense>
    </RequirePermission>
  );
}
