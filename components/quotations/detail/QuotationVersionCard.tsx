"use client";

import { Download, Printer } from "lucide-react";
import { toast } from "sonner";

import { DetailList, DetailRow } from "@/components/common/DetailList";
import { QuotationTotals } from "@/components/quotations/QuotationTotals";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFileDownload } from "@/hooks/files/useFileDownload";
import { quotationPdfPath, quotationsApi } from "@/lib/api/quotations.api";
import { formatDay } from "@/lib/format/istDay";
import { formatRupees } from "@/lib/format/number";
import { formatPhone } from "@/lib/format/phone";
import { errorMessage } from "@/lib/forms/serverErrors";
import { UNIT_LABELS } from "@/lib/labels/quotation";
import { shortNumber } from "@/lib/quotations/quotationForm";
import type { QuotationVersion } from "@/types/quotation";

interface QuotationVersionCardProps {
  quotationId: string;
  quotationNo: string;
  version: QuotationVersion;
}

/** One version of a quotation: customer, items, totals and terms, with its PDF. */
export function QuotationVersionCard({
  quotationId,
  quotationNo,
  version,
}: QuotationVersionCardProps) {
  const download = useFileDownload();

  // The tab is opened on the click itself: browsers block one opened after waiting.
  const openToPrint = async () => {
    const tab = window.open("", "_blank");
    if (!tab) {
      toast.error("Your browser blocked the new tab. Use Download PDF instead.");
      return;
    }
    try {
      const url = URL.createObjectURL(await quotationsApi.pdf(quotationId, version.revNo));
      tab.location.href = url;
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      tab.close();
      toast.error(errorMessage(error));
    }
  };

  const place = [version.address, version.city, version.state, version.pincode]
    .filter(Boolean)
    .join(", ");

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quotation for</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList>
              <DetailRow label="Business">{version.businessName}</DetailRow>
              <DetailRow label="Contact person">{version.contactPerson}</DetailRow>
              <DetailRow label="Phone">{formatPhone(version.phone)}</DetailRow>
              <DetailRow label="Email">{version.email}</DetailRow>
              <DetailRow label="Address">{place}</DetailRow>
              <DetailRow label="GST number">{version.gstNumber}</DetailRow>
            </DetailList>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Dates and PDF</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <DetailList>
              <DetailRow label="Date">{formatDay(version.quotationDate, true)}</DetailRow>
              <DetailRow label="Valid until">{formatDay(version.validUntil, true)}</DetailRow>
              <DetailRow label="GST">
                {version.sameState ? "CGST + SGST (same state)" : "IGST (another state)"}
              </DetailRow>
            </DetailList>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={download.isPending}
                onClick={() =>
                  download.mutate({
                    path: quotationPdfPath(quotationId),
                    params: { rev: version.revNo },
                    fallbackName: `${quotationNo}.pdf`,
                  })
                }
              >
                <Download data-icon="inline-start" />
                Download PDF
              </Button>
              <Button variant="outline" onClick={() => void openToPrint()}>
                <Printer data-icon="inline-start" />
                Open to print
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Items ({version.items.length})</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>HSN</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                  <TableHead className="text-right">Discount</TableHead>
                  <TableHead className="text-right">Taxable</TableHead>
                  <TableHead className="text-right">GST</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="tabular-nums">
                {version.items.map((item, index) => (
                  <TableRow key={item.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="min-w-48 whitespace-normal">
                      <p className="wrap-break-word">{item.description}</p>
                      {item.sku ? (
                        <p className="text-xs text-muted-foreground">{item.sku}</p>
                      ) : null}
                    </TableCell>
                    <TableCell>{item.hsnCode ?? "—"}</TableCell>
                    <TableCell className="text-right">
                      {Number(item.quantity).toLocaleString("en-IN")} {UNIT_LABELS[item.unit]}
                    </TableCell>
                    <TableCell className="text-right">{formatRupees(item.rate)}</TableCell>
                    <TableCell className="text-right">
                      {Number(item.discountPercent) > 0
                        ? `${shortNumber(item.discountPercent)}%`
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right">{formatRupees(item.taxableAmount)}</TableCell>
                    <TableCell className="text-right">{shortNumber(item.gstPercent)}%</TableCell>
                    <TableCell className="text-right font-semibold">
                      {formatRupees(item.lineTotal)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <QuotationTotals sameState={version.sameState} totals={version} />
        </CardContent>
      </Card>

      {version.terms ? (
        <Card>
          <CardHeader>
            <CardTitle>Terms & conditions</CardTitle>
          </CardHeader>
          <CardContent className="text-sm whitespace-pre-line">{version.terms}</CardContent>
        </Card>
      ) : null}
    </>
  );
}
