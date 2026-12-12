"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useCan } from "@/hooks/auth/usePermission";
import { adminOnboardingApi } from "@/lib/api/adminOnboarding.api";
import { queryKeys } from "@/lib/query/queryKeys";
import { useAuthStore } from "@/stores/auth.store";
import type {
  BasicInfoInput,
  FirmDetailsInput,
  KycInput,
  Onboarding,
  OnboardingPayoutInput,
  PanelOnboarding,
  StartOnboardingInput,
} from "@/types/onboarding";

/** My unfinished partners (F14, DEC-342). */
export function useOnboardingDrafts(enabled = true) {
  return useQuery({
    queryKey: queryKeys.adminOnboarding.drafts,
    queryFn: adminOnboardingApi.drafts,
    enabled,
  });
}

/** One onboarding I started. The server decides the step (`nextStep`). */
export function useOnboarding(id: string | null) {
  return useQuery({
    queryKey: queryKeys.adminOnboarding.detail(id ?? ""),
    queryFn: () => adminOnboardingApi.get(id as string),
    enabled: Boolean(id),
  });
}

/** Active ASMs of a zone with their Sales Executives (step 1). */
export function useStaffOptions(zoneId: string | null) {
  return useQuery({
    queryKey: queryKeys.adminOnboarding.staffOptions(zoneId),
    queryFn: () => adminOnboardingApi.staffOptions(zoneId as string),
    enabled: Boolean(zoneId),
    staleTime: 60_000,
  });
}

/** Creates the partner's account; refreshes the drafts list. */
export function useStartOnboarding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: StartOnboardingInput) => adminOnboardingApi.start(input),
    // The page then loads `GET /{id}` (with `owner`) for the next step.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.adminOnboarding.drafts }),
  });
}

/**
 * The steps of one onboarding. Each reply is the whole onboarding: it replaces the cached
 * one, so the page moves to the server's next step. The drafts list is refreshed too.
 */
export function useOnboardingSteps(id: string) {
  const queryClient = useQueryClient();
  // A step's reply has no `owner`: keep the one from the GET call.
  const keep = (onboarding: Onboarding) =>
    queryClient.setQueryData<PanelOnboarding>(queryKeys.adminOnboarding.detail(id), (old) => ({
      ...onboarding,
      owner: old?.owner,
    }));
  const saved = async (onboarding: Onboarding) => {
    keep(onboarding);
    await queryClient.invalidateQueries({ queryKey: queryKeys.adminOnboarding.drafts });
  };

  return {
    basicInfo: useMutation({
      mutationFn: (input: BasicInfoInput) => adminOnboardingApi.saveBasicInfo(id, input),
      onSuccess: saved,
    }),
    firmDetails: useMutation({
      mutationFn: (input: FirmDetailsInput) => adminOnboardingApi.saveFirmDetails(id, input),
      onSuccess: saved,
    }),
    payoutAccount: useMutation({
      mutationFn: (input: OnboardingPayoutInput) => adminOnboardingApi.savePayoutAccount(id, input),
      onSuccess: saved,
    }),
    kyc: useMutation({
      mutationFn: (input: KycInput) => adminOnboardingApi.saveKyc(id, input),
      onSuccess: saved,
    }),
    /** The new partner is verified: refresh partner lists, KYC and the dashboard too. */
    submit: useMutation({
      mutationFn: () => adminOnboardingApi.submit(id),
      onSuccess: async (reply) => {
        keep(reply.data);
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: queryKeys.adminOnboarding.drafts }),
          queryClient.invalidateQueries({ queryKey: queryKeys.partners.all }),
          queryClient.invalidateQueries({ queryKey: queryKeys.kyc.all }),
          queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all }),
        ]);
      },
    }),
  };
}

/** Reloads one onboarding (after a 409: another tab or person moved it on). */
export function useReloadOnboarding() {
  const queryClient = useQueryClient();
  return (id: string) =>
    queryClient.invalidateQueries({ queryKey: queryKeys.adminOnboarding.detail(id) });
}

/**
 * May I add partners from the panel? The Admin and a Sub-Admin holding `partners.onboard`
 * (DEC-341, DEC-342). ASMs and Sales Executives hold it too, for the field app only.
 */
export function useCanAddPartner(): boolean {
  const can = useCan();
  const roleKey = useAuthStore((state) => state.user?.role.key);
  return (roleKey === "admin" || roleKey === "sub_admin") && can("partners.onboard");
}
