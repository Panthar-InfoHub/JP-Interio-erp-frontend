"use client";

import { useState } from "react";
import { toast } from "sonner";

import { FormDialog } from "@/components/common/FormDialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useLeadActions } from "@/hooks/leads/useLeads";
import { HAND_LEAD_STATUSES, LEAD_STATUS } from "@/lib/labels/lead";
import { errorMessage } from "@/lib/forms/serverErrors";
import { cn } from "@/lib/utils";
import type { HandLeadStatus, LeadStatus } from "@/types/lead";

interface ChangeStatusDialogProps {
  leadId: string;
  current: LeadStatus;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Change a lead's status with an optional note (F15, DEC-344). Any order; Converted is not
 * offered (it comes only from Convert). Every change is kept in the lead's history.
 */
export function ChangeStatusDialog({
  leadId,
  current,
  open,
  onOpenChange,
}: ChangeStatusDialogProps) {
  const { setStatus } = useLeadActions(leadId);
  const [status, setStatusValue] = useState<HandLeadStatus | null>(null);
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  const close = (next: boolean) => {
    if (!next) {
      setStatusValue(null);
      setNote("");
      setProblem(null);
    }
    onOpenChange(next);
  };

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (!status) {
      setProblem("Pick the new status.");
      return;
    }
    if (note.trim().length > 500) {
      setProblem("The note can be at most 500 characters.");
      return;
    }
    setStatus.mutate(
      { status, ...(note.trim() && { note: note.trim() }) },
      {
        onSuccess: (reply) => {
          toast.success(reply.message ?? "Status changed");
          close(false);
        },
        onError: (error) => setProblem(errorMessage(error)),
      },
    );
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={close}
      title="Change status"
      description={`Now: ${LEAD_STATUS[current].label}.`}
      submitLabel="Save status"
      pending={setStatus.isPending}
      onSubmit={save}
      formError={problem}
    >
      <div className="flex flex-col gap-4">
        <div role="radiogroup" aria-label="New status" className="grid grid-cols-2 gap-2">
          {HAND_LEAD_STATUSES.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={status === option}
              disabled={option === current}
              onClick={() => {
                setStatusValue(option);
                setProblem(null);
              }}
              className={cn(
                "rounded-lg border px-3 py-2 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-50",
                status === option
                  ? "border-primary bg-primary/5 text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {LEAD_STATUS[option].label}
            </button>
          ))}
        </div>
        <Field>
          <FieldLabel htmlFor="status-note">Note (optional)</FieldLabel>
          <Textarea
            id="status-note"
            rows={2}
            maxLength={500}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="e.g. Called, will visit on Monday"
          />
          <FieldDescription>Kept in the lead&apos;s history.</FieldDescription>
        </Field>
      </div>
    </FormDialog>
  );
}
