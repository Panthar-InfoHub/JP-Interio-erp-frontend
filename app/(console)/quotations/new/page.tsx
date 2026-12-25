import type { Metadata } from "next";
import { Suspense } from "react";

import { RequirePermission } from "@/components/common/RequirePermission";
import { NewQuotationScreen } from "@/components/quotations/form/NewQuotationScreen";

export const metadata: Metadata = { title: "New quotation" };

// Make or duplicate a quotation (F17, DEC-352): the Admin only.
export default function NewQuotationPage() {
  return (
    <RequirePermission anyOf={["quotations.manage"]} zoneFree>
      <Suspense>
        <NewQuotationScreen />
      </Suspense>
    </RequirePermission>
  );
}
