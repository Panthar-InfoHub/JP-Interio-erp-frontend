import { apiClient } from "@/lib/api/client";
import type { ApiSuccess } from "@/types/api-response";
import type {
  AsmOption,
  BasicInfoInput,
  FirmDetailsInput,
  KycInput,
  Onboarding,
  OnboardingDraft,
  OnboardingPayoutInput,
  PanelOnboarding,
  StartOnboardingInput,
} from "@/types/onboarding";

const ROOT = "/partners/onboarding";
const one = (id: string) => `${ROOT}/${encodeURIComponent(id)}`;

/**
 * Add a partner from the panel (docs/api/admin-onboarding.openapi.yaml; Module 5W, DEC-341).
 * Admin and the Partners & KYC Sub-Admin. Each step's reply is the whole onboarding; a staff
 * member only sees onboardings they started (else 404).
 */
export const adminOnboardingApi = {
  /** Active ASMs of a zone with their active Sales Executives (the step-1 pickers). */
  staffOptions: async (zoneId: string) =>
    (
      await apiClient.get<ApiSuccess<AsmOption[]>>(`${ROOT}/staff-options`, {
        params: { zoneId },
      })
    ).data.data,

  /** Creates the partner's account (no OTP), under the picked ASM. 201. */
  start: async (input: StartOnboardingInput) =>
    (
      await apiClient.post<ApiSuccess<{ partnerId: string; onboarding: Onboarding }>>(
        ROOT,
        input,
      )
    ).data.data,

  /** My unfinished onboardings, newest first. */
  drafts: async () =>
    (await apiClient.get<ApiSuccess<OnboardingDraft[]>>(`${ROOT}/drafts`)).data.data,

  /** The onboarding + `owner` (ASM, Sales Executive, zone). */
  get: async (id: string) =>
    (await apiClient.get<ApiSuccess<PanelOnboarding>>(one(id))).data.data,

  saveBasicInfo: async (id: string, input: BasicInfoInput) =>
    (await apiClient.put<ApiSuccess<Onboarding>>(`${one(id)}/basic-info`, input)).data.data,

  saveFirmDetails: async (id: string, input: FirmDetailsInput) =>
    (await apiClient.put<ApiSuccess<Onboarding>>(`${one(id)}/firm-details`, input)).data.data,

  savePayoutAccount: async (id: string, input: OnboardingPayoutInput) =>
    (await apiClient.post<ApiSuccess<Onboarding>>(`${one(id)}/payout-account`, input)).data.data,

  saveKyc: async (id: string, input: KycInput) =>
    (await apiClient.put<ApiSuccess<Onboarding>>(`${one(id)}/kyc`, input)).data.data,

  /** Submitted and verified at once (DEC-341). Reply message: "Partner added and verified". */
  submit: async (id: string) =>
    (await apiClient.post<ApiSuccess<Onboarding>>(`${one(id)}/submit`)).data,
};
