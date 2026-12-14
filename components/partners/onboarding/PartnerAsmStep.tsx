"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FilterSelect } from "@/components/common/FilterSelect";
import { ZonePicker } from "@/components/common/ZonePicker";
import { handleStepError } from "@/components/partners/onboarding/stepErrors";
import { StepCard } from "@/components/partners/onboarding/StepCard";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useStaffOptions, useStartOnboarding } from "@/hooks/partners/useAdminOnboarding";
import { isApiError } from "@/lib/api/errors";
import { formatPhone, toTenDigitMobile } from "@/lib/format/phone";

const FIELDS = ["phone", "asmId", "salesExecutiveId"] as const;

/** From a lead (F15): the phone is the lead's and isn't typed or checked here. */
function schemaFor(fromLead: boolean) {
  return z
    .object({
      phone: z.string(),
      phoneAgain: z.string(),
      zoneId: z.string().nullable(),
      asmId: z.string().nullable(),
      salesExecutiveId: z.string().nullable(),
    })
    .superRefine((values, ctx) => {
      if (!fromLead) {
        const first = toTenDigitMobile(values.phone);
        if (!first) {
          ctx.addIssue({
            code: "custom",
            path: ["phone"],
            message: "Enter a valid 10-digit Indian mobile number",
          });
        } else if (toTenDigitMobile(values.phoneAgain) !== first) {
          ctx.addIssue({
            code: "custom",
            path: ["phoneAgain"],
            message: "The numbers don't match",
          });
        }
      }
      if (!values.zoneId)
        ctx.addIssue({ code: "custom", path: ["zoneId"], message: "Pick a zone" });
      else if (!values.asmId)
        ctx.addIssue({ code: "custom", path: ["asmId"], message: "Pick an ASM" });
    });
}

type FormValues = z.infer<ReturnType<typeof schemaFor>>;

/** The lead being converted (F15, DEC-344): its phone is used, locked. */
export interface ConvertingLead {
  id: string;
  name: string;
  phone: string;
}

/** Convert refusals that need the person to go back to the lead. */
const LEAD_REFUSALS = [
  "LEAD_CONVERTED",
  "LEAD_ARCHIVED",
  "LEAD_CHANGED",
  "PHONE_ALREADY_REGISTERED",
  "NOT_FOUND",
];

/**
 * Step 1 of "Add partner" (F14, DEC-341, DEC-342): the mobile number (typed twice, no OTP),
 * the zone, the ASM and (optional) one of that ASM's Sales Executives. Saving creates the
 * partner's account at once; these can't be changed here afterwards.
 */
