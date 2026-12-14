/**
 * Partner onboarding from the web panel (F14; backend Module 5W, DEC-341, DEC-342).
 * docs/api/admin-onboarding.openapi.yaml describes the onboarding object only in words, so
 * it is written out here from the backend's real reply (onboarding.service.ts getOnboarding).
 */

import type { KycState, PartnerType, ZoneRef } from "@/types/partner";

/** Where the onboarding is. "submit" = all saved, ready; "done" = submitted (here: verified). */
export type OnboardingStep =
  "basic_info" | "firm_details" | "payout_account" | "kyc_documents" | "submit" | "done";

export interface OnboardingPayoutAccount {
  id: string;
  method: "bank" | "upi";
  holderName: string | null;
  accountNumber?: string;
  ifsc?: string | null;
  upiId?: string;
  bankName: string | null;
  isDefault: boolean;
}

/** `GET /partners/onboarding/{partnerId}` and the reply of every step. */
export interface Onboarding {
  kycState: KycState;
  nextStep: OnboardingStep;
  /** This partner's steps in order (firm_details only for dealer / OEM), ending in "submit". */
  steps: OnboardingStep[];
  setUpBy: { name: string | null; phone: string } | null;
  basicInfo: {
    name: string | null;
    email: string | null;
    phone: string;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    zone: ZoneRef | null;
    partnerType: PartnerType | null;
    businessName: string | null;
  } | null;
  firmDetails: {
    firmName: string | null;
    gstNumber: string;
    gstCertificateUrl: string;
    ownerDob: string | null;
    ownerAnniversaryDate: string | null;
    ownerSpouseName: string | null;
  } | null;
  payoutAccounts: OnboardingPayoutAccount[];
  kycDocuments: {
    pan: { number: string; fileUrl: string } | null;
    aadhaar: { number: string; fileUrl: string } | null;
  };
  submittedAt: string | null;
  rejectionReason: string | null;
}

/** `GET /partners/onboarding/{id}` only: who the partner belongs to (picked at the start, DEC-342). */
export interface OnboardingOwner {
  asm: { id: string; name: string | null; phone: string } | null;
  salesExecutive: { id: string; name: string | null; phone: string } | null;
  zone: ZoneRef | null;
}

/** The onboarding as the panel keeps it: with `owner` from the GET call. */
export interface PanelOnboarding extends Onboarding {
  owner?: OnboardingOwner;
}

/** One row of `GET /partners/onboarding/drafts`. */
export interface OnboardingDraft {
  partnerId: string;
  name: string | null;
  phone: string;
  partnerType: PartnerType | null;
  businessName: string | null;
  currentStep: Exclude<OnboardingStep, "submit" | "done">;
  startedAt: string;
  removedAfter: string;
}

interface StaffRef {
  id: string;
  name: string | null;
  phone: string;
}

/** `GET /partners/onboarding/staff-options?zoneId=`: an ASM with their Sales Executives. */
export interface AsmOption extends StaffRef {
  salesExecutives: StaffRef[];
}

export interface StartOnboardingInput {
  /** Not sent when converting a lead: the server uses the lead's phone. */
  phone?: string;
  asmId: string;
  salesExecutiveId?: string | null;
  /** Convert a sales lead (F15, DEC-344). */
  leadId?: string;
}

export interface BasicInfoInput {
  name: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  zoneId: string;
  partnerType: PartnerType;
  businessName: string;
}

export interface FirmDetailsInput {
  firmName: string;
  gstNumber: string;
  gstCertificateUrl: string;
  ownerDob: string;
  ownerAnniversaryDate: string;
  ownerSpouseName: string;
}

export type OnboardingPayoutInput =
  | { method: "bank"; holderName: string; accountNumber: string; ifsc: string; bankName: string | null }
  | { method: "upi"; upiId: string; holderName: string | null };

export interface KycInput {
  panNumber: string;
  panPhotoUrl: string;
  aadhaarNumber: string;
  aadhaarPhotoUrl: string;
}
