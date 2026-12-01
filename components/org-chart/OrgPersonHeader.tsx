"use client";

import type { ReactNode } from "react";

import { StatusBadge } from "@/components/common/StatusBadge";
import { ViewProfileButton } from "@/components/org-chart/ViewProfileButton";
import { formatCount } from "@/lib/format/number";
import { STAFF_STATUS } from "@/lib/labels/staff";
import type { StaffTeamCounts } from "@/types/staff";

function plural(count: number, one: string, many = `${one}s`) {
  return `${formatCount(count)} ${count === 1 ? one : many}`;
}

/** "4 ASMs · 5 Sales Executives · 9 partners" from the counts the server sends. */
export function teamLine(counts: StaffTeamCounts | null | undefined): string | null {
  if (!counts) return null;
  const parts: string[] = [];
  if (counts.asms !== undefined) parts.push(plural(counts.asms, "ASM"));
  if (counts.salesExecutives !== undefined) {
    parts.push(plural(counts.salesExecutives, "Sales Executive"));
  }
  if (counts.partners !== undefined) parts.push(plural(counts.partners, "partner"));
  return parts.join(" · ");
}

/**
 * The person (or zone) a level belongs to, above its table (DEC-328): name, role / zone,
 * team sizes, and "View profile" for a person.
 */
export function OrgPersonHeader({
  title,
  subtitle,
  counts,
  status,
  profileId,
  extra,
}: {
  title: string;
  subtitle: string;
  counts?: StaffTeamCounts | null;
  status?: keyof typeof STAFF_STATUS;
  /** Shows "View profile" for this staff id. */
  profileId?: string;
  extra?: ReactNode;
}) {
  const team = teamLine(counts);
  const shownStatus = status && status !== "active" ? STAFF_STATUS[status] : null;
  return (
    <div className="mb-4 flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="truncate text-xl">{title}</h1>
          {shownStatus ? (
            <StatusBadge tone={shownStatus.tone}>{shownStatus.label}</StatusBadge>
          ) : null}
          {extra}
        </div>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
        {team ? <p className="mt-1 text-sm font-semibold">{team}</p> : null}
      </div>
      {profileId ? <ViewProfileButton id={profileId} name={title} /> : null}
    </div>
  );
}
