"use client";

import { FileSpreadsheet, Paperclip } from "lucide-react";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";

import { ImportProblemsTable } from "@/components/leads/ImportProblemsTable";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useImportLeads } from "@/hooks/leads/useLeads";
import { formatCount } from "@/lib/format/number";
import { errorMessage } from "@/lib/forms/serverErrors";
import { MAX_SHEET_BYTES, readLeadSheet, type LeadSheet } from "@/lib/leads/leadSheet";
import type { LeadImport } from "@/types/lead";

type Step =
  | { kind: "choose"; problem: string | null }
  | { kind: "preview"; fileName: string; sheet: LeadSheet }
  | { kind: "result"; fileName: string; result: LeadImport };

const plural = (count: number, one: string, many: string) =>
  `${formatCount(count)} ${count === 1 ? one : many}`;

interface UploadLeadsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Upload the sales team's sheet (Admin, F15, DEC-345): choose the .csv → preview what was
 * read → Upload → the result with the problem rows. The panel reads the file; the server
 * checks every row (DEC-344).
 */
export function UploadLeadsDialog({ open, onOpenChange }: UploadLeadsDialogProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>({ kind: "choose", problem: null });
  const [reading, setReading] = useState(false);
  const upload = useImportLeads();

  const close = (next: boolean) => {
    if (upload.isPending) return;
    if (!next) setStep({ kind: "choose", problem: null });
    onOpenChange(next);
  };

  const pick = async (file: File | undefined) => {
    if (!file) return;
    if (!/\.csv$/i.test(file.name)) {
      setStep({
        kind: "choose",
        problem: "Choose a .csv file (in Excel or Google Sheets: Save as / Download → CSV).",
      });
      return;
    }
    if (file.size > MAX_SHEET_BYTES) {
      setStep({
        kind: "choose",
        problem: "This file is too big (over 2 MB). Split it into smaller files.",
      });
      return;
    }
    setReading(true);
    try {
      const read = readLeadSheet(await file.text());
      setStep(
        "problem" in read
          ? { kind: "choose", problem: read.problem }
          : { kind: "preview", fileName: file.name, sheet: read.sheet },
      );
    } catch {
      setStep({
        kind: "choose",
        problem: "This file couldn't be read. Save it again as CSV and retry.",
      });
    } finally {
      setReading(false);
    }
  };

  const send = () => {
    if (step.kind !== "preview") return;
    upload.mutate(
      { fileName: step.fileName, rows: step.sheet.rows },
      {
        onSuccess: (reply) => {
          toast.success(reply.message ?? "Upload done");
          setStep({ kind: "result", fileName: step.fileName, result: reply.data });
        },
        onError: (error) => toast.error(errorMessage(error)),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Upload leads</DialogTitle>
          <DialogDescription>
            The sales team&apos;s sheet as a CSV, with the columns Serial No., Date, Dealer /
            Distributor Name, Person Name and Contact Number. Rows already uploaded are skipped.
          </DialogDescription>
        </DialogHeader>

        <div className="flex max-h-[65vh] flex-col gap-4 overflow-y-auto">
          {step.kind === "choose" ? (
            <>
              <input
                ref={inputRef}
                id={inputId}
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                onChange={(event) => {
                  void pick(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              <Button
                type="button"
                variant="outline"
                className="self-start"
                disabled={reading}
                onClick={() => inputRef.current?.click()}
              >
                {reading ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <Paperclip data-icon="inline-start" />
                )}
                Choose CSV file
              </Button>
              {step.problem ? (
                <Alert variant="destructive">
                  <AlertDescription>{step.problem}</AlertDescription>
                </Alert>
              ) : null}
            </>
          ) : null}

          {step.kind === "preview" ? (
            <>
              <p className="flex items-center gap-2 text-sm">
                <FileSpreadsheet className="size-4 text-muted-foreground" aria-hidden />
                <span className="font-semibold">{step.fileName}</span>
              </p>
              <p className="text-sm">
                {plural(step.sheet.rows.length, "row", "rows")} found
                {step.sheet.ignored > 0
                  ? ` · ${plural(step.sheet.ignored, "empty row", "empty rows")} ignored`
                  : ""}
                . The first rows:
              </p>
              <div className="overflow-x-auto rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Line</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Salesperson</TableHead>
                      <TableHead>Mobile</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {step.sheet.rows.slice(0, 5).map((row) => (
                      <TableRow key={row.row}>
                        <TableCell className="tabular-nums">{row.row}</TableCell>
                        <TableCell className="whitespace-nowrap">{row.date || "—"}</TableCell>
                        <TableCell className="max-w-64 wrap-break-word">
                          {row.name || "—"}
                        </TableCell>
                        <TableCell>{row.salesperson || "—"}</TableCell>
                        <TableCell className="whitespace-nowrap">{row.phone || "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <p className="text-xs text-muted-foreground">
                Each row is checked when you upload; rows with a problem are listed afterwards.
              </p>
            </>
          ) : null}

          {step.kind === "result" ? (
            <>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ["New leads", step.result.leadsAdded],
                  ["Visits added", step.result.visitsAdded],
                  ["Already there", step.result.rowsSkipped],
                  ["With problems", step.result.rowsWithProblems],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg border p-3">
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="text-xl font-semibold tabular-nums">
                      {formatCount(Number(value))}
                    </dd>
                  </div>
                ))}
              </dl>
              <ImportProblemsTable problems={step.result.problems} fileName={step.fileName} />
            </>
          ) : null}
        </div>

        <DialogFooter>
          {step.kind === "preview" ? (
            <>
              <Button
                variant="outline"
                disabled={upload.isPending}
                onClick={() => setStep({ kind: "choose", problem: null })}
              >
                Choose another file
              </Button>
              <Button onClick={send} disabled={upload.isPending}>
                {upload.isPending ? <Spinner data-icon="inline-start" /> : null}
                Upload {plural(step.sheet.rows.length, "row", "rows")}
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => close(false)}>
              {step.kind === "result" ? "Done" : "Cancel"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
