"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { FileUploadField } from "@/components/common/FileUploadField";
import { FilterSelect } from "@/components/common/FilterSelect";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  BackLink,
  QuotationLoading,
  QuotationProblem,
} from "@/components/quotations/QuotationPage";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useCompanyDetails, useSaveCompanyDetails } from "@/hooks/quotations/useQuotations";
import { applyServerFieldErrors, errorMessage } from "@/lib/forms/serverErrors";
import { STATE_OPTIONS } from "@/lib/labels/quotation";
import { emailField, pincodeField } from "@/lib/quotations/quotationForm";
import type { CompanyDetails } from "@/types/quotation";

const schema = z.object({
  name: z.string().trim().min(1, "Company name is required").max(150, "At most 150 characters"),
  address: z.string().trim().max(500, "At most 500 characters"),
  city: z.string().trim().max(100, "At most 100 characters"),
  state: z.string().min(1, "Choose a state"),
  pincode: pincodeField,
  gstNumber: z.string().trim().max(30, "At most 30 characters"),
  phone: z.string().trim().max(15, "At most 15 characters"),
  email: emailField,
  logoUrl: z.string(),
  quotationTerms: z.string().trim().max(4000, "At most 4,000 characters"),
  quotationValidDays: z
    .string()
    .trim()
    .regex(/^\d{1,3}$/, "A whole number of days")
    .refine((value) => Number(value) >= 1 && Number(value) <= 365, "1 to 365 days"),
});
type FormValues = z.infer<typeof schema>;
const FIELDS = Object.keys(schema.shape);

/** JP Interio's own details on every quotation (F17, DEC-352). The Admin only. */
export function CompanyDetailsScreen() {
  // A new visit starts from the saved details, not from what was left typed (Next keeps pages).
  const { bfcacheId } = useRouter();
  const company = useCompanyDetails();
  return (
    <>
      <BackLink href="/quotations">Quotations</BackLink>
      <PageHeader
        title="Company details"
        description="Printed on every quotation. Quotations already sent keep the details they were sent with."
      />
      {company.isPending ? (
        <QuotationLoading />
      ) : company.isError ? (
        <QuotationProblem error={company.error} onRetry={() => void company.refetch()} />
      ) : (
        <CompanyForm key={bfcacheId} company={company.data} />
      )}
    </>
  );
}

function CompanyForm({ company }: { company: CompanyDetails | null }) {
  const save = useSaveCompanyDetails();
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: company?.name ?? "",
      address: company?.address ?? "",
      city: company?.city ?? "",
      state: company?.state ?? "",
      pincode: company?.pincode ?? "",
      gstNumber: company?.gstNumber ?? "",
      phone: company?.phone ?? "",
      email: company?.email ?? "",
      logoUrl: company?.logoUrl ?? "",
      quotationTerms: company?.quotationTerms ?? "",
      quotationValidDays: String(company?.quotationValidDays ?? 15),
    },
  });
  const { errors } = form.formState;

  const submit = form.handleSubmit((values) => {
    setFormError(null);
    const optional = (value: string) => value.trim() || null;
    save.mutate(
      {
        name: values.name.trim(),
        address: optional(values.address),
        city: optional(values.city),
        state: values.state,
        pincode: optional(values.pincode),
        gstNumber: optional(values.gstNumber),
        phone: optional(values.phone),
        email: optional(values.email),
        logoUrl: values.logoUrl || null,
        quotationTerms: optional(values.quotationTerms),
        quotationValidDays: Number(values.quotationValidDays),
      },
      {
        onSuccess: (reply) => toast.success(reply.message ?? "Company details saved"),
        onError: (error) => {
          if (!applyServerFieldErrors(error, form.setError, FIELDS)) {
            setFormError(errorMessage(error));
          }
        },
      },
    );
  });

  const textField = (
    name: Exclude<keyof FormValues, "state" | "logoUrl" | "quotationTerms" | "address">,
    label: string,
    props: React.ComponentProps<typeof Input> = {},
    hint?: string,
  ) => (
    <Field data-invalid={Boolean(errors[name])}>
      <FieldLabel htmlFor={`company-${name}`}>{label}</FieldLabel>
      <Input
        id={`company-${name}`}
        aria-invalid={Boolean(errors[name])}
        autoComplete="off"
        {...props}
        {...form.register(name)}
      />
      {hint ? <FieldDescription>{hint}</FieldDescription> : null}
      <FieldError errors={[errors[name]]} />
    </Field>
  );
  const textArea = (
    name: "address" | "quotationTerms",
    label: string,
    rows: number,
    hint?: string,
  ) => (
    <Field data-invalid={Boolean(errors[name])}>
      <FieldLabel htmlFor={`company-${name}`}>{label}</FieldLabel>
      <Textarea
        id={`company-${name}`}
        rows={rows}
        aria-invalid={Boolean(errors[name])}
        {...form.register(name)}
      />
      {hint ? <FieldDescription>{hint}</FieldDescription> : null}
      <FieldError errors={[errors[name]]} />
    </Field>
  );

  return (
    <Card className="max-w-3xl">
      <CardContent>
        <form noValidate onSubmit={submit} className="flex flex-col gap-6">
          {formError ? (
            <Alert variant="destructive" className="border-destructive/40">
              <CircleAlert />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
          <FieldGroup>
            <Controller
              control={form.control}
              name="logoUrl"
              render={({ field }) => (
                <FileUploadField
                  purpose="company_logo"
                  label="Logo (optional)"
                  value={field.value || null}
                  onChange={(url) => field.onChange(url ?? "")}
                  onBusyChange={setUploading}
                  error={errors.logoUrl?.message}
                  disabled={save.isPending}
                />
              )}
            />
            {textField("name", "Company name")}
            {textArea("address", "Address (optional)", 2)}
            <div className="grid gap-4 sm:grid-cols-3">
              {textField("city", "City (optional)")}
              <Field data-invalid={Boolean(errors.state)}>
                <FieldLabel>State</FieldLabel>
                <Controller
                  control={form.control}
                  name="state"
                  render={({ field }) => (
                    <FilterSelect
                      label="State"
                      value={field.value || null}
                      onChange={(value) => field.onChange(value ?? "")}
                      options={STATE_OPTIONS}
                      allLabel="Choose a state"
                      className="w-full"
                    />
                  )}
                />
                <FieldError errors={[errors.state]} />
              </Field>
              {textField("pincode", "Pincode (optional)", { inputMode: "numeric" })}
            </div>
            <p className="text-sm text-muted-foreground">
              Customers in the same state are charged CGST + SGST, all others IGST.
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              {textField("gstNumber", "GST number (optional)")}
              {textField("phone", "Phone (optional)", { inputMode: "tel" })}
              {textField("email", "Email (optional)", { type: "email" })}
            </div>
            {textField(
              "quotationValidDays",
              "Quotations are valid for (days)",
              { inputMode: "numeric", className: "sm:w-32" },
              "Filled in on every new quotation; can be changed on each one.",
            )}
            {textArea(
              "quotationTerms",
              "Standard terms (optional)",
              6,
              "Filled in on every new quotation; can be changed on each one.",
            )}
          </FieldGroup>
          <div className="flex justify-end border-t pt-4">
            <Button type="submit" disabled={save.isPending || uploading}>
              {save.isPending ? <Spinner data-icon="inline-start" /> : null}
              Save
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
