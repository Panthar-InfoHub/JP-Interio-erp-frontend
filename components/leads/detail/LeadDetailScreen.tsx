"use client";

import {
  ArchiveRestore,
  ArrowLeft,
  Archive,
  CalendarPlus,
  Pencil,
  RefreshCw,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { CopyButton } from "@/components/common/CopyButton";
import { DetailList, DetailRow } from "@/components/common/DetailList";
import { ErrorState, NotFoundState } from "@/components/common/StateMessages";
import { StatusBadge } from "@/components/common/StatusBadge";
import { AddVisitDialog } from "@/components/leads/actions/AddVisitDialog";
import { ChangeStatusDialog } from "@/components/leads/actions/ChangeStatusDialog";
import { EditLeadDialog } from "@/components/leads/actions/EditLeadDialog";
import { LeadStatusBadge } from "@/components/leads/LeadStatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCan } from "@/hooks/auth/usePermission";
import { useLead, useLeadActions } from "@/hooks/leads/useLeads";
import { useCanAddPartner } from "@/hooks/partners/useAdminOnboarding";
import { isApiError } from "@/lib/api/errors";
import { formatDate, formatDateTime } from "@/lib/format/date";
import { formatDay } from "@/lib/format/istDay";
import { formatCount } from "@/lib/format/number";
import { formatPhone } from "@/lib/format/phone";
import { errorMessage } from "@/lib/forms/serverErrors";
import { LEAD_STATUS } from "@/lib/labels/lead";
import { useAuthStore } from "@/stores/auth.store";
import type { Lead } from "@/types/lead";

function BackLink() {
  return (
    <Link
      href="/leads"
      className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
    >
      <ArrowLeft className="size-4" aria-hidden />
      Leads
    </Link>
  );
}

/**
 * One sales lead (F15, DEC-344, DEC-345): header with status and badges, the actions, details,
 * visits (newest first) and status history (oldest first).
 */
export function LeadDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const lead = useLead(id);

  if (lead.isPending) {
    return (
      <>
        <BackLink />
        <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading the lead">
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </>
    );
  }
  if (lead.isError) {
    const notFound = isApiError(lead.error) && lead.error.status === 404;
    return (
      <>
        <BackLink />
        <div className="rounded-xl border bg-card shadow-sm">
          {notFound ? (
            <NotFoundState title="Lead not found" />
          ) : (
            <ErrorState error={lead.error} onRetry={() => void lead.refetch()} />
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <BackLink />
      <LeadView lead={lead.data} />
    </>
  );
}

type OpenDialog = "visit" | "status" | "edit" | "archive" | null;

function LeadView({ lead }: { lead: Lead }) {
  const can = useCan();
  const canAddPartner = useCanAddPartner();
  const meId = useAuthStore((state) => state.user?.id);
  const actions = useLeadActions(lead.id);
  const [open, setOpen] = useState<OpenDialog>(null);
  const canManage = can("leads.manage");
  const canSeePartners = can("partners.view");
  const conversion = lead.conversion;
  const converted = lead.status === "converted";

  // Convert (DEC-344, DEC-345): Admin / Partners Sub-Admin; not for a converted, archived or
  // already-a-partner lead, nor while a Convert is open.
  const showConvert = canAddPartner && !converted && !lead.archived && !lead.knownAs && !conversion;
  const myConvert =
    conversion?.state === "converting" && canAddPartner && conversion.startedBy?.id === meId;

  const toggleArchive = () => {
    const mutation = lead.archived ? actions.unarchive : actions.archive;
    mutation.mutate(undefined, {
      onSuccess: (reply) => {
        toast.success(reply.message ?? (lead.archived ? "Lead brought back" : "Lead archived"));
        setOpen(null);
      },
      onError: (error) => {
        toast.error(errorMessage(error));
        setOpen(null);
      },
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="rounded-xl border bg-card p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl wrap-break-word">{lead.name}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <a
                href={`tel:+${lead.phone}`}
                className="font-semibold text-foreground hover:underline"
              >
                {formatPhone(lead.phone)}
              </a>
              <CopyButton value={lead.phone.slice(-10)} label="mobile number" />
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <LeadStatusBadge status={lead.status} />
              {lead.archived ? <StatusBadge tone="neutral">Archived</StatusBadge> : null}
              {lead.knownAs && !conversion ? (
                <StatusBadge tone="info">
                  {lead.knownAs.kind === "partner" ? "Already a partner" : "Staff number"}
                  {lead.knownAs.name ? `: ${lead.knownAs.name}` : ""}
                </StatusBadge>
              ) : null}
              {lead.knownAs?.kind === "partner" && !conversion && canSeePartners ? (
                <Link
                  href={`/partners/${lead.knownAs.id}`}
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  Open partner
                </Link>
              ) : null}
            </div>
            {conversion?.state === "converted" ? (
              <p className="mt-3 text-sm">
                Added as a partner
                {conversion.partnerName ? `: ${conversion.partnerName}` : ""}.{" "}
                {canSeePartners ? (
                  <Link
                    href={`/partners/${conversion.partnerId}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    Open partner
                  </Link>
                ) : null}
              </p>
            ) : null}
            {conversion?.state === "converting" ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Being added as a partner by {conversion.startedBy?.name ?? "someone"} since{" "}
                {formatDate(conversion.startedAt)}.
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2 lg:justify-end">
            {showConvert ? (
              <Button
                nativeButton={false}
                render={
                  <Link href={`/partners/new?start=1&leadId=${encodeURIComponent(lead.id)}`} />
                }
              >
                <UserPlus data-icon="inline-start" />
                Convert to partner
              </Button>
            ) : null}
            {myConvert && conversion ? (
              <Button
                nativeButton={false}
                render={
                  <Link href={`/partners/new?id=${encodeURIComponent(conversion.partnerId)}`} />
                }
              >
                <UserPlus data-icon="inline-start" />
                Continue adding partner
              </Button>
            ) : null}
            {canManage ? (
              <>
                <Button variant="outline" onClick={() => setOpen("visit")}>
                  <CalendarPlus data-icon="inline-start" />
                  Add visit
                </Button>
                {!converted ? (
                  <Button variant="outline" onClick={() => setOpen("status")}>
                    <RefreshCw data-icon="inline-start" />
                    Change status
                  </Button>
                ) : null}
                <Button variant="outline" onClick={() => setOpen("edit")}>
                  <Pencil data-icon="inline-start" />
                  Edit
                </Button>
                <Button variant="outline" onClick={() => setOpen("archive")}>
                  {lead.archived ? (
                    <ArchiveRestore data-icon="inline-start" />
                  ) : (
                    <Archive data-icon="inline-start" />
                  )}
                  {lead.archived ? "Bring back" : "Archive"}
                </Button>
              </>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Details */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList>
              <DetailRow label="Visits">{formatCount(lead.visitCount)}</DetailRow>
              <DetailRow label="First visit">
                {lead.firstVisitOn ? formatDay(lead.firstVisitOn, true) : null}
              </DetailRow>
              <DetailRow label="Last visit">
                {lead.lastVisitOn ? formatDay(lead.lastVisitOn, true) : null}
              </DetailRow>
              <DetailRow label="Salesperson">{lead.lastSalesperson}</DetailRow>
              <DetailRow label="Added">{formatDateTime(lead.createdAt)}</DetailRow>
              <DetailRow label="Note">
                {lead.note ? <span className="whitespace-pre-line">{lead.note}</span> : null}
              </DetailRow>
            </DetailList>
          </CardContent>
        </Card>

        {/* Visits */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Visits ({formatCount(lead.visits.length)})</CardTitle>
          </CardHeader>
          <CardContent>
            {lead.visits.length === 0 ? (
              <p className="text-sm text-muted-foreground">No visits recorded.</p>
            ) : (
              <ol className="flex flex-col divide-y">
                {lead.visits.map((visit) => (
                  <li key={visit.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                    <p className="text-sm">
                      <span className="font-semibold">{formatDay(visit.visitedOn, true)}</span>
                      {" · "}
                      {visit.salesperson}
                    </p>
                    {visit.nameAsWritten !== lead.name ? (
                      <p className="text-xs text-muted-foreground">
                        Written as: {visit.nameAsWritten}
                      </p>
                    ) : null}
                    {visit.note ? (
                      <p className="text-sm whitespace-pre-line">{visit.note}</p>
                    ) : null}
                    <p className="text-xs text-muted-foreground">
                      {visit.source === "upload"
                        ? `From an upload${visit.rowNumber ? ` (line ${visit.rowNumber})` : ""}`
                        : `Added by ${visit.createdBy.name ?? "staff"}`}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Status history */}
      <Card>
        <CardHeader>
          <CardTitle>Status history</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="flex flex-col gap-3">
            {lead.statusHistory.map((change) => (
              <li key={change.id} className="flex flex-col gap-0.5 border-l-2 pl-3">
                <p className="text-sm font-semibold">
                  {change.fromStatus ? `${LEAD_STATUS[change.fromStatus].label} → ` : ""}
                  {LEAD_STATUS[change.toStatus].label}
                </p>
                {change.note ? <p className="text-sm">{change.note}</p> : null}
                <p className="text-xs text-muted-foreground">
                  {change.actor.name ?? "Staff"} · {formatDateTime(change.createdAt)}
                </p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {open === "visit" ? (
        <AddVisitDialog
          leadId={lead.id}
          open
          onOpenChange={(next) => setOpen(next ? "visit" : null)}
        />
      ) : null}
      {open === "status" ? (
        <ChangeStatusDialog
          leadId={lead.id}
          current={lead.status}
          open
          onOpenChange={(next) => setOpen(next ? "status" : null)}
        />
      ) : null}
      {open === "edit" ? (
        <EditLeadDialog lead={lead} open onOpenChange={(next) => setOpen(next ? "edit" : null)} />
      ) : null}
      <ConfirmDialog
        open={open === "archive"}
        onOpenChange={(next) => setOpen(next ? "archive" : null)}
        title={lead.archived ? "Bring this lead back?" : "Archive this lead?"}
        description={
          lead.archived
            ? "It shows in the Leads list again."
            : "It is hidden from the Leads list (Show archived finds it). Nothing is deleted; uploads still add its visits."
        }
        confirmLabel={lead.archived ? "Bring back" : "Archive"}
        pending={actions.archive.isPending || actions.unarchive.isPending}
        onConfirm={toggleArchive}
      />
    </div>
  );
}
