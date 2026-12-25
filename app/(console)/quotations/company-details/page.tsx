import type { Metadata } from "next";
import { Suspense } from "react";

import { RequirePermission } from "@/components/common/RequirePermission";
import { CompanyDetailsScreen } from "@/components/quotations/CompanyDetailsScreen";

export const metadata: Metadata = { title: "Company details" };

// JP Interio's details on quotations (F17, DEC-352): the Admin only.
export default function CompanyDetailsPage() {
  return (
    <RequirePermission anyOf={["quotations.manage"]} zoneFree>
      <Suspense>
        <CompanyDetailsScreen />
      </Suspense>
    </RequirePermission>
  );
}
