/**
 * Live totals while a quotation is typed (F17, DEC-352). Same rules as the server
 * (backend utils/quotationMath.ts): whole paise with BigInt, halves round up. Only a preview:
 * the server works the money out again when it saves (R4). Boxes not filled in properly yet
 * count as 0.
 */

export interface LineText {
  quantity: string;
  rate: string;
  discountPercent: string;
  gstPercent: string;
}

/** "120.5" → 12050; anything that isn't a number with ≤ 2 decimals → 0. (BigInt(…), not 0n: the panel compiles to ES2017.) */
function hundredths(value: string): bigint {
  const match = /^(\d{1,10})(?:\.(\d{1,2}))?$/.exec(value.trim());
  return match
    ? BigInt(match[1]!) * BigInt(100) + BigInt((match[2] ?? "").padEnd(2, "0"))
    : BigInt(0);
}

/** Whole-number division, halves up. Only for values ≥ 0. */
const divide = (value: bigint, by: bigint) => (value + by / BigInt(2)) / by;
const rupees = (paise: bigint) => Number(paise) / 100;

export function previewQuotation(lines: readonly LineText[], sameState: boolean) {
  let subtotal = BigInt(0);
  let taxable = BigInt(0);
  let half = BigInt(0);
  let igst = BigInt(0);

  const lineTotals = lines.map((line) => {
    const amount = divide(hundredths(line.quantity) * hundredths(line.rate), BigInt(100));
    const percent = hundredths(line.discountPercent);
    const discount = divide(
      amount * (percent > BigInt(10_000) ? BigInt(10_000) : percent),
      BigInt(10_000),
    );
    const net = amount - discount;
    const gst = hundredths(line.gstPercent);
    const lineHalf = sameState ? divide(net * gst, BigInt(20_000)) : BigInt(0);
    const lineIgst = sameState ? BigInt(0) : divide(net * gst, BigInt(10_000));
    subtotal += amount;
    taxable += net;
    half += lineHalf;
    igst += lineIgst;
    return { taxable: rupees(net), total: rupees(net + lineHalf * BigInt(2) + lineIgst) };
  });

  const exact = taxable + half * BigInt(2) + igst;
  const grand = divide(exact, BigInt(100)) * BigInt(100);
  return {
    lines: lineTotals,
    subtotal: rupees(subtotal),
    discountTotal: rupees(subtotal - taxable),
    taxableTotal: rupees(taxable),
    cgstTotal: rupees(half),
    sgstTotal: rupees(half),
    igstTotal: rupees(igst),
    roundOff: rupees(grand - exact),
    grandTotal: rupees(grand),
  };
}
