"use client";

import { useParams } from "next/navigation";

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
import { revLabel } from "@/lib/labels/quotation";
import { versionValues } from "@/lib/quotations/quotationForm";

/** Edit a quotation's open draft: a new quotation, or an unsent revision (F17). */
export function EditQuotationScreen() {
  const { id } = useParams<{ id: string }>();
  const { formKey, onSaved } = useFreshForm();
  const company = useCompanyDetails();
  const quotation = useQuotation(id);
  const href = `/quotations/${encodeURIComponent(id)}`;

  const content = () => {
    if (quotation.isError) {
      return <QuotationProblem error={quotation.error} onRetry={() => void quotation.refetch()} />;
    }
    if (company.isError) {
      return <QuotationProblem error={company.error} onRetry={() => void company.refetch()} />;
    }
    if (company.isPending || quotation.isPending) return <QuotationLoading />;
    if (!company.data) return <CompanyDetailsNotice />;

    const { draftRev, versions, partner } = quotation.data;
    const version = versions.find((item) => item.revNo === draftRev);
    if (!version) {
      return (
        <p className="rounded-xl border bg-card p-6 text-sm shadow-sm">
          This quotation has no open draft to edit. A sent quotation is changed with a revision.
        </p>
      );
    }
    return (
      <QuotationForm
        key={`${version.revNo}-${formKey}`}
        quotationId={id}
        initial={versionValues(version, partner?.id ?? "")}
        partnerName={partner?.name ?? null}
        isRevision={version.revNo > 0}
        onSaved={onSaved}
        company={company.data}
        cancelHref={href}
      />
    );
  };

  const draftRev = quotation.data?.draftRev;
  return (
    <>
      <BackLink href={href}>{quotation.data?.quotationNo ?? "Quotation"}</BackLink>
      <PageHeader
        title={`Edit ${quotation.data?.quotationNo ?? "quotation"}${draftRev ? ` · ${revLabel(draftRev)}` : ""}`}
      />
      {content()}
    </>
  );
}
