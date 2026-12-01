import type { Metadata } from "next";
import { Suspense } from "react";

import { RequirePermission } from "@/components/common/RequirePermission";
import { AsmTeamScreen } from "@/components/org-chart/AsmTeamScreen";

export const metadata: Metadata = { title: "ASM's team" };

// The id comes from the address (useParams) and the table keeps its state there too.
export default function AsmTeamPage() {
  return (
    <RequirePermission anyOf={["users.view"]}>
      <Suspense>
        <AsmTeamScreen />
      </Suspense>
    </RequirePermission>
  );
}
