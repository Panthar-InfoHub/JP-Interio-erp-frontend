"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { StatusBadge } from "@/components/common/StatusBadge";
import { QuotationActions } from "@/components/quotations/detail/QuotationActions";
import { QuotationVersionCard } from "@/components/quotations/detail/QuotationVersionCard";
import {
  BackLink,
  QuotationLoading,
  QuotationProblem,
} from "@/components/quotations/QuotationPage";
import { QuotationStatusBadge } from "@/components/quotations/QuotationStatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuotation } from "@/hooks/quotations/useQuotations";
import { formatDateTime } from "@/lib/format/date";
import { formatRupees } from "@/lib/format/number";
import { QUOTATION_EVENT_LABELS, revLabel } from "@/lib/labels/quotation";
import { safeFrom } from "@/lib/navigation/returnTo";
import type { Quotation } from "@/types/quotation";

/** One quotation (F17, DEC-352): status and steps, any of its versions with its PDF, history. */
export function QuotationDetailScreen() {
  const { id } = useParams<{ id: string }>();
  // A new visit shows the newest version again, not the tab picked last time.
  const { bfcacheId } = useRouter();
  // Back to the page that opened it (Partner 360), else the list.
  const from = safeFrom(useSearchParams().get("from"));
  const quotation = useQuotation(id);
  return (
    <>
      <BackLink href={from ?? "/quotations"}>{from ? "Back" : "Quotations"}</BackLink>
      {quotation.isPending ? (
        <QuotationLoading />
      ) : quotation.isError ? (
        <QuotationProblem error={quotation.error} onRetry={() => void quotation.refetch()} />
      ) : (
        <QuotationView key={bfcacheId} quotation={quotation.data} />
      )}
    </>
  );
}

function QuotationView({ quotation }: { quotation: Quotation }) {
  const [picked, setPicked] = useState<number | null>(null);
  const { versions, currentRev, draftRev } = quotation;
  // Newest first: the open revision if there is one, else the current version.
  const shown = versions.find((version) => version.revNo === picked) ?? versions[0];
  const current = versions.find((version) => version.revNo === currentRev) ?? versions[0];
  if (!shown || !current) return null;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border bg-card p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl">{quotation.quotationNo}</h1>
            <p className="mt-1 wrap-break-word">
              {quotation.partner ? (
                <Link
                  href={`/partners/${quotation.partner.id}`}
                  className="font-semibold text-primary hover:underline"
                >
                  {current.businessName}
                </Link>
              ) : (
                current.businessName
              )}
            </p>
            <p className="mt-2 text-xl font-semibold tabular-nums">
              {formatRupees(current.grandTotal)}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <QuotationStatusBadge status={quotation.status} />
              {currentRev > 0 ? (
                <StatusBadge tone="neutral">{revLabel(currentRev)}</StatusBadge>
              ) : null}
              {draftRev ? (
                <StatusBadge tone="warning">{revLabel(draftRev)} not sent yet</StatusBadge>
              ) : null}
              {quotation.partner ? <StatusBadge tone="info">Partner</StatusBadge> : null}
            </div>
          </div>
          <QuotationActions quotation={quotation} />
        </div>
      </div>

      {versions.length > 1 ? (
        <Tabs value={String(shown.revNo)} onValueChange={(next) => setPicked(Number(next))}>
          <div className="overflow-x-auto">
            <TabsList aria-label="Versions">
              {versions.map((version) => (
                <TabsTrigger key={version.revNo} value={String(version.revNo)}>
                  {revLabel(version.revNo)}
                  {version.revNo === draftRev
                    ? " (draft)"
                    : version.revNo === currentRev
                      ? " (current)"
                      : ""}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </Tabs>
      ) : null}

      <QuotationVersionCard
        quotationId={quotation.id}
        quotationNo={quotation.quotationNo}
        version={shown}
      />

      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="flex flex-col gap-3">
            {quotation.events.map((event) => (
              <li key={event.id} className="flex flex-col gap-0.5 border-l-2 pl-3">
                <p className="text-sm font-semibold">
                  {QUOTATION_EVENT_LABELS[event.type]}
                  {event.revNo > 0 ? ` · ${revLabel(event.revNo)}` : ""}
                </p>
                {event.note ? (
                  <p className="text-sm wrap-break-word whitespace-pre-line">{event.note}</p>
                ) : null}
                <p className="text-xs text-muted-foreground">
                  {event.actor.name ?? "Admin"} · {formatDateTime(event.createdAt)}
                </p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
