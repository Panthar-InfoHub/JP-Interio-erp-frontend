"use client";

import { Ban, Check, Copy, History, Pencil, Send, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ReasonDialog } from "@/components/common/ReasonDialog";
import { Button } from "@/components/ui/button";
import { useQuotationStep, type QuotationStep } from "@/hooks/quotations/useQuotations";
import { errorMessage } from "@/lib/forms/serverErrors";
import { revLabel } from "@/lib/labels/quotation";
import type { Quotation } from "@/types/quotation";

/** What can be done with a quotation now (DEC-352); the server checks each step again. */
export function QuotationActions({ quotation }: { quotation: Quotation }) {
  const router = useRouter();
  const step = useQuotationStep(quotation.id);
  const [open, setOpen] = useState<QuotationStep["type"] | null>(null);
  const { status, draftRev } = quotation;
  const hasDraft = draftRev !== null;
  const waiting = !hasDraft && (status === "sent" || status === "expired");
  const canRevise = waiting || (!hasDraft && status === "rejected");
  const canCancel = waiting || draftRev === 0;

  const run = (input: QuotationStep) =>
    step.mutate(input, {
      onSuccess: (reply) => {
        toast.success(reply.message ?? "Done");
        setOpen(null);
        if (input.type === "revise") router.push(`/quotations/${quotation.id}/edit`);
      },
      onError: (error) => {
        toast.error(errorMessage(error));
        setOpen(null);
      },
    });

  const dialog = (type: QuotationStep["type"]) => ({
    open: open === type,
    onOpenChange: (next: boolean) => setOpen(next ? type : null),
    pending: step.isPending,
  });
  const button = (
    type: QuotationStep["type"],
    label: string,
    Icon: typeof Send,
    variant: "default" | "outline" = "outline",
  ) => (
    <Button variant={variant} onClick={() => setOpen(type)}>
      <Icon data-icon="inline-start" />
      {label}
    </Button>
  );

  return (
    <div className="flex flex-wrap gap-2 lg:justify-end">
      {hasDraft ? (
        <>
          {button("send", "Mark as sent", Send, "default")}
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={`/quotations/${quotation.id}/edit`} />}
          >
            <Pencil data-icon="inline-start" />
            Edit draft
          </Button>
        </>
      ) : null}
      {waiting ? (
        <>
          {button("accept", "Accepted", Check, "default")}
          {button("reject", "Rejected", X)}
        </>
      ) : null}
      {canRevise ? button("revise", "Revise", History) : null}
      <Button
        variant="outline"
        nativeButton={false}
        render={<Link href={`/quotations/new?from=${quotation.id}`} />}
      >
        <Copy data-icon="inline-start" />
        Duplicate
      </Button>
      {draftRev ? button("discard", "Discard revision", Trash2) : null}
      {canCancel ? button("cancel", "Cancel quotation", Ban) : null}

      <ConfirmDialog
        {...dialog("send")}
        title={`Mark ${draftRev ? revLabel(draftRev) : "this quotation"} as sent?`}
        description="It can't be edited after this, only revised. Nothing is sent by the system: download the PDF and send it to the customer yourself."
        confirmLabel="Mark as sent"
        onConfirm={() => run({ type: "send" })}
      />
      <ConfirmDialog
        {...dialog("revise")}
        title="Start a revision?"
        description={`A copy opens as a draft with the same number (${revLabel(quotation.currentRev + 1)}). The version you sent stays the current one until the revision is marked as sent.`}
        confirmLabel="Start revision"
        onConfirm={() => run({ type: "revise" })}
      />
      <ConfirmDialog
        {...dialog("discard")}
        title={`Discard ${revLabel(draftRev ?? 0)}?`}
        description="Its changes are lost. The version already sent stays as it is."
        confirmLabel="Discard"
        destructive
        onConfirm={() => run({ type: "discard" })}
      />
      <ReasonDialog
        {...dialog("accept")}
        title="Did the customer accept?"
        description="This is final: an accepted quotation can't be revised or cancelled."
        label="Note (optional)"
        minLength={0}
        maxLength={500}
        confirmLabel="Mark as accepted"
        onConfirm={(note) => run({ type: "accept", note })}
      />
      <ReasonDialog
        {...dialog("reject")}
        title="Did the customer reject?"
        description="You can still make a revision afterwards."
        label="Note (optional)"
        minLength={0}
        maxLength={500}
        confirmLabel="Mark as rejected"
        onConfirm={(note) => run({ type: "reject", note })}
      />
      <ReasonDialog
        {...dialog("cancel")}
        title="Cancel this quotation?"
        description="This is final. It stays in the list as Cancelled."
        minLength={10}
        maxLength={500}
        confirmLabel="Cancel quotation"
        destructive
        onConfirm={(reason) => run({ type: "cancel", reason })}
      />
    </div>
  );
}
