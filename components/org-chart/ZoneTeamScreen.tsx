"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { StatusBadge } from "@/components/common/StatusBadge";
import { OrgBreadcrumb } from "@/components/org-chart/OrgBreadcrumb";
import { OrgLoadState } from "@/components/org-chart/OrgLoadState";
import { OrgPersonHeader } from "@/components/org-chart/OrgPersonHeader";
import { OrgTeamTable } from "@/components/org-chart/OrgTeamTable";
import { useZone } from "@/hooks/zones/useZones";

/**
 * `/org-chart/zones/[id]`: the ASMs of a zone, reached from "Zones without a Zonal Head"
 * (DEC-328). If the zone has a Zonal Head by now, the header links to them.
 */
export function ZoneTeamScreen() {
  const { id } = useParams<{ id: string }>();
  const zone = useZone(id);
  const data = zone.data;
  const crumbs = [{ label: "Org chart", href: "/org-chart" }, { label: data ? data.name : "Zone" }];

  if (!data) {
    return (
      <>
        <OrgBreadcrumb items={crumbs} />
        <OrgLoadState
          error={zone.error}
          notFoundTitle="Zone not found"
          onRetry={() => void zone.refetch()}
        />
      </>
    );
  }

  return (
    <>
      <OrgBreadcrumb items={crumbs} />
      <OrgPersonHeader
        title={`${data.name} (${data.code})`}
        subtitle={
          data.status === "active" ? "Zone" : "Zone · switched off (its people are not shown)"
        }
        counts={data.counts}
        extra={
          data.zonalHead ? (
            <Link
              href={`/org-chart/zonal-heads/${data.zonalHead.id}`}
              className="text-sm font-semibold text-primary hover:underline"
            >
              Zonal Head: {data.zonalHead.name ?? "Unnamed"}
            </Link>
          ) : (
            <StatusBadge tone="warning">No Zonal Head</StatusBadge>
          )
        }
      />
      <h2 className="mb-2 text-base">ASMs in {data.name}</h2>
      <OrgTeamTable level="asm" zoneId={data.id} emptyText="This zone has no ASMs." />
    </>
  );
}
