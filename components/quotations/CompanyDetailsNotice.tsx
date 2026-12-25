import { TriangleAlert } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** Shown until the company details are filled in: no quotation can be saved without them. */
export function CompanyDetailsNotice({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm",
        className,
      )}
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
      <p>
        Fill in the company details first. They are printed on every quotation, and the state
        decides the kind of GST.{" "}
        <Link
          href="/quotations/company-details"
          className="font-semibold text-primary hover:underline"
        >
          Fill in company details
        </Link>
      </p>
    </div>
  );
}
