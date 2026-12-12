import type { FieldValues, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

import { isApiError } from "@/lib/api/errors";
import { applyServerFieldErrors, errorMessage } from "@/lib/forms/serverErrors";

/**
 * What to do when saving a step fails (F14):
 * - field problems (400 VALIDATION_ERROR) go under their fields;
 * - the step was already saved or closed elsewhere (409 WRONG_ONBOARDING_STEP /
 *   ONBOARDING_CLOSED, e.g. another tab): show the message and reload, so the page moves
 *   to the server's real step;
 * - anything else: the server's message as a toast.
 */
export function handleStepError<T extends FieldValues>(
  error: unknown,
  options: {
    setError?: UseFormSetError<T>;
    fields?: readonly string[];
    reload: () => void;
  },
): void {
  if (options.setError && options.fields) {
    if (applyServerFieldErrors(error, options.setError, options.fields)) return;
  }
  if (
    isApiError(error) &&
    (error.code === "WRONG_ONBOARDING_STEP" || error.code === "ONBOARDING_CLOSED")
  ) {
    toast.info(error.message);
    options.reload();
    return;
  }
  toast.error(errorMessage(error));
}
