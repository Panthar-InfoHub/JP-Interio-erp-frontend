"use client";

import { useDeferredValue, useState } from "react";

import { PickerDialog } from "@/components/quotations/form/PickerList";
import { useQuotationPartnerSearch } from "@/hooks/quotations/useQuotations";
import { formatPhone } from "@/lib/format/phone";
import type { PartnerListItem } from "@/types/partner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (partner: PartnerListItem) => void;
}

/** Pick the partner a quotation is for: verified and active ones only (DEC-352). */
export function PartnerPickerDialog({ open, onOpenChange, onPick }: Props) {
  const [search, setSearch] = useState("");
  const partners = useQuotationPartnerSearch(useDeferredValue(search));
  return (
    <PickerDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Choose a partner"
      placeholder="Search name, phone or business"
      search={search}
      onSearch={setSearch}
      query={partners}
      emptyText="No verified, active partner matches."
      getKey={(partner) => partner.id}
      onPick={onPick}
    >
      {(partner) => (
        <span className="grid min-w-0 gap-0.5">
          <span className="font-semibold wrap-break-word">
            {partner.businessName ?? partner.name ?? "No name"}
          </span>
          <span className="text-xs wrap-break-word text-muted-foreground">
            {[
              partner.businessName ? partner.name : null,
              formatPhone(partner.phone),
              partner.zone?.name,
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </span>
      )}
    </PickerDialog>
  );
}
