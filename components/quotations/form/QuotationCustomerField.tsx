"use client";

import { Building2, Users } from "lucide-react";
import { useId, useState } from "react";
import { Controller, useWatch, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";

import { FilterSelect } from "@/components/common/FilterSelect";
import { PartnerPickerDialog } from "@/components/quotations/form/PartnerPickerDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { usePartnerCustomer } from "@/hooks/quotations/useQuotations";
import { errorMessage } from "@/lib/forms/serverErrors";
import { STATE_OPTIONS } from "@/lib/labels/quotation";
import {
  CUSTOMER_FIELDS,
  customerValues,
  type QuotationFormValues,
} from "@/lib/quotations/quotationForm";
import type { QuotationCustomer } from "@/types/quotation";

interface QuotationCustomerFieldProps {
  form: UseFormReturn<QuotationFormValues>;
  /** The picked partner's name, when editing or duplicating. */
  initialPartnerName: string | null;
  /** A revision keeps the same customer. */
  locked: boolean;
}

/**
 * Who the quotation is for: a verified, active partner (their details are filled in and can be
 * edited) or any other business typed by hand.
 */
export function QuotationCustomerField({
  form,
  initialPartnerName,
  locked,
}: QuotationCustomerFieldProps) {
  const uid = useId();
  const [picking, setPicking] = useState(false);
  const [partnerName, setPartnerName] = useState(initialPartnerName);
  const load = usePartnerCustomer();
  const partnerId = useWatch({ control: form.control, name: "partnerId" });
  const { errors } = form.formState;

  const fill = (customer: Partial<QuotationCustomer>, id: string) => {
    form.setValue("partnerId", id, { shouldDirty: true });
    const values = customerValues(customer);
    for (const field of CUSTOMER_FIELDS) {
      form.setValue(field, values[field], { shouldDirty: true });
    }
    form.clearErrors(["partnerId", ...CUSTOMER_FIELDS]);
  };

  const pick = (id: string) => {
    setPicking(false);
    load.mutate(id, {
      onSuccess: (customer) => {
        fill(customer, customer.partnerId);
        setPartnerName(customer.businessName);
        if (!customer.state) toast.info("Choose this partner's state: it decides the GST.");
      },
      onError: (error) => toast.error(errorMessage(error)),
    });
  };

  const textField = (
    name: "businessName" | "contactPerson" | "phone" | "email" | "gstNumber" | "city" | "pincode",
    label: string,
    props: React.ComponentProps<typeof Input> = {},
  ) => (
    <Field data-invalid={Boolean(errors[name])}>
      <FieldLabel htmlFor={`${uid}-${name}`}>{label}</FieldLabel>
      <Input
        id={`${uid}-${name}`}
        autoComplete="off"
        aria-invalid={Boolean(errors[name])}
        {...props}
        {...form.register(name)}
      />
      <FieldError errors={[errors[name]]} />
    </Field>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quotation for</CardTitle>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field data-invalid={Boolean(errors.partnerId)}>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant={partnerId ? "default" : "outline"}
                aria-pressed={Boolean(partnerId)}
                disabled={locked || load.isPending}
                onClick={() => setPicking(true)}
              >
                <Users data-icon="inline-start" />
                {load.isPending ? "Loading…" : partnerId ? "Change partner" : "Choose a partner"}
              </Button>
              <Button
                type="button"
                variant={partnerId ? "outline" : "default"}
                aria-pressed={!partnerId}
                disabled={locked || load.isPending}
                onClick={() => {
                  // Leaving a partner clears their details, so they never end up on another business.
                  if (partnerId) fill({}, "");
                  setPartnerName(null);
                }}
              >
                <Building2 data-icon="inline-start" />
                Other business
              </Button>
            </div>
            <FieldDescription>
              {locked
                ? "A revision keeps the same customer. Use Duplicate for another one."
                : partnerId
                  ? `Partner: ${partnerName ?? "chosen"}. Changes below are only for this quotation.`
                  : "Type the business's details, or choose a verified partner."}
            </FieldDescription>
            <FieldError errors={[errors.partnerId]} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            {textField("businessName", "Business name")}
            {textField("contactPerson", "Contact person (optional)")}
            {textField("phone", "Phone", { inputMode: "tel", placeholder: "10-digit mobile" })}
            {textField("email", "Email (optional)", { type: "email" })}
          </div>
          <Field data-invalid={Boolean(errors.address)}>
            <FieldLabel htmlFor={`${uid}-address`}>Address (optional)</FieldLabel>
            <Textarea
              id={`${uid}-address`}
              rows={2}
              aria-invalid={Boolean(errors.address)}
              {...form.register("address")}
            />
            <FieldError errors={[errors.address]} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
            {textField("city", "City (optional)")}
            {textField("pincode", "Pincode (optional)", { inputMode: "numeric" })}
            {textField("gstNumber", "GST number (optional)")}
          </div>
        </FieldGroup>
      </CardContent>
      {picking ? (
        <PartnerPickerDialog
          open
          onOpenChange={setPicking}
          onPick={(partner) => pick(partner.id)}
        />
      ) : null}
    </Card>
  );
}
