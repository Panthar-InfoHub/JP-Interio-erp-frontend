"use client";

import { useParams } from "next/navigation";

import { EmptyState, NotFoundState } from "@/components/common/StateMessages";
import { OrgBreadcrumb, type Crumb } from "@/components/org-chart/OrgBreadcrumb";
import { OrgLoadState } from "@/components/org-chart/OrgLoadState";
import { OrgPersonHeader } from "@/components/org-chart/OrgPersonHeader";
import { OrgTeamTable } from "@/components/org-chart/OrgTeamTable";
import { useStaffMember } from "@/hooks/staff/useStaff";

/**
 * One Zonal Head and the ASMs of their zone (DEC-328: every ASM in the zone). A Zonal
 * Head with no zone has no ASMs. Also what a Zonal Head sees when they open the Org chart
 * (their own list, `own`). Out of view → 404 from the server.
 */
export function ZonalHeadTeamView({ id, own = false }: { id: string; own?: boolean }) {
  const member = useStaffMember(id);
  const person = member.data;
  const name = person?.name ?? "Unnamed";
  const crumbs: Crumb[] = own
    ? [{ label: "Org chart" }]
    : [{ label: "Org chart", href: "/org-chart" }, { label: name }];

  if (!person) {
    return (
      <>
        {!own ? <OrgBreadcrumb items={[{ label: "Org chart", href: "/org-chart" }]} /> : null}
        <OrgLoadState
          error={member.error}
          notFoundTitle="Zonal Head not found"
          onRetry={() => void member.refetch()}
        />
      </>
    );
  }

  if (person.role.key !== "zonal_head") {
    return (
      <>
        <OrgBreadcrumb items={crumbs} />
        <div className="rounded-xl border bg-card shadow-sm">
          <NotFoundState
            title="Not a Zonal Head"
            description="This person is not a Zonal Head. Open them from the Staff page."
          />
        </div>
      </>
    );
  }

  return (
    <>
      <OrgBreadcrumb items={crumbs} />
      <OrgPersonHeader
        title={name}
        subtitle={`Zonal Head · ${person.zone ? `${person.zone.name} (${person.zone.code})` : "no zone yet"}`}
        counts={person.counts}
        status={person.status}
        profileId={person.id}
      />
      <h2 className="mb-2 text-base">ASMs in {person.zone ? person.zone.name : "this zone"}</h2>
      {person.zone ? (
        <OrgTeamTable
          level="asm"
          zoneId={person.zone.id}
          emptyText="This zone has no ASMs yet. Add one from the Staff page."
        />
      ) : (
        <div className="rounded-xl border bg-card shadow-sm">
          <EmptyState
            title="No zone yet"
            description="This Zonal Head is not in charge of a zone, so there are no ASMs under them. Put them in charge of a zone on the Zones page."
          />
        </div>
      )}
    </>
  );
}

/** `/org-chart/zonal-heads/[id]`. */
export function ZonalHeadTeamScreen() {
  const { id } = useParams<{ id: string }>();
  return <ZonalHeadTeamView id={id} />;
}
