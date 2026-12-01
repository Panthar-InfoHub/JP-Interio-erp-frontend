"use client";

import { RotateCcw } from "lucide-react";
import Link from "next/link";

import { HBarChart } from "@/components/dashboard/HBarChart";
import { PERIOD_LABELS, REQUEST_STAGE_LABELS } from "@/components/dashboard/periodText";
import { useCan } from "@/hooks/auth/usePermission";
import { formatCount, formatRupees } from "@/lib/format/number";
import type {
  CountAmount,
  DashboardPeriodKey,
  PartnerCards,
  PayoutCards,
  RequestCards,
} from "@/types/dashboard";

/**
 * The three section charts of the dashboard (DEC-327), drawn from numbers the server
 * already sends (no backend change). A bar opens its list only when that list shows
 * exactly the same rows and the person may open it.
 */

/** Partner health: Active, Dormant, KYC waiting, Suspended as separate bars (they overlap). */
export function PartnerHealthChart({ cards }: { cards: PartnerCards }) {
  const can = useCan();
  return (
    <HBarChart
      label="Partner health"
      groups={[
        {
          items: [
            {
              key: "active",
              label: "Active",
              value: cards.active,
              valueText: formatCount(cards.active),
            },
            {
              key: "dormant",
              label: "Dormant",
              value: cards.dormant,
              valueText: formatCount(cards.dormant),
            },
            {
              key: "kycPending",
              label: "KYC waiting",
              value: cards.kycPending,
              valueText: formatCount(cards.kycPending),
              href: can("kyc.verify") ? "/kyc" : undefined,
            },
            {
              key: "suspended",
              label: "Suspended",
              value: cards.suspended,
              valueText: formatCount(cards.suspended),
              href: can("partners.view") ? "/partners?status=suspended" : undefined,
            },
          ],
        },
      ]}
    />
  );
}

/** The 6 delivery stages, in order (DEC-327). The 2 money-back stages are shown apart. */
const PIPELINE_STAGES = [
  "requested",
  "accepted",
  "payment_received",
  "processing",
  "dispatched",
  "delivered",
] as const;

/** Open requests per stage (now), every stage shown, plus a refunds line under it. */
export function RequestPipelineChart({ cards }: { cards: RequestCards }) {
  const can = useCan();
  const canOpen = can("requests.view");
  const stageCount = (stage: string) =>
    (cards.openByStage as Record<string, number | undefined>)[stage] ?? 0;
  const link = (stage: string) => (canOpen ? `/requests?status=${stage}` : undefined);

  const cancelled = stageCount("cancelled");
  const refundStarted = stageCount("refund_initiated");
  const refunds = cancelled + refundStarted;

  return (
    <div className="flex flex-col gap-3">
      <HBarChart
        label="Open requests by stage"
        groups={[
          {
            items: PIPELINE_STAGES.map((stage) => ({
              key: stage,
              label: REQUEST_STAGE_LABELS[stage] ?? stage,
              value: stageCount(stage),
              valueText: formatCount(stageCount(stage)),
              href: link(stage),
            })),
          },
        ]}
      />
      <div
        className={
          refunds > 0
            ? "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-sm"
            : "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border bg-muted/40 px-3 py-2 text-sm text-muted-foreground"
        }
      >
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <RotateCcw className="size-3.5" aria-hidden />
          Refunds
        </span>
        {refunds === 0 ? (
          <span>none waiting</span>
        ) : (
          <>
            <RefundPart
              label={REQUEST_STAGE_LABELS.cancelled ?? "Cancelled"}
              count={cancelled}
              href={link("cancelled")}
            />
            <RefundPart
              label={REQUEST_STAGE_LABELS.refund_initiated ?? "Refund started"}
              count={refundStarted}
              href={link("refund_initiated")}
            />
          </>
        )}
      </div>
    </div>
  );
}

function RefundPart({ label, count, href }: { label: string; count: number; href?: string }) {
  const text = (
    <>
      {label}: <span className="font-semibold tabular-nums">{formatCount(count)}</span>
    </>
  );
  return href && count > 0 ? (
    <Link href={href} className="underline-offset-2 hover:underline">
      {text}
    </Link>
  ) : (
    <span>{text}</span>
  );
}

function money(value: CountAmount) {
  const amount = Number(value.amount);
  return {
    value: Number.isFinite(amount) ? amount : 0,
    valueText: `${formatRupees(value.amount)} · ${formatCount(value.count)} ${value.count === 1 ? "payout" : "payouts"}`,
  };
}

/**
 * Payouts by money (DEC-327): bar length = ₹, the count in the label. Two groups on one
 * scale: "Waiting now" (to approve, to pay) and the page period (paid, failed).
 */
export function PayoutQueueChart({
  cards,
  period,
}: {
  cards: PayoutCards;
  period: DashboardPeriodKey;
}) {
  const can = useCan();
  const canOpen = can("payouts.view");
  return (
    <HBarChart
      label="Payouts by amount"
      groups={[
        {
          title: "Waiting now",
          items: [
            {
              key: "waiting",
              label: "Waiting for approval",
              ...money(cards.waitingApproval),
              href: canOpen ? "/payouts" : undefined,
            },
            {
              key: "approved",
              label: "Approved, not paid",
              ...money(cards.approvedNotPaid),
              href: canOpen ? "/payouts?status=approved" : undefined,
            },
          ],
        },
        {
          title: PERIOD_LABELS[period],
          items: [
            { key: "paid", label: "Paid", ...money(cards.paidInPeriod) },
            { key: "failed", label: "Failed", ...money(cards.failedInPeriod) },
          ],
        },
      ]}
    />
  );
}
