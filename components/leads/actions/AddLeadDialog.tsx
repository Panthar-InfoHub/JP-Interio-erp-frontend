"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FormDialog } from "@/components/common/FormDialog";
import { SalespersonInput } from "@/components/leads/actions/leadFields";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateLead } from "@/hooks/leads/useLeads";
import { isApiError } from "@/lib/api/errors";
import { todayInIndia } from "@/lib/format/istDay";
import { toTenDigitMobile } from "@/lib/format/phone";
import { applyServerFieldErrors, errorMessage } from "@/lib/forms/serverErrors";

const FIELDS = ["phone", "name", "visitedOn", "salesperson", "note"] as const;

const schema = z.object({
  phone: z.string().refine((value) => toTenDigitMobile(value) !== null, {
    message: "Enter a valid 10-digit Indian mobile number",
  }),
  name: z.string().trim().min(1, "Name is required").max(300, "At most 300 characters"),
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

/**
 * Add a lead by hand with its first visit (F15, DEC-344). A number that is already a lead is
 * refused with a link to that lead, to add a visit there instead.
 */
export function AddLeadDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const create = useCreateLead();
  const [existing, setExisting] = useState<{ id: string; message: string } | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { phone: "", name: "", visitedOn: todayInIndia(), salesperson: "", note: "" },
  });
  const { errors } = form.formState;

  const close = (next: boolean) => {
    if (!next) {
      form.reset();
      setExisting(null);
    }
    onOpenChange(next);
  };

  const save = form.handleSubmit((values) => {
    setExisting(null);
    create.mutate(
      {
        phone: toTenDigitMobile(values.phone) as string,
        name: values.name,
        visitedOn: values.visitedOn,
        salesperson: values.salesperson,
        ...(values.note && { note: values.note }),
      },
      {
        onSuccess: (reply) => {
          toast.success(reply.message ?? "Lead added");
          close(false);
          router.push(`/leads/${reply.data.id}`);
        },
        onError: (error) => {
          if (isApiError(error) && error.code === "LEAD_EXISTS") {
            const leadId = (error.details as { leadId?: string } | undefined)?.leadId;
            if (leadId) {
              setExisting({ id: leadId, message: error.message });
              return;
            }
          }
          if (!applyServerFieldErrors(error, form.setError, FIELDS))
            toast.error(errorMessage(error));
        },
      },
    );
  });

  const text = (
    name: "phone" | "name",
    label: string,
    props: React.ComponentProps<typeof Input> = {},
  ) => (
    <Field data-invalid={Boolean(errors[name])}>
      <FieldLabel htmlFor={`lead-${name}`}>{label}</FieldLabel>
      <Input
        id={`lead-${name}`}
        autoComplete="off"
        aria-invalid={Boolean(errors[name])}
        {...props}
        {...form.register(name)}
      />
      <FieldError errors={[errors[name]]} />
    </Field>
  );

  return (
    <FormDialog
      open={open}
      onOpenChange={close}
      title="Add lead"
      description="A dealer or distributor the sales team visited, with that first visit."
      submitLabel="Add lead"
      pending={create.isPending}
      onSubmit={save}
      size="md"
    >
      <FieldGroup>
        {existing ? (
          <div className="rounded-lg border border-destructive/40 p-3 text-sm text-destructive">
            {existing.message}{" "}
            <Link
              href={`/leads/${existing.id}`}
              className="font-semibold underline"
              onClick={() => close(false)}
            >
              Open that lead
            </Link>{" "}
            to add a visit there.
          </div>
        ) : null}
        {text("phone", "Mobile number", { inputMode: "tel", placeholder: "98765 43210" })}
        {text("name", "Dealer / distributor name", {
          placeholder: "e.g. Shakti Traders, Phulpur (Shiv Kesarwani)",
        })}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.visitedOn)}>
            <FieldLabel htmlFor="lead-visitedOn">Visit date</FieldLabel>
            <Input
              id="lead-visitedOn"
              type="date"
              max={todayInIndia()}
              aria-invalid={Boolean(errors.visitedOn)}
              {...form.register("visitedOn")}
            />
            <FieldError errors={[errors.visitedOn]} />
          </Field>
          <Field data-invalid={Boolean(errors.salesperson)}>
            <FieldLabel htmlFor="lead-salesperson">Salesperson</FieldLabel>
            <SalespersonInput
              id="lead-salesperson"
              aria-invalid={Boolean(errors.salesperson)}
              {...form.register("salesperson")}
            />
            <FieldError errors={[errors.salesperson]} />
          </Field>
        </div>
        <Field data-invalid={Boolean(errors.note)}>
          <FieldLabel htmlFor="lead-note">Note (optional)</FieldLabel>
          <Textarea id="lead-note" rows={2} {...form.register("note")} />
          <FieldError errors={[errors.note]} />
        </Field>
      </FieldGroup>
    </FormDialog>
  );
}
