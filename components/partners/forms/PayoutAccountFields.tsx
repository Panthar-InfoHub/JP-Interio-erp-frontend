"use client";

import { Controller, useWatch, type UseFormReturn } from "react-hook-form";
import { z } from "zod";

import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/**
 * Bank account / UPI ID form rules and fields, shared by Partner 360's account pop-up
 * (DEC-101, DEC-102) and the "Bank / UPI" step of adding a partner (F14).
 */

export const PAYOUT_ACCOUNT_FIELDS = [
  "method",
  "holderName",
  "accountNumber",
  "ifsc",
  "bankName",
  "upiId",
] as const;

export type PayoutAccountFormValues = {
  method: "bank" | "upi";
  holderName: string;
  accountNumber: string;
  ifsc: string;
  bankName: string;
  upiId: string;
};

export const EMPTY_PAYOUT_ACCOUNT: PayoutAccountFormValues = {
  method: "bank",
  holderName: "",
  accountNumber: "",
  ifsc: "",
  bankName: "",
  upiId: "",
};

// The server's formats (backend lib/crypto/sensitiveData.ts); checked again there.
export const noSpaces = (value: string) => value.replace(/[\s-]/g, "");

export const payoutAccountSchema = z
  .object({
    method: z.enum(["bank", "upi"]),
    holderName: z.string().trim().max(150, "At most 150 characters"),
    accountNumber: z.string(),
    ifsc: z.string(),
    bankName: z.string().trim().max(150, "At most 150 characters"),
    upiId: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.method === "bank") {
      if (!values.holderName) {
        ctx.addIssue({
          code: "custom",
          path: ["holderName"],
          message: "Account holder's name is required",
        });
      }
      if (!/^[0-9]{9,18}$/.test(noSpaces(values.accountNumber))) {
        ctx.addIssue({ code: "custom", path: ["accountNumber"], message: "9 to 18 digits" });
      }
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(noSpaces(values.ifsc).toUpperCase())) {
        ctx.addIssue({
          code: "custom",
          path: ["ifsc"],
          message: "11 characters, like SBIN0001234",
        });
      }
    } else if (!/^[a-z0-9._-]{2,256}@[a-z]{2,64}$/.test(values.upiId.trim().toLowerCase())) {
      ctx.addIssue({ code: "custom", path: ["upiId"], message: "Like name@bank" });
    }
  });

/** The values as the server wants them (no spaces, IFSC in capitals, UPI in small letters). */
export function cleanPayoutAccount(values: PayoutAccountFormValues) {
  return {
    holderName: values.holderName.trim(),
    accountNumber: noSpaces(values.accountNumber),
    ifsc: noSpaces(values.ifsc).toUpperCase(),
    bankName: values.bankName.trim(),
    upiId: values.upiId.trim().toLowerCase(),
  };
}

interface PayoutAccountFieldsProps {
  form: UseFormReturn<PayoutAccountFormValues>;
  /** Show the Bank / UPI switch (not when editing an account). */
  showMethod: boolean;
  /** Prefix for the inputs' ids, unique on the page. */
  idPrefix: string;
}

/** The Bank / UPI switch and the fields of the chosen kind. */
export function PayoutAccountFields({ form, showMethod, idPrefix }: PayoutAccountFieldsProps) {
  const method = useWatch({ control: form.control, name: "method" });
  const { errors } = form.formState;

  const text = (
    name: Exclude<keyof PayoutAccountFormValues, "method">,
    label: string,
    props: React.ComponentProps<typeof Input> = {},
  ) => (
    <Field data-invalid={Boolean(errors[name])}>
      <FieldLabel htmlFor={`${idPrefix}-${name}`}>{label}</FieldLabel>
      <Input
        id={`${idPrefix}-${name}`}
        autoComplete="off"
        aria-invalid={Boolean(errors[name])}
        {...props}
        {...form.register(name)}
      />
      <FieldError errors={[errors[name]]} />
    </Field>
  );

  return (
    <FieldGroup>
      {showMethod ? (
        <Controller
          control={form.control}
          name="method"
          render={({ field }) => (
            <div role="radiogroup" aria-label="Account type" className="grid grid-cols-2 gap-2">
              {(["bank", "upi"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={field.value === option}
                  onClick={() => field.onChange(option)}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                    field.value === option
                      ? "border-primary bg-primary/5 text-primary"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {option === "bank" ? "Bank account" : "UPI ID"}
                </button>
              ))}
            </div>
          )}
        />
      ) : null}

      {method === "bank" ? (
        <>
          {text("holderName", "Account holder's name")}
          {text("accountNumber", "Account number", { inputMode: "numeric" })}
          <div className="grid gap-4 sm:grid-cols-2">
            {text("ifsc", "IFSC", { className: "uppercase" })}
            {text("bankName", "Bank name (optional)")}
          </div>
        </>
      ) : (
        <>
          {text("upiId", "UPI ID", { inputMode: "email", placeholder: "name@bank" })}
          {text("holderName", "Name (optional)")}
          <FieldDescription>
            Check the UPI ID with the partner; payouts go straight to it.
          </FieldDescription>
        </>
      )}
    </FieldGroup>
  );
}
