"use client";

import { useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

/**
 * Next keeps a page you leave alive but hidden, so its form would still hold the old values
 * the next time it is opened. Give the form this `formKey`: it starts fresh on every new visit
 * (a link or button; the browser's Back still finds what was typed), and always after a save
 * (`onSaved`), so a saved quotation can't be saved a second time by mistake.
 */
export function useFreshForm() {
  const { bfcacheId } = useRouter();
  const [saves, setSaves] = useState(0);
  const saved = useRef(false);

  // The clean-up runs when the page is hidden.
  useLayoutEffect(
    () => () => {
      if (saved.current) {
        saved.current = false;
        setSaves((count) => count + 1);
      }
    },
    [],
  );
  const onSaved = useCallback(() => {
    saved.current = true;
  }, []);

  return { formKey: `${bfcacheId}-${saves}`, onSaved };
}
