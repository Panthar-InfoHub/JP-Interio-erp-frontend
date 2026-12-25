"use client";

import { useSearchParams } from "next/navigation";

import { PageHeader } from "@/components/layout/PageHeader";
import { CompanyDetailsNotice } from "@/components/quotations/CompanyDetailsNotice";
import { QuotationForm } from "@/components/quotations/form/QuotationForm";
import {
  BackLink,
  QuotationLoading,
  QuotationProblem,
} from "@/components/quotations/QuotationPage";
import { useFreshForm } from "@/hooks/quotations/useFreshForm";
import { useCompanyDetails, useQuotation } from "@/hooks/quotations/useQuotations";
import { newValues, versionValues } from "@/lib/quotations/quotationForm";

/**
 * Make a quotation (F17). `?from=<id>` = Duplicate: the form starts with that quotation's
 * customer and items, a fresh valid-until day, and nothing is saved until Save.
 */
export function NewQuotationScreen() {
  const fromId = useSearchParams().get("from");
  const { formKey, onSaved } = useFreshForm();
  const company = useCompanyDetails();
  const source = useQuotation(fromId);

  const content = () => {
    if (company.isError) {
      return <QuotationProblem error={company.error} onRetry={() => void company.refetch()} />;
    }
    if (source.isError) {
      return <QuotationProblem error={source.error} onRetry={() => void source.refetch()} />;
    }
    if (company.isPending || (fromId && source.isPending)) return <QuotationLoading />;
    if (!company.data) return <CompanyDetailsNotice />;

    const fresh = newValues(company.data);
    const original = source.data;
    const version = original?.versions.find((item) => item.revNo === original.currentRev);
    const initial = version
      ? { ...versionValues(version, original?.partner?.id ?? ""), validUntil: fresh.validUntil }
      : fresh;
    return (
      <QuotationForm
        key={`${fromId ?? "new"}-${formKey}`}
        quotationId={null}
        initial={initial}
        partnerName={original?.partner?.name ?? null}
        isRevision={false}
        onSaved={onSaved}
        company={company.data}
        cancelHref={fromId ? `/quotations/${encodeURIComponent(fromId)}` : "/quotations"}
      />
    );
  };

  return (
    <>
      <BackLink href="/quotations">Quotations</BackLink>
      <PageHeader
        title="New quotation"
        description={
          source.data
            ? `A copy of ${source.data.quotationNo}. Nothing is saved until you press Save draft.`
            : "Saved as a draft first; you can check the PDF before marking it as sent."
        }
      />
      {content()}
    </>
  );
}