export function PartnerAsmStep({
  onStarted,
  lead = null,
}: {
  onStarted: (partnerId: string) => void;
  /** Convert a sales lead: phone locked, `leadId` sent (F15). */
  lead?: ConvertingLead | null;
}) {
  const start = useStartOnboarding();
  const [leadProblem, setLeadProblem] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(schemaFor(lead !== null)),
    defaultValues: { phone: "", phoneAgain: "", zoneId: null, asmId: null, salesExecutiveId: null },
  });
  const { errors } = form.formState;
  const zoneId = useWatch({ control: form.control, name: "zoneId" });
  const asmId = useWatch({ control: form.control, name: "asmId" });
  const staff = useStaffOptions(zoneId);

  const asms = staff.data ?? [];
  const asmOptions = Object.fromEntries(asms.map((asm) => [asm.id, asm.name ?? "Unnamed ASM"]));
  const ses = asms.find((asm) => asm.id === asmId)?.salesExecutives ?? [];
  const seOptions = Object.fromEntries(ses.map((se) => [se.id, se.name ?? "Unnamed"]));

  const save = form.handleSubmit((values) => {
    setLeadProblem(null);
    start.mutate(
      {
        ...(lead ? { leadId: lead.id } : { phone: toTenDigitMobile(values.phone) as string }),
        asmId: values.asmId as string,
        salesExecutiveId: values.salesExecutiveId,
      },
      {
        onSuccess: ({ partnerId }) => onStarted(partnerId),
        onError: (error) => {
          if (lead && isApiError(error)) {
            // Someone already started converting this lead: open that onboarding.
            const partnerId = (error.details as { partnerId?: string } | undefined)?.partnerId;
            if (error.code === "LEAD_CONVERTING" && partnerId) {
              toast.info(error.message);
              onStarted(partnerId);
              return;
            }
            if (LEAD_REFUSALS.includes(error.code) || error.status === 404) {
              setLeadProblem(error.message);
              return;
            }
          }
          if (isApiError(error)) {
            if (error.code === "PHONE_ALREADY_REGISTERED") {
              form.setError("phone", { message: error.message });
              return;
            }
            if (error.code === "ASM_NOT_ACTIVE" || error.code === "SE_NOT_UNDER_ASM") {
              form.setError(error.code === "ASM_NOT_ACTIVE" ? "asmId" : "salesExecutiveId", {
                message: error.message,
              });
              void staff.refetch();
              return;
            }
          }
          handleStepError(error, { setError: form.setError, fields: FIELDS, reload: () => {} });
        },
      },
    );
  });

  const asmPlaceholder = !zoneId
    ? "Pick a zone first"
    : staff.isPending
      ? "Loading ASMs…"
      : asms.length === 0
        ? "No active ASM in this zone"
        : "Pick an ASM";

  return (
    <StepCard
      title="Partner & ASM"
      description="The partner's mobile number and who looks after them. These can't be changed here once saved."
      onSubmit={save}
      pending={start.isPending}
      submitLabel="Create and next"
    >
      <FieldGroup>
        {leadProblem && lead ? (
          <div className="rounded-lg border border-destructive/40 p-3 text-sm text-destructive">
            {leadProblem}{" "}
            <Link href={`/leads/${lead.id}`} className="font-semibold underline">
              Back to the lead
            </Link>
          </div>
        ) : null}
        {lead ? (
          <Field>
            <FieldLabel htmlFor="add-phone-locked">Mobile number</FieldLabel>
            <Input id="add-phone-locked" value={formatPhone(lead.phone)} readOnly disabled />
            <FieldDescription>
              From the lead &ldquo;{lead.name}&rdquo;; it can&apos;t be changed. No OTP is sent.
            </FieldDescription>
          </Field>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.phone)}>
                <FieldLabel htmlFor="add-phone">Mobile number</FieldLabel>
                <Input
                  id="add-phone"
                  inputMode="tel"
                  autoComplete="off"
                  placeholder="98765 43210"
                  aria-invalid={Boolean(errors.phone)}
                  {...form.register("phone")}
                />
                <FieldError errors={[errors.phone]} />
              </Field>
              <Field data-invalid={Boolean(errors.phoneAgain)}>
                <FieldLabel htmlFor="add-phone-again">Confirm mobile number</FieldLabel>
                <Input
                  id="add-phone-again"
                  inputMode="tel"
                  autoComplete="off"
                  aria-invalid={Boolean(errors.phoneAgain)}
                  // Type it again; no pasting, so a typo isn't copied (no OTP, DEC-341).
                  onPaste={(event) => event.preventDefault()}
                  {...form.register("phoneAgain")}
                />
                <FieldError errors={[errors.phoneAgain]} />
              </Field>
            </div>
            <FieldDescription>
              No OTP is sent. The partner later logs in to the Partner App with this number.
            </FieldDescription>
          </>
        )}

        <Field data-invalid={Boolean(errors.zoneId)}>
          <FieldLabel htmlFor="add-zone">Zone</FieldLabel>
          <Controller
            control={form.control}
            name="zoneId"
            render={({ field }) => (
              <ZonePicker
                id="add-zone"
                value={field.value}
                onChange={(next) => {
                  field.onChange(next);
                  // A new zone makes the chosen ASM and Sales Executive meaningless.
                  form.setValue("asmId", null);
                  form.setValue("salesExecutiveId", null);
                }}
                allLabel="Pick a zone"
                className="w-full"
              />
            )}
          />
          <FieldError errors={[errors.zoneId]} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.asmId)}>
            <FieldLabel>ASM</FieldLabel>
            <Controller
              control={form.control}
              name="asmId"
              render={({ field }) => (
                <FilterSelect
                  label="ASM"
                  value={field.value}
                  onChange={(next) => {
                    field.onChange(next);
                    form.setValue("salesExecutiveId", null);
                  }}
                  options={asmOptions}
                  allLabel={asmPlaceholder}
                  disabled={!zoneId || asms.length === 0}
                  className="w-full"
                />
              )}
            />
            <FieldError errors={[errors.asmId]} />
          </Field>
          <Field data-invalid={Boolean(errors.salesExecutiveId)}>
            <FieldLabel>Sales Executive (optional)</FieldLabel>
            <Controller
              control={form.control}
              name="salesExecutiveId"
              render={({ field }) => (
                <FilterSelect
                  label="Sales Executive"
                  value={field.value}
                  onChange={field.onChange}
                  options={seOptions}
                  allLabel={
                    !asmId ? "Pick an ASM first" : ses.length === 0 ? "None under this ASM" : "None"
                  }
                  disabled={!asmId || ses.length === 0}
                  className="w-full"
                />
              )}
            />
            <FieldError errors={[errors.salesExecutiveId]} />
          </Field>
        </div>
        {staff.isError ? (
          <p className="text-sm text-destructive">Couldn&apos;t load the ASMs of this zone.</p>
        ) : null}
      </FieldGroup>
    </StepCard>
  );
}
