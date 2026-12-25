import type { Metadata } from "next";
import { Suspense } from "react";

import { RequirePermission } from "@/components/common/RequirePermission";
import { QuotationDetailScreen } from "@/components/quotations/detail/QuotationDetailScreen";

export const metadata: Metadata = { title: "Quotation" };

// One quotation (F17, DEC-352): the Admin only.
export default function QuotationPage() {
  return (
    <RequirePermission anyOf={["quotations.manage"]} zoneFree>
      <Suspense>
        <QuotationDetailScreen />
      </Suspense>
    </RequirePermission>
  );
}
