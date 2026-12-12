"use client";

import { DetailList, DetailRow } from "@/components/common/DetailList";
import { DocumentPreview } from "@/components/common/DocumentPreview";
import { MaskedValue } from "@/components/common/MaskedValue";
import type { PanelStep } from "@/components/partners/onboarding/OnboardingStepBar";
import { formatDay } from "@/lib/format/istDay";
import { formatPhone } from "@/lib/format/phone";
import { ONBOARDING_STEP_LABELS, partnerTypeLabel } from "@/lib/labels/partner";
import type { PanelOnboarding } from "@/types/onboarding";

const person = (value: { name: string | null; phone: string } | null | undefined) =>
  value ? `${value.name ?? "Unnamed"} · ${formatPhone(value.phone)}` : null;
const day = (value: string | null | undefined) => (value ? formatDay(value, true) : null);

interface OnboardingSummaryProps {
  onboarding: PanelOnboarding;
  /** One section (a done step being looked at), or every saved section (Review). */
  only?: Exclude<PanelStep, "review">;
}

/** What has been saved so far, section by section (F14 Review and done steps; read-only). */
export function OnboardingSummary({ onboarding, only }: OnboardingSummaryProps) {
  const { basicInfo, firmDetails, payoutAccounts, kycDocuments, owner } = onboarding;
  const show = (step: Exclude<PanelStep, "review">) => !only || only === step;

  const section = (step: Exclude<PanelStep, "review">, rows: React.ReactNode) => (
    <section key={step} className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold">{ONBOARDING_STEP_LABELS[step]}</h3>
      <DetailList>{rows}</DetailList>
    </section>
  );

  return (
    <div className="flex flex-col gap-6">
      {show("partner_asm")
        ? section(
            "partner_asm",
            <>
              <DetailRow label="Mobile number">
                {basicInfo ? formatPhone(basicInfo.phone) : null}
              </DetailRow>
              <DetailRow label="Zone">{owner?.zone?.name ?? null}</DetailRow>
              <DetailRow label="ASM">{person(owner?.asm)}</DetailRow>
              <DetailRow label="Sales Executive">
                {person(owner?.salesExecutive) ?? "None"}
              </DetailRow>
            </>,
          )
        : null}

      {show("basic_info") && basicInfo
        ? section(
            "basic_info",
            <>
              <DetailRow label="Partner type">{partnerTypeLabel(basicInfo.partnerType)}</DetailRow>
              <DetailRow label="Name">{basicInfo.name}</DetailRow>
              {basicInfo.partnerType === "carpenter" ? (
                <DetailRow label="Business name">{basicInfo.businessName}</DetailRow>
              ) : null}
              <DetailRow label="Email">{basicInfo.email}</DetailRow>
              <DetailRow label="Address">
                {[basicInfo.address, basicInfo.city, basicInfo.state, basicInfo.pincode]
                  .filter(Boolean)
                  .join(", ") || null}
              </DetailRow>
              <DetailRow label="Zone">{basicInfo.zone?.name ?? null}</DetailRow>
            </>,
          )
        : null}

      {show("firm_details") && firmDetails
        ? section(
            "firm_details",
            <>
              <DetailRow label="Firm name">{firmDetails.firmName}</DetailRow>
              <DetailRow label="GST number">
                <MaskedValue value={firmDetails.gstNumber} label="GST number" />
              </DetailRow>
              <DetailRow label="GST certificate">
                <DocumentPreview url={firmDetails.gstCertificateUrl} title="GST certificate" />
              </DetailRow>
              <DetailRow label="Owner's date of birth">{day(firmDetails.ownerDob)}</DetailRow>
              <DetailRow label="Anniversary">{day(firmDetails.ownerAnniversaryDate)}</DetailRow>
              <DetailRow label="Spouse's name">{firmDetails.ownerSpouseName}</DetailRow>
            </>,
          )
        : null}

      {show("payout_account") && payoutAccounts.length > 0
        ? section(
            "payout_account",
            <>
              {payoutAccounts.map((account) =>
                account.method === "bank" ? (
                  <DetailRow key={account.id} label="Bank account">
                    <span className="flex flex-col gap-0.5">
                      <MaskedValue value={account.accountNumber} label="account number" />
                      <span className="text-muted-foreground">
                        {[account.bankName, account.ifsc, account.holderName]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </span>
                  </DetailRow>
                ) : (
                  <DetailRow key={account.id} label="UPI ID">
                    <span className="flex flex-col gap-0.5">
                      <MaskedValue value={account.upiId} label="UPI ID" />
                      {account.holderName ? (
                        <span className="text-muted-foreground">{account.holderName}</span>
                      ) : null}
                    </span>
                  </DetailRow>
                ),
              )}
            </>,
          )
        : null}

      {show("kyc_documents") && (kycDocuments.pan || kycDocuments.aadhaar)
        ? section(
            "kyc_documents",
            <>
              <DetailRow label="PAN">
                <span className="flex flex-col gap-2">
                  <MaskedValue value={kycDocuments.pan?.number} label="PAN" />
                  <DocumentPreview url={kycDocuments.pan?.fileUrl} title="PAN" />
                </span>
              </DetailRow>
              <DetailRow label="Aadhaar">
                <span className="flex flex-col gap-2">
                  <MaskedValue value={kycDocuments.aadhaar?.number} label="Aadhaar" />
                  <DocumentPreview url={kycDocuments.aadhaar?.fileUrl} title="Aadhaar" />
                </span>
              </DetailRow>
            </>,
          )
        : null}
    </div>
  );
}
