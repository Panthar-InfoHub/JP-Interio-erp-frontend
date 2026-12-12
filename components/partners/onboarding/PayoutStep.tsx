"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import {
  cleanPayoutAccount,
  EMPTY_PAYOUT_ACCOUNT,
  PAYOUT_ACCOUNT_FIELDS,
  PayoutAccountFields,
  payoutAccountSchema,
  type PayoutAccountFormValues,
} from "@/components/partners/forms/PayoutAccountFields";
import { handleStepError } from "@/components/partners/onboarding/stepErrors";
import { StepCard } from "@/components/partners/onboarding/StepCard";
import { useOnboardingSteps, useReloadOnboarding } from "@/hooks/partners/useAdminOnboarding";

/**
 * Step 4 of "Add partner": one bank account or UPI ID (F14). It becomes the partner's default
 * account; more can be added later on Partner 360.
 */
export function PayoutStep({ partnerId }: { partnerId: string }) {
  const { payoutAccount } = useOnboardingSteps(partnerId);
  const reload = useReloadOnboarding();
  const form = useForm<PayoutAccountFormValues>({
    resolver: zodResolver(payoutAccountSchema),
    defaultValues: EMPTY_PAYOUT_ACCOUNT,
  });

  const save = form.handleSubmit((values) => {
    const clean = cleanPayoutAccount(values);
    payoutAccount.mutate(
      values.method === "bank"
        ? {
            method: "bank",
            holderName: clean.holderName,
            accountNumber: clean.accountNumber,
            ifsc: clean.ifsc,
            bankName: clean.bankName || null,
          }
        : { method: "upi", upiId: clean.upiId, holderName: clean.holderName || null },
      {
        onError: (error) =>
          handleStepError(error, {
            setError: form.setError,
            fields: PAYOUT_ACCOUNT_FIELDS,
            reload: () => void reload(partnerId),
          }),
      },
    );
  });

  return (
    <StepCard
      title="Bank / UPI"
      description="Where the partner's cash-outs go. More accounts can be added later on Partner 360."
      onSubmit={save}
      pending={payoutAccount.isPending}
    >
      <PayoutAccountFields form={form} showMethod idPrefix="add-account" />
    </StepCard>
  );
}
