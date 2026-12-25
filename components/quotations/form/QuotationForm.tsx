"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { QuotationCustomerField } from "@/components/quotations/form/QuotationCustomerField";
import { QuotationItemsField } from "@/components/quotations/form/QuotationItemsField";
import { ValidUntilField } from "@/components/quotations/form/ValidUntilField";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useSaveQuotation } from "@/hooks/quotations/useQuotations";
import { applyServerFieldErrors, errorMessage } from "@/lib/forms/serverErrors";
import {
  CUSTOMER_FIELDS,
  quotationSchema,
  toInput,
  type QuotationFormValues,
} from "@/lib/quotations/quotationForm";
import type { CompanyDetails } from "@/types/quotation";

const ITEM_FIELDS = [
  "productId",
  "description",
  "hsnCode",
  "quantity",
  "unit",
  "rate",
  "discountPercent",
  "gstPercent",
];

interface QuotationFormProps {
  /** null = a new quotation. */
  quotationId: string | null;
  initial: QuotationFormValues;
  partnerName: string | null;
  /** An unsent revision: the customer can't be changed. */
  isRevision: boolean;
  company: CompanyDetails;
  cancelHref: string;
  onSaved: () => void;
}

/** The whole quotation on one page; Save keeps it as a draft and opens it. */
export function QuotationForm({
  quotationId,
  initial,
  partnerName,
  isRevision,
  company,
  cancelHref,
  onSaved,
}: QuotationFormProps) {
  const router = useRouter();
  const uid = useId();
  const save = useSaveQuotation(quotationId);
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<QuotationFormValues>({
    resolver: zodResolver(quotationSchema),
    defaultValues: initial,
  });
  const { errors } = form.formState;
  // Stays off after a successful save, so a second click can't make a second quotation.
  const busy = save.isPending || save.isSuccess;

  const submit = form.handleSubmit(
    (values) => {
      setFormError(null);
      save.mutate(toInput(values), {
        onSuccess: (reply) => {
          toast.success(reply.message ?? "Draft saved");
          onSaved();
          router.push(`/quotations/${reply.data.id}`);
        },
        onError: (error) => {
          const fields = [
            "partnerId",
            ...CUSTOMER_FIELDS,
            "validUntil",
            "terms",
            "items",
            ...values.items.flatMap((_, index) =>
              ITEM_FIELDS.map((name) => `items.${index}.${name}`),
            ),
          ];
          setFormError(
            applyServerFieldErrors(error, form.setError, fields)
              ? "Some fields need a look. They are marked in red."
              : errorMessage(error),
          );
        },
      });
    },
    () => setFormError("Some fields need a look. They are marked in red."),
  );

  return (
    <form noValidate onSubmit={submit} className="flex max-w-5xl flex-col gap-4">
      <QuotationCustomerField form={form} initialPartnerName={partnerName} locked={isRevision} />
      <QuotationItemsField form={form} companyState={company.state} />
      <Card>
        <CardHeader>
          <CardTitle>Validity and terms</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={Boolean(errors.validUntil)}>
              <FieldLabel htmlFor={`${uid}-valid`}>Valid until</FieldLabel>
              <Controller
                control={form.control}
                name="validUntil"
                render={({ field }) => (
                  <ValidUntilField
                    id={`${uid}-valid`}
                    value={field.value}
                    onChange={(day) => {
                      field.onChange(day);
                      form.clearErrors("validUntil");
                    }}
                    invalid={Boolean(errors.validUntil)}
                  />
                )}
              />
              <FieldError errors={[errors.validUntil]} />
            </Field>
            <Field data-invalid={Boolean(errors.terms)}>
              <FieldLabel htmlFor={`${uid}-terms`}>Terms & conditions (optional)</FieldLabel>
              <Textarea
                id={`${uid}-terms`}
                rows={6}
                aria-invalid={Boolean(errors.terms)}
                {...form.register("terms")}
              />
              <FieldError errors={[errors.terms]} />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      {formError ? (
        <Alert variant="destructive" className="border-destructive/40">
          <CircleAlert />
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" nativeButton={false} render={<Link href={cancelHref} />}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {save.isPending ? <Spinner data-icon="inline-start" /> : null}
          Save draft
        </Button>
      </div>
    </form>
  );
}
