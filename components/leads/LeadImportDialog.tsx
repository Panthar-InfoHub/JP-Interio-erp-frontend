"use client";

import { ErrorState } from "@/components/common/StateMessages";
import { ImportProblemsTable } from "@/components/leads/ImportProblemsTable";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useLeadImport } from "@/hooks/leads/useLeads";
import { formatDateTime } from "@/lib/format/date";
import { formatCount } from "@/lib/format/number";

interface LeadImportDialogProps {
  /** The upload to show; null = closed. */
  importId: string | null;
  onClose: () => void;
}

/** One past upload: counts and its problem rows (F15 Uploads tab, DEC-345). */
export function LeadImportDialog({ importId, onClose }: LeadImportDialogProps) {
  const upload = useLeadImport(importId);
  const data = upload.data;

  return (
    <Dialog open={importId !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{data?.fileName ?? "Upload"}</DialogTitle>
          <DialogDescription>
            {data
              ? `Uploaded by ${data.uploadedBy.name ?? "—"} on ${formatDateTime(data.createdAt)}`
              : "Loading…"}
          </DialogDescription>
        </DialogHeader>
        <div className="flex max-h-[65vh] flex-col gap-4 overflow-y-auto">
          {upload.isError ? (
            <ErrorState error={upload.error} onRetry={() => void upload.refetch()} />
          ) : !data ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {[
                  ["Rows sent", data.rowsReceived],
                  ["New leads", data.leadsAdded],
                  ["Visits added", data.visitsAdded],
                  ["Already there", data.rowsSkipped],
                  ["With problems", data.rowsWithProblems],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg border p-3">
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="text-xl font-semibold tabular-nums">
                      {formatCount(Number(value))}
                    </dd>
                  </div>
                ))}
              </dl>
              {data.problems.length === 0 ? (
                <p className="text-sm text-muted-foreground">Every row was taken.</p>
              ) : (
                <ImportProblemsTable problems={data.problems} fileName={data.fileName} />
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
