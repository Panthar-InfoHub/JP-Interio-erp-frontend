"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { detailRules, optionalText } from "@/components/partners/forms/detailRules";
import { handleStepError } from "@/components/partners/onboarding/stepErrors";
import { StepCard } from "@/components/partners/onboarding/StepCard";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useOnboardingSteps, useReloadOnboarding } from "@/hooks/partners/useAdminOnboarding";
import { PARTNER_TYPE_LABELS } from "@/lib/labels/partner";
import { cn } from "@/lib/utils";
import type { ZoneRef } from "@/types/partner";

const FIELDS = [
  "name",
  "email",
  "address",
  "city",
  "state",
  "pincode",
  "partnerType",
  "businessName",
] as const;

const schema = z
  .object({
    ...detailRules,
    partnerType: z.enum(["carpenter", "dealer", "oem"], "Pick carpenter, dealer or OEM").nullable(),
    businessName: optionalText(150),
  })
  .refine((values) => values.partnerType !== null, {
    path: ["partnerType"],
    message: "Pick carpenter, dealer or OEM",
  });

type FormValues = z.infer<typeof schema>;

interface DetailsStepProps {
  partnerId: string;
  /** The ASM's zone, picked on step 1: locked here (DEC-342). */
  zone: ZoneRef | null;
}

/** Step 2 of "Add partner": the partner's details, zone (locked) and type (F14). */
export function DetailsStep({ partnerId, zone }: DetailsStepProps) {
  const { basicInfo } = useOnboardingSteps(partnerId);
  const reload = useReloadOnboarding();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      partnerType: null,
      businessName: "",
    },
  });
  const { errors } = form.formState;
  const partnerType = useWatch({ control: form.control, name: "partnerType" });
  const isFirm = partnerType === "dealer" || partnerType === "oem";

  const save = form.handleSubmit((values) => {
    if (!zone) return;
    basicInfo.mutate(
      {
        name: values.name,
        email: values.email,
        address: values.address,
        city: values.city,
        state: values.state,
        pincode: values.pincode,
        zoneId: zone.id,
        partnerType: values.partnerType as NonNullable<FormValues["partnerType"]>,
        // Dealer / OEM: the firm name comes on the next step.
        businessName: isFirm ? "" : values.businessName,
      },
      {
        onError: (error) =>
          handleStepError(error, {
            setError: form.setError,
            fields: FIELDS,
            reload: () => void reload(partnerId),
          }),
      },
    );
  });

  const field = (
    name: Exclude<keyof FormValues, "partnerType">,
    label: string,
    props: React.ComponentProps<typeof Input> = {},
  ) => (
    <Field data-invalid={Boolean(errors[name])}>
      <FieldLabel htmlFor={`add-${name}`}>{label}</FieldLabel>
      <Input
        id={`add-${name}`}
        aria-invalid={Boolean(errors[name])}
        {...props}
        {...form.register(name)}
      />
      <FieldError errors={[errors[name]]} />
    </Field>
  );

  return (
    <StepCard title="Details" onSubmit={save} pending={basicInfo.isPending} disabled={!zone}>
      <FieldGroup>
        <Field data-invalid={Boolean(errors.partnerType)}>
          <FieldLabel>Partner type</FieldLabel>
          <Controller
            control={form.control}
            name="partnerType"
            render={({ field: typeField }) => (
              <div role="radiogroup" aria-label="Partner type" className="grid grid-cols-3 gap-2">
                {(["carpenter", "dealer", "oem"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={typeField.value === option}
                    onClick={() => typeField.onChange(option)}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                      typeField.value === option
                        ? "border-primary bg-primary/5 text-primary"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {PARTNER_TYPE_LABELS[option]}
                  </button>
                ))}
              </div>
            )}
          />
          <FieldDescription>
            Can&apos;t be changed later. A dealer or OEM also fills in firm details (GST).
          </FieldDescription>
          <FieldError errors={[errors.partnerType]} />
        </Field>

        {field("name", "Name", { autoComplete: "off" })}
        {!isFirm ? field("businessName", "Business name (optional)") : null}
        {field("email", "Email (optional)", { type: "email" })}
        <Field data-invalid={Boolean(errors.address)}>
          <FieldLabel htmlFor="add-address">Address</FieldLabel>
          <Textarea
            id="add-address"
            rows={2}
            aria-invalid={Boolean(errors.address)}
            {...form.register("address")}
          />
          <FieldError errors={[errors.address]} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          {field("city", "City")}
          {field("state", "State")}
          {field("pincode", "Pincode", { inputMode: "numeric", maxLength: 6 })}
        </div>

        <Field>
          <FieldLabel htmlFor="add-zone-locked">Zone</FieldLabel>
          <Input id="add-zone-locked" value={zone?.name ?? "—"} readOnly disabled />
          <FieldDescription>
            {zone
              ? "The ASM's zone, picked on the first step."
              : "The ASM's zone couldn't be loaded. Refresh the page."}
          </FieldDescription>
        </Field>
      </FieldGroup>
    </StepCard>
  );
}
