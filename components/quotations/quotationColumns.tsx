import { StatusBadge } from "@/components/common/StatusBadge";
import { createColumns } from "@/components/data-table/columns";
import { QuotationStatusBadge } from "@/components/quotations/QuotationStatusBadge";
import { formatDay } from "@/lib/format/istDay";
import { formatRupees } from "@/lib/format/number";
import { formatPhone } from "@/lib/format/phone";
import { revLabel } from "@/lib/labels/quotation";
import type { QuotationRow } from "@/types/quotation";

const col = createColumns<QuotationRow>();

/** The quotations list (F17); a row opens /quotations/{id}. */
export const quotationColumns = col.columns([
  col.accessor("quotationNo", {
    header: "Number",
    cell: (info) => {
      const { currentRev, draftRev } = info.row.original;
      return (
        <div>
          <p className="font-semibold whitespace-nowrap">{info.getValue()}</p>
          <p className="text-xs text-muted-foreground empty:hidden">
            {currentRev > 0 ? revLabel(currentRev) : null}
            {draftRev ? `${currentRev > 0 ? " · " : ""}${revLabel(draftRev)} not sent` : null}
          </p>
        </div>
      );
    },
    // Numbers are given in order, so "newest first" is also the number order.
    meta: { sortField: "createdAt", firstSort: "desc", primary: true },
  }),
  col.accessor("businessName", {
    header: "For",
    cell: (info) => (
      <div className="max-w-sm min-w-0">
        <p className="wrap-break-word">{info.getValue()}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {formatPhone(info.row.original.phone)}
          {info.row.original.partnerId ? <StatusBadge tone="info">Partner</StatusBadge> : null}
        </p>
      </div>
    ),
    meta: { sortField: "businessName", firstSort: "asc" },
  }),
  col.accessor("status", {
    header: "Status",
    cell: (info) => <QuotationStatusBadge status={info.getValue()} />,
  }),
  col.accessor("quotationDate", {
    header: "Date",
    cell: (info) => <span className="whitespace-nowrap">{formatDay(info.getValue(), true)}</span>,
    meta: { hideOnMobile: true },
  }),
  col.accessor("validUntil", {
    header: "Valid until",
    cell: (info) => <span className="whitespace-nowrap">{formatDay(info.getValue(), true)}</span>,
    meta: { sortField: "validUntil", firstSort: "asc" },
  }),
  col.accessor("grandTotal", {
    header: "Total",
    cell: (info) => (
      <span className="font-semibold whitespace-nowrap tabular-nums">
        {formatRupees(info.getValue())}
      </span>
    ),
    meta: { sortField: "grandTotal", firstSort: "desc", align: "end" },
  }),
]);
