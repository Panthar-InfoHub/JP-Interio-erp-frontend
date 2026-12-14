"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { ErrorState, NotFoundState } from "@/components/common/StateMessages";
import { PageHeader } from "@/components/layout/PageHeader";
import { DetailsStep } from "@/components/partners/onboarding/DetailsStep";
import { FirmDetailsStep } from "@/components/partners/onboarding/FirmDetailsStep";
import { KycStep } from "@/components/partners/onboarding/KycStep";
import { OnboardingDrafts } from "@/components/partners/onboarding/OnboardingDrafts";
import {
  OnboardingStepBar,
  type PanelStep,
} from "@/components/partners/onboarding/OnboardingStepBar";
import { OnboardingSummary } from "@/components/partners/onboarding/OnboardingSummary";
import { PartnerAsmStep } from "@/components/partners/onboarding/PartnerAsmStep";
import { PayoutStep } from "@/components/partners/onboarding/PayoutStep";
import { ReviewStep } from "@/components/partners/onboarding/ReviewStep";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLead } from "@/hooks/leads/useLeads";
import { useCanAddPartner, useOnboarding } from "@/hooks/partners/useAdminOnboarding";
import { isApiError } from "@/lib/api/errors";
import { ONBOARDING_STEP_LABELS } from "@/lib/labels/partner";
import type { OnboardingStep, PanelOnboarding } from "@/types/onboarding";

/** Before the account exists the server has no steps yet: a carpenter's, the usual case. */
const FIRST_STEPS: PanelStep[] = [
  "partner_asm",
  "basic_info",
  "payout_account",
  "kyc_documents",
  "review",
];

const toPanelStep = (step: OnboardingStep): PanelStep =>
  step === "submit" || step === "done" ? "review" : step;

/**
 * "Add partner" (F14; backend Module 5W, DEC-341, DEC-342), at /partners/new:
 * - no address options: my unfinished partners + "Start a new partner";
 * - `?start=1`: step 1 (mobile number, zone, ASM, Sales Executive);
 * - `?id=<partnerId>`: one onboarding. The server's `nextStep` says which step is open; saved
 *   steps are done and read-only (DEC-089), and can be opened to look at.
 */
export function AddPartnerScreen() {
  const canAdd = useCanAddPartner();
  const router = useRouter();
  const searchParams = useSearchParams();
  const partnerId = searchParams.get("id");
  const starting = !partnerId && searchParams.get("start") === "1";
  // Convert a sales lead (F15, DEC-344): step 1 with the lead's phone locked.
  const leadId = starting ? searchParams.get("leadId") : null;

  if (!canAdd) return <NotFoundState />;

  return (
    <>
      <PageHeader
        title="Add partner"
        description="Add an existing partner with the same steps as the Partner App. They are verified as soon as you finish."
        actions={
          <Button variant="outline" nativeButton={false} render={<Link href="/partners" />}>
            <ArrowLeft data-icon="inline-start" />
            Back to Partners
          </Button>
        }
      />

      {partnerId ? (
        <OnboardingFlow key={partnerId} partnerId={partnerId} />
      ) : starting ? (
        <>
          <OnboardingStepBar
            steps={FIRST_STEPS}
            current="partner_asm"
            viewing={null}
            onView={() => {}}
          />
          {leadId ? (
            <ConvertLeadStart
              leadId={leadId}
              onStarted={(id) => router.replace(`/partners/new?id=${encodeURIComponent(id)}`)}
            />
          ) : (
            <PartnerAsmStep
              onStarted={(id) => router.replace(`/partners/new?id=${encodeURIComponent(id)}`)}
            />
          )}
        </>
      ) : (
        <OnboardingDrafts
          onStartNew={() => router.push("/partners/new?start=1")}
          onContinue={(id) => router.push(`/partners/new?id=${encodeURIComponent(id)}`)}
        />
      )}
    </>
  );
}

/** Step 1 for a lead being converted: loads the lead, then the step with its phone locked. */
function ConvertLeadStart({
  leadId,
  onStarted,
}: {
  leadId: string;
  onStarted: (partnerId: string) => void;
}) {
  const lead = useLead(leadId);
  if (lead.isPending) return <Skeleton className="h-64 max-w-3xl" />;
  if (lead.isError) {
    if (isApiError(lead.error) && lead.error.status === 404) {
      return <NotFoundState title="Lead not found" />;
    }
    return <ErrorState error={lead.error} onRetry={() => void lead.refetch()} />;
  }
  return (
    <PartnerAsmStep
      onStarted={onStarted}
      lead={{ id: lead.data.id, name: lead.data.name, phone: lead.data.phone }}
    />
  );
}

