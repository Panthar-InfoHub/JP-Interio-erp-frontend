import type { Metadata } from "next";
import { Suspense } from "react";

import { RequirePermission } from "@/components/common/RequirePermission";
import { QuotationsScreen } from "@/components/quotations/QuotationsScreen";

export const metadata: Metadata = { title: "Quotations" };

// The quotations list (F17, DEC-352): the Admin only.
export default function QuotationsPage() {
  return (
    <RequirePermission anyOf={["quotations.manage"]} zoneFree>
      <Suspense>
        <QuotationsScreen />
      </Suspense>
    </RequirePermission>
  );
}
