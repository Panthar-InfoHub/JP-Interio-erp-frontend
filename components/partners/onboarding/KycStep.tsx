"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { FileUploadField } from "@/components/common/FileUploadField";
import { handleStepError } from "@/components/partners/onboarding/stepErrors";
import { StepCard } from "@/components/partners/onboarding/StepCard";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useOnboardingSteps, useReloadOnboarding } from "@/hooks/partners/useAdminOnboarding";

const FIELDS = ["panNumber", "panPhotoUrl", "aadhaarNumber", "aadhaarPhotoUrl"] as const;

// The server's formats (backend lib/crypto/sensitiveData.ts); checked again there.
const cleanPan = (value: string) => value.replace(/\s/g, "").toUpperCase();
const cleanAadhaar = (value: string) => value.replace(/[\s-]/g, "");
const upload = (label: string) =>
  z
    .string()
    .nullable()
    .refine((value) => Boolean(value), { message: `Upload the ${label}` });

const schema = z
  .object({
    panNumber: z
      .string()
      .refine((value) => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanPan(value)), "Like ABCDE1234F"),
    panPhotoUrl: upload("PAN photo"),
    aadhaarNumber: z
      .string()
      .refine((value) => /^[2-9][0-9]{11}$/.test(cleanAadhaar(value)), "12 digits"),
    aadhaarPhotoUrl: upload("Aadhaar photo"),
  })
  .refine((values) => !values.panPhotoUrl || values.panPhotoUrl !== values.aadhaarPhotoUrl, {
    path: ["aadhaarPhotoUrl"],
    message: "The PAN photo and the Aadhaar photo must be two different files.",
  });

type FormValues = z.infer<typeof schema>;

/** Step 5 of "Add partner": PAN and Aadhaar, each a number and one file (F14). */
export function KycStep({ partnerId }: { partnerId: string }) {
  const { kyc } = useOnboardingSteps(partnerId);
  const reload = useReloadOnboarding();
  const [panBusy, setPanBusy] = useState(false);
  const [aadhaarBusy, setAadhaarBusy] = useState(false);
  const onPanBusy = useCallback((busy: boolean) => setPanBusy(busy), []);
  const onAadhaarBusy = useCallback((busy: boolean) => setAadhaarBusy(busy), []);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { panNumber: "", panPhotoUrl: null, aadhaarNumber: "", aadhaarPhotoUrl: null },
  });
  const { errors } = form.formState;

  const save = form.handleSubmit((values) => {
    kyc.mutate(
      {
        panNumber: cleanPan(values.panNumber),
        panPhotoUrl: values.panPhotoUrl as string,
        aadhaarNumber: cleanAadhaar(values.aadhaarNumber),
        aadhaarPhotoUrl: values.aadhaarPhotoUrl as string,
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

  const number = (name: "panNumber" | "aadhaarNumber", label: string, props = {}) => (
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

  const file = (
    name: "panPhotoUrl" | "aadhaarPhotoUrl",
    label: string,
    onBusy: (b: boolean) => void,
  ) => (
    <Controller
      control={form.control}
      name={name}
      render={({ field }) => (
        <FileUploadField
          purpose="kyc"
          label={label}
          value={field.value}
          onChange={field.onChange}
          onBusyChange={onBusy}
          error={errors[name]?.message}
        />
      )}
    />
  );

  return (
    <StepCard
      title="KYC documents"
      description="Check the numbers against the documents. A number already used by another partner is refused."
      onSubmit={save}
      pending={kyc.isPending}
      disabled={panBusy || aadhaarBusy}
    >
      <FieldGroup>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-4">
            {number("panNumber", "PAN number", { className: "uppercase", maxLength: 10 })}
            {file("panPhotoUrl", "PAN photo", onPanBusy)}
          </div>
          <div className="flex flex-col gap-4">
            {number("aadhaarNumber", "Aadhaar number", { inputMode: "numeric" })}
            {file("aadhaarPhotoUrl", "Aadhaar photo", onAadhaarBusy)}
          </div>
        </div>
      </FieldGroup>
    </StepCard>
  );
}
