"use client";

import { forwardRef, useId } from "react";

import { Input } from "@/components/ui/input";
import { useLeadSalespeople } from "@/hooks/leads/useLeads";

/**
 * A salesperson box: free text (salespeople are not staff accounts, DEC-344) with the names
 * already used as suggestions, so the same person is typed the same way.
 */
export const SalespersonInput = forwardRef<HTMLInputElement, React.ComponentProps<typeof Input>>(
  function SalespersonInput(props, ref) {
    const listId = useId();
    const names = useLeadSalespeople();
    return (
      <>
        <Input ref={ref} list={listId} autoComplete="off" maxLength={100} {...props} />
        <datalist id={listId}>
          {(names.data ?? []).map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </>
    );
  },
);
