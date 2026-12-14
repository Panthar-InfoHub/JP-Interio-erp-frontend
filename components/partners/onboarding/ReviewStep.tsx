"use client";

import { Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { OnboardingSummary } from "@/components/partners/onboarding/OnboardingSummary";
import { handleStepError } from "@/components/partners/onboarding/stepErrors";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useOnboardingSteps, useReloadOnboarding } from "@/hooks/partners/useAdminOnboarding";
import type { PanelOnboarding } from "@/types/onboarding";

interface ReviewStepProps {
  partnerId: string;
  onboarding: PanelOnboarding;
}

/**
 * Last step of "Add partner" (F14, DEC-342): everything saved, then "Add & verify" with a
 * confirm pop-up. The partner is verified at once (DEC-341); the panel opens Partner 360.
 */
export function ReviewStep({ partnerId, onboarding }: ReviewStepProps) {
  const router = useRouter();
  const { submit } = useOnboardingSteps(partnerId);
  const reload = useReloadOnboarding();
  const [confirming, setConfirming] = useState(false);

  const addAndVerify = () => {
    submit.mutate(undefined, {
      onSuccess: (reply) => {
        toast.success(reply.message ?? "Partner added and verified");
        setConfirming(false);
        router.replace(`/partners/${partnerId}`);
      },
      onError: (error) => {
        setConfirming(false);
        handleStepError(error, { reload: () => void reload(partnerId) });
      },
    });
  };

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Review</CardTitle>
        <CardDescription>Check everything with the partner before adding them.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <OnboardingSummary onboarding={onboarding} />

        <Alert>
          <Info aria-hidden />
          <AlertDescription>
            Saved steps can&apos;t be changed here. To fix a detail, add the partner first, then use
            Edit details or Payout accounts on their page. A wrong mobile number or ASM can be fixed
            there too (Change mobile number, Move to another ASM).
          </AlertDescription>
        </Alert>

        <div className="flex justify-end border-t pt-4">
          <Button onClick={() => setConfirming(true)} disabled={submit.isPending}>
            Add &amp; verify
          </Button>
        </div>
      </CardContent>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Add and verify this partner?"
        description="They can use the Partner App at once: log in, scan and cash out. This can't be undone."
        confirmLabel="Add & verify"
        pending={submit.isPending}
        onConfirm={addAndVerify}
      />
    </Card>
  );
}
