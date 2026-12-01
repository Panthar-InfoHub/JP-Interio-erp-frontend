"use client";

import { useParams } from "next/navigation";

import { NotFoundState } from "@/components/common/StateMessages";
import { OrgBreadcrumb, type Crumb } from "@/components/org-chart/OrgBreadcrumb";
import { OrgLoadState } from "@/components/org-chart/OrgLoadState";
import { OrgPersonHeader } from "@/components/org-chart/OrgPersonHeader";
import { OrgTeamTable } from "@/components/org-chart/OrgTeamTable";
import { useStaffMember } from "@/hooks/staff/useStaff";

/**
 * `/org-chart/asms/[id]`: one ASM and their Sales Executives (DEC-328). The path goes back
 * through their Zonal Head, or their zone when it has none. Out of view → 404.
 */
export function AsmTeamScreen() {
  const { id } = useParams<{ id: string }>();
  const member = useStaffMember(id);
  const person = member.data;

  const crumbs: Crumb[] = [{ label: "Org chart", href: "/org-chart" }];
  if (person?.parent?.role.key === "zonal_head") {
    crumbs.push({
      label: person.parent.name ?? "Zonal Head",
      href: `/org-chart/zonal-heads/${person.parent.id}`,
    });
  } else if (person?.zone) {
    crumbs.push({ label: person.zone.name, href: `/org-chart/zones/${person.zone.id}` });
  }
  crumbs.push({ label: person?.name ?? "ASM" });

  if (!person) {
    return (
      <>
        <OrgBreadcrumb items={[{ label: "Org chart", href: "/org-chart" }]} />
        <OrgLoadState
          error={member.error}
          notFoundTitle="ASM not found"
          onRetry={() => void member.refetch()}
        />
      </>
    );
  }

  if (person.role.key !== "asm") {
    return (
      <>
        <OrgBreadcrumb items={crumbs} />
        <div className="rounded-xl border bg-card shadow-sm">
          <NotFoundState
            title="Not an ASM"
            description="This person is not an ASM. Open them from the Staff page."
          />
        </div>
      </>
    );
  }

  return (
    <>
      <OrgBreadcrumb items={crumbs} />
      <OrgPersonHeader
        title={person.name ?? "Unnamed"}
        subtitle={`ASM · ${person.zone ? person.zone.name : "no zone"}${person.parent ? ` · reports to ${person.parent.name ?? "Unnamed"}` : ""}`}
        counts={person.counts}
        status={person.status}
        profileId={person.id}
      />
      <h2 className="mb-2 text-base">Sales Executives</h2>
      <OrgTeamTable
        level="sales_executive"
        managerId={person.id}
        emptyText="This ASM has no Sales Executives yet."
      />
    </>
  );
}
