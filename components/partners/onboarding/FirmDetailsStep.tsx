"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { FileUploadField } from "@/components/common/FileUploadField";
import { optionalText, requiredText } from "@/components/partners/forms/detailRules";
import { handleStepError } from "@/components/partners/onboarding/stepErrors";
import { StepCard } from "@/components/partners/onboarding/StepCard";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useOnboardingSteps, useReloadOnboarding } from "@/hooks/partners/useAdminOnboarding";
import { todayInIndia } from "@/lib/format/istDay";

const FIELDS = [
  "firmName",
  "gstNumber",
  "gstCertificateUrl",
  "ownerDob",
  "ownerAnniversaryDate",
  "ownerSpouseName",
] as const;

// The server's GST format (backend lib/crypto/sensitiveData.ts); checked again there.
const cleanGst = (value: string) => value.replace(/\s/g, "").toUpperCase();
const pastDay = z
  .string()
  .refine((value) => value === "" || value <= todayInIndia(), "Cannot be in the future");

const schema = z.object({
  firmName: requiredText("Firm name", 150),
  gstNumber: z
    .string()
    .refine(
      (value) => /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(cleanGst(value)),
      "15 characters, like 27ABCDE1234F1Z5",
    ),
  gstCertificateUrl: z
    .string()
    .nullable()
    .refine((value) => Boolean(value), {
      message: "Upload the GST certificate",
    }),
  ownerDob: pastDay,
  ownerAnniversaryDate: pastDay,
  ownerSpouseName: optionalText(100),
});

type FormValues = z.infer<typeof schema>;

/** Step 3 of "Add partner", dealer / OEM only: firm name, GST and the owner's dates (F14). */
export function FirmDetailsStep({ partnerId }: { partnerId: string }) {
  const { firmDetails } = useOnboardingSteps(partnerId);
  const reload = useReloadOnboarding();
  const [uploading, setUploading] = useState(false);
  const onBusyChange = useCallback((busy: boolean) => setUploading(busy), []);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firmName: "",
      gstNumber: "",
      gstCertificateUrl: null,
      ownerDob: "",
      ownerAnniversaryDate: "",
      ownerSpouseName: "",
    },
  });
  const { errors } = form.formState;

  const save = form.handleSubmit((values) => {
    firmDetails.mutate(
      {
        firmName: values.firmName,
        gstNumber: cleanGst(values.gstNumber),
        gstCertificateUrl: values.gstCertificateUrl as string,
        ownerDob: values.ownerDob,
        ownerAnniversaryDate: values.ownerAnniversaryDate,
        ownerSpouseName: values.ownerSpouseName,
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
    name: Exclude<keyof FormValues, "gstCertificateUrl">,
    label: string,
    props: React.ComponentProps<typeof Input> = {},
  ) => (
    <Field data-invalid={Boolean(errors[name])}>
      <FieldLabel htmlFor={`add-${name}`}>{label}</FieldLabel>
      <Input
        id={`add-${name}`}
        autoComplete="off"
        aria-invalid={Boolean(errors[name])}
        {...props}
        {...form.register(name)}
      />
      <FieldError errors={[errors[name]]} />
    </Field>
  );

  return (
    <StepCard
      title="Firm details"
      description="The dealer's or OEM's firm. The firm name is also the business name."
      onSubmit={save}
      pending={firmDetails.isPending}
      disabled={uploading}
    >
      <FieldGroup>
        {field("firmName", "Firm name")}
        {field("gstNumber", "GST number", { className: "uppercase" })}
        <Controller
          control={form.control}
          name="gstCertificateUrl"
          render={({ field: fileField }) => (
            <FileUploadField
              purpose="kyc"
              label="GST certificate"
              value={fileField.value}
              onChange={fileField.onChange}
              onBusyChange={onBusyChange}
              error={errors.gstCertificateUrl?.message}
            />
          )}
        />
        <p className="pt-2 text-sm font-semibold">Owner / director (optional)</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("ownerDob", "Date of birth", { type: "date", max: todayInIndia() })}
          {field("ownerAnniversaryDate", "Anniversary", { type: "date", max: todayInIndia() })}
        </div>
        {field("ownerSpouseName", "Spouse's name")}
      </FieldGroup>
    </StepCard>
  );
}
