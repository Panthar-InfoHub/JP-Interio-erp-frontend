"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormDialog } from "@/components/common/FormDialog";
import { SalespersonInput } from "@/components/leads/actions/leadFields";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLeadActions } from "@/hooks/leads/useLeads";
import { isApiError } from "@/lib/api/errors";
import { todayInIndia } from "@/lib/format/istDay";
import { applyServerFieldErrors, errorMessage } from "@/lib/forms/serverErrors";

const FIELDS = ["visitedOn", "salesperson", "note"] as const;

const schema = z.object({
  visitedOn: z
    .string()
    .min(1, "Pick the visit date")
    .refine((value) => value <= todayInIndia(), "The visit date can't be in the future"),
  salesperson: z
    .string()
    .trim()
    .min(1, "Salesperson is required")
    .max(100, "At most 100 characters"),
  note: z.string().trim().max(1000, "At most 1000 characters"),
});
type FormValues = z.infer<typeof schema>;

interface AddVisitDialogProps {
  leadId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Record a visit by hand (F15). The same date + salesperson twice is refused (DEC-344). */
export function AddVisitDialog({ leadId, open, onOpenChange }: AddVisitDialogProps) {
  const { addVisit } = useLeadActions(leadId);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { visitedOn: todayInIndia(), salesperson: "", note: "" },
  });
  const { errors } = form.formState;

  const save = form.handleSubmit((values) => {
    addVisit.mutate(
      {
        visitedOn: values.visitedOn,
        salesperson: values.salesperson,
        ...(values.note && { note: values.note }),
      },
      {
        onSuccess: (reply) => {
          toast.success(reply.message ?? "Visit added");
          onOpenChange(false);
        },
        onError: (error) => {
          if (isApiError(error) && error.code === "VISIT_EXISTS") {
            form.setError("visitedOn", { message: error.message });
            return;
          }
          if (!applyServerFieldErrors(error, form.setError, FIELDS))
            toast.error(errorMessage(error));
        },
      },
    );
  });

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add visit"
      submitLabel="Add visit"
      pending={addVisit.isPending}
      onSubmit={save}
    >
      <FieldGroup>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.visitedOn)}>
            <FieldLabel htmlFor="visit-date">Visit date</FieldLabel>
            <Input
              id="visit-date"
              type="date"
              max={todayInIndia()}
              aria-invalid={Boolean(errors.visitedOn)}
              {...form.register("visitedOn")}
            />
            <FieldError errors={[errors.visitedOn]} />
          </Field>
          <Field data-invalid={Boolean(errors.salesperson)}>
            <FieldLabel htmlFor="visit-salesperson">Salesperson</FieldLabel>
            <SalespersonInput
              id="visit-salesperson"
              aria-invalid={Boolean(errors.salesperson)}
              {...form.register("salesperson")}
            />
            <FieldError errors={[errors.salesperson]} />
          </Field>
        </div>
        <Field data-invalid={Boolean(errors.note)}>
          <FieldLabel htmlFor="visit-note">Note (optional)</FieldLabel>
          <Textarea id="visit-note" rows={2} {...form.register("note")} />
          <FieldError errors={[errors.note]} />
        </Field>
      </FieldGroup>
    </FormDialog>
  );
}
