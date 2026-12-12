"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormDialog } from "@/components/common/FormDialog";
import {
  cleanPayoutAccount,
  PAYOUT_ACCOUNT_FIELDS,
  PayoutAccountFields,
  payoutAccountSchema,
  type PayoutAccountFormValues,
} from "@/components/partners/forms/PayoutAccountFields";
import { usePartnerActions } from "@/hooks/partners/usePartnerActions";
import { applyServerFieldErrors, errorMessage } from "@/lib/forms/serverErrors";
import type { PayoutAccount, PayoutAccountChanges, PayoutAccountInput } from "@/types/partner";

interface PayoutAccountDialogProps {
  partnerId: string;
  /** null = add a new account; an account = edit it. */
  account: PayoutAccount | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Add or edit a bank account / UPI ID (DEC-101, DEC-102). No approval: usable at once.
 * Editing sends only what changed; bank ↔ UPI is not an edit (remove and add).
 */
export function PayoutAccountDialog({
  partnerId,
  account,
  open,
  onOpenChange,
}: PayoutAccountDialogProps) {
  const { addAccount, editAccount } = usePartnerActions(partnerId);
  const editing = account !== null;
  const initial: PayoutAccountFormValues = {
    method: account?.method ?? "bank",
    holderName: account?.holderName ?? "",
    accountNumber: account?.accountNumber ?? "",
    ifsc: account?.ifsc ?? "",
    bankName: account?.bankName ?? "",
    upiId: account?.upiId ?? "",
  };
  const form = useForm<PayoutAccountFormValues>({
    resolver: zodResolver(payoutAccountSchema),
    defaultValues: initial,
  });
  const pending = addAccount.isPending || editAccount.isPending;

  const onError = (error: unknown) => {
    if (!applyServerFieldErrors(error, form.setError, PAYOUT_ACCOUNT_FIELDS)) toast.error(errorMessage(error));
  };
  const onDone = (message?: string) => {
    toast.success(message ?? (editing ? "Account updated" : "Account added"));
    onOpenChange(false);
  };

  const save = form.handleSubmit((values) => {
    const clean = cleanPayoutAccount(values);

    if (!editing) {
      const input: PayoutAccountInput =
        values.method === "bank"
          ? {
              method: "bank",
              holderName: clean.holderName,
              accountNumber: clean.accountNumber,
              ifsc: clean.ifsc,
              bankName: clean.bankName || null,
            }
          : { method: "upi", upiId: clean.upiId, holderName: clean.holderName || null };
      addAccount.mutate(input, { onSuccess: (reply) => onDone(reply.message), onError });
      return;
    }

    const changes: PayoutAccountChanges = {};
    if (clean.holderName !== (account.holderName ?? ""))
      changes.holderName = clean.holderName || null;
    if (account.method === "bank") {
      if (clean.accountNumber !== account.accountNumber)
        changes.accountNumber = clean.accountNumber;
      if (clean.ifsc !== (account.ifsc ?? "")) changes.ifsc = clean.ifsc;
      if (clean.bankName !== (account.bankName ?? "")) changes.bankName = clean.bankName || null;
    } else if (clean.upiId !== account.upiId) {
      changes.upiId = clean.upiId;
    }
    if (Object.keys(changes).length === 0) {
      toast.info("Nothing changed");
      onOpenChange(false);
      return;
    }
    editAccount.mutate(
      { accountId: account.id, changes },
      { onSuccess: (reply) => onDone(reply.message), onError },
    );
  });

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={
        editing
          ? account.method === "bank"
            ? "Edit bank account"
            : "Edit UPI ID"
          : "Add bank account or UPI ID"
      }
      description={
        editing
          ? "Changing the number frees the old one. To switch between bank and UPI, remove this account and add a new one."
          : "Usable straight away, no approval. It becomes the default only if the partner has no other account."
      }
      submitLabel={editing ? "Save changes" : "Add account"}
      pending={pending}
      onSubmit={save}
      size="md"
    >
      <PayoutAccountFields form={form} showMethod={!editing} idPrefix="account" />
    </FormDialog>
  );
}
