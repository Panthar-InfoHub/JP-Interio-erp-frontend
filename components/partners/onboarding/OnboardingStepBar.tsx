"use client";

import { Check } from "lucide-react";

import { ONBOARDING_STEP_LABELS } from "@/lib/labels/partner";
import { cn } from "@/lib/utils";

/** A step on the "Add partner" page: the server's steps plus the first and the last screen. */
export type PanelStep =
  | "partner_asm"
  | "basic_info"
  | "firm_details"
  | "payout_account"
  | "kyc_documents"
  | "review";

interface OnboardingStepBarProps {
  steps: PanelStep[];
  current: PanelStep;
  /** The done step being looked at (read-only), if any. */
  viewing: PanelStep | null;
  /** Open a done step to look at it (DEC-342: saved steps are read-only). */
  onView: (step: PanelStep | null) => void;
}

/**
 * Where the partner's onboarding is (F14). Steps before the current one are done (✓, can be
 * opened to look at), the current one is highlighted, later ones can't be opened (the server
 * accepts only the current step, DEC-089). On a phone: "Step 3 of 6 · Bank / UPI".
 */
export function OnboardingStepBar({ steps, current, viewing, onView }: OnboardingStepBarProps) {
  const currentIndex = steps.indexOf(current);

  return (
    <nav aria-label="Steps" className="mb-6">
      <p className="text-sm font-semibold sm:hidden">
        Step {currentIndex + 1} of {steps.length} · {ONBOARDING_STEP_LABELS[current]}
      </p>
      <ol className="hidden items-center gap-2 sm:flex sm:flex-wrap">
        {steps.map((step, index) => {
          const done = index < currentIndex;
          const isCurrent = step === current;
          const isViewed = viewing === step;
          return (
            <li key={step} className="flex items-center gap-2">
              {index > 0 ? <span className="h-px w-6 bg-border" aria-hidden /> : null}
              <button
                type="button"
                disabled={!done && !(isCurrent && viewing)}
                onClick={() => onView(done && !isViewed ? step : null)}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                  isCurrent && !viewing && "border-primary bg-primary/5 font-semibold text-primary",
                  isViewed && "border-primary font-semibold text-primary",
                  done && !isViewed && "text-foreground hover:bg-muted",
                  !done && !isCurrent && "text-muted-foreground",
                  isCurrent && viewing && "hover:bg-muted",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-5 items-center justify-center rounded-full text-xs",
                    done ? "bg-primary text-primary-foreground" : "border",
                  )}
                  aria-hidden
                >
                  {done ? <Check className="size-3" /> : index + 1}
                </span>
                {ONBOARDING_STEP_LABELS[step]}
                {done ? <span className="sr-only"> (done)</span> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
