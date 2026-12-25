import { formatRupees } from "@/lib/format/number";
import { cn } from "@/lib/utils";

type Amount = string | number;

interface QuotationTotalsProps {
  sameState: boolean;
  totals: {
    subtotal: Amount;
    discountTotal: Amount;
    taxableTotal: Amount;
    cgstTotal: Amount;
    sgstTotal: Amount;
    igstTotal: Amount;
    roundOff: Amount;
    grandTotal: Amount;
  };
  className?: string;
}

/** Subtotal → grand total, the same rows as the PDF. */
export function QuotationTotals({ sameState, totals, className }: QuotationTotalsProps) {
  const hasDiscount = Number(totals.discountTotal) > 0;
  const rows: [string, string][] = [
    ["Subtotal", formatRupees(totals.subtotal)],
    ...(hasDiscount
      ? ([
          ["Discount", `- ${formatRupees(totals.discountTotal)}`],
          ["Taxable amount", formatRupees(totals.taxableTotal)],
        ] as [string, string][])
      : []),
    ...((sameState
      ? [
          ["CGST", formatRupees(totals.cgstTotal)],
          ["SGST", formatRupees(totals.sgstTotal)],
        ]
      : [["IGST", formatRupees(totals.igstTotal)]]) as [string, string][]),
    ...(Number(totals.roundOff) !== 0
      ? ([["Round off", formatRupees(totals.roundOff)]] as [string, string][])
      : []),
  ];
  return (
    <dl className={cn("ml-auto grid w-full max-w-xs gap-1.5 text-sm tabular-nums", className)}>
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 border-t pt-2 text-base font-semibold">
        <dt>Grand total</dt>
        <dd>{formatRupees(totals.grandTotal)}</dd>
      </div>
    </dl>
  );
}
