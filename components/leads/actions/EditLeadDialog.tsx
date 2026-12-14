"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormDialog } from "@/components/common/FormDialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLeadActions } from "@/hooks/leads/useLeads";
import { applyServerFieldErrors, errorMessage } from "@/lib/forms/serverErrors";
import type { Lead, UpdateLeadInput } from "@/types/lead";

const FIELDS = ["name", "note"] as const;

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(300, "At most 300 characters"),
  note: z.string().trim().max(1000, "At most 1000 characters"),
});
type FormValues = z.infer<typeof schema>;

interface EditLeadDialogProps {
  lead: Lead;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Edit a lead's name and note (F15, DEC-344). The mobile number can't change. */
export function EditLeadDialog({ lead, open, onOpenChange }: EditLeadDialogProps) {
  const { update } = useLeadActions(lead.id);
  const initial: FormValues = { name: lead.name, note: lead.note ?? "" };
  // Mounted only while open, so every opening starts from the lead's current values.
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: initial });
  const { errors } = form.formState;

  const save = form.handleSubmit((values) => {
    const changes: UpdateLeadInput = {};
    if (values.name.trim() !== initial.name) changes.name = values.name.trim();
    if (values.note.trim() !== initial.note.trim()) changes.note = values.note.trim();
    if (Object.keys(changes).length === 0) {
      toast.info("Nothing changed");
      onOpenChange(false);
      return;
    }
    update.mutate(changes, {
      onSuccess: (reply) => {
        toast.success(reply.message ?? "Lead updated");
        onOpenChange(false);
      },
      onError: (error) => {
        if (!applyServerFieldErrors(error, form.setError, FIELDS)) toast.error(errorMessage(error));
      },
    });
  });

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Edit lead"
      description="The mobile number can't be changed."
      submitLabel="Save changes"
      pending={update.isPending}
      onSubmit={save}
      size="md"
    >
      <FieldGroup>
        <Field data-invalid={Boolean(errors.name)}>
          <FieldLabel htmlFor="edit-lead-name">Name</FieldLabel>
          <Input
            id="edit-lead-name"
            autoComplete="off"
            aria-invalid={Boolean(errors.name)}
            {...form.register("name")}
          />
          <FieldError errors={[errors.name]} />
        </Field>
        <Field data-invalid={Boolean(errors.note)}>
          <FieldLabel htmlFor="edit-lead-note">Note</FieldLabel>
          <Textarea id="edit-lead-note" rows={3} {...form.register("note")} />
          <FieldError errors={[errors.note]} />
        </Field>
      </FieldGroup>
    </FormDialog>
  );
}
