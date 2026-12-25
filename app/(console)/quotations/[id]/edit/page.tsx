import type { Metadata } from "next";
import { Suspense } from "react";

import { RequirePermission } from "@/components/common/RequirePermission";
import { EditQuotationScreen } from "@/components/quotations/form/EditQuotationScreen";

export const metadata: Metadata = { title: "Edit quotation" };

// Edit a draft (F17, DEC-352): the Admin only.
export default function EditQuotationPage() {
  return (
    <RequirePermission anyOf={["quotations.manage"]} zoneFree>
      <Suspense>
        <EditQuotationScreen />
      </Suspense>
    </RequirePermission>
  );
}