/** One onboarding: loads it, shows the step bar and the open step (or a done step to look at). */
function OnboardingFlow({ partnerId }: { partnerId: string }) {
  const router = useRouter();
  const onboarding = useOnboarding(partnerId);
  const data = onboarding.data;
  const verified = data?.nextStep === "done" && data.kycState === "verified";
  // The done step being looked at belongs to the open step: when a new step opens (saved, or
  // reloaded after a clash), it is forgotten.
  const [view, setView] = useState<{ step: PanelStep; at: OnboardingStep } | null>(null);
  const viewing = view && view.at === data?.nextStep ? view.step : null;
  const setViewing = (step: PanelStep | null) =>
    setView(step && data ? { step, at: data.nextStep } : null);

  // Already added (e.g. finished in another tab): go to the partner's page.
  useEffect(() => {
    if (verified) router.replace(`/partners/${partnerId}`);
  }, [verified, partnerId, router]);

  if (onboarding.isPending || verified) {
    return (
      <div className="flex max-w-3xl flex-col gap-4" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (onboarding.isError) {
    if (isApiError(onboarding.error) && onboarding.error.status === 404) {
      return (
        <NotFoundState
          title="Partner not found"
          description="This unfinished partner doesn't exist any more, or someone else started it."
        />
      );
    }
    return <ErrorState error={onboarding.error} onRetry={() => void onboarding.refetch()} />;
  }

  if (!data) return null;

  if (data.nextStep === "done") {
    return <SubmittedElsewhere partnerId={partnerId} />;
  }

  const steps: PanelStep[] = ["partner_asm", ...data.steps.map(toPanelStep)];
  const current = toPanelStep(data.nextStep);

  return (
    <>
      <OnboardingStepBar steps={steps} current={current} viewing={viewing} onView={setViewing} />
      {viewing && viewing !== "review" ? (
        <DoneStepCard
          step={viewing}
          onboarding={data}
          onBack={() => setViewing(null)}
          currentLabel={ONBOARDING_STEP_LABELS[current]}
        />
      ) : (
        <CurrentStep key={current} step={current} partnerId={partnerId} onboarding={data} />
      )}
    </>
  );
}

function CurrentStep({
  step,
  partnerId,
  onboarding,
}: {
  step: PanelStep;
  partnerId: string;
  onboarding: PanelOnboarding;
}) {
  switch (step) {
    case "basic_info":
      return <DetailsStep partnerId={partnerId} zone={onboarding.owner?.zone ?? null} />;
    case "firm_details":
      return <FirmDetailsStep partnerId={partnerId} />;
    case "payout_account":
      return <PayoutStep partnerId={partnerId} />;
    case "kyc_documents":
      return <KycStep partnerId={partnerId} />;
    case "review":
      return <ReviewStep partnerId={partnerId} onboarding={onboarding} />;
    default:
      return null;
  }
}

/** A saved step, read-only (DEC-342: fix details after adding, on Partner 360). */
function DoneStepCard({
  step,
  onboarding,
  onBack,
  currentLabel,
}: {
  step: Exclude<PanelStep, "review">;
  onboarding: PanelOnboarding;
  onBack: () => void;
  currentLabel: string;
}) {
  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>{ONBOARDING_STEP_LABELS[step]} (saved)</CardTitle>
        <CardDescription>
          Saved steps can&apos;t be changed here; fix details after adding, on the partner&apos;s
          page.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <OnboardingSummary onboarding={onboarding} only={step} />
        <div className="flex justify-end border-t pt-4">
          <Button onClick={onBack}>Back to {currentLabel}</Button>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Submitted, but not by me here (the partner may finish a draft in the Partner App, DEC-091:
 * then it waits in KYC review as usual).
 */
function SubmittedElsewhere({ partnerId }: { partnerId: string }) {
  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Already submitted</CardTitle>
        <CardDescription>
          This partner was submitted from the Partner App, so it waits in KYC review.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button nativeButton={false} render={<Link href={`/partners/${partnerId}`} />}>
          Open the partner
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/partners/new" />}>
          Back to unfinished partners
        </Button>
      </CardContent>
    </Card>
  );
}
