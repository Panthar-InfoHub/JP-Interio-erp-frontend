"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { NoHeadZonesBox } from "@/components/org-chart/NoHeadZonesBox";
import { OrgTeamTable } from "@/components/org-chart/OrgTeamTable";
import { ZonalHeadTeamView } from "@/components/org-chart/ZonalHeadTeamScreen";
import { useAuthStore } from "@/stores/auth.store";

/**
 * Org chart (`users.view`, DEC-328) as tables, one level at a time:
 * Zonal Heads → (click) the ASMs of their zone → (click) an ASM's Sales Executives.
 * "View profile" on every row. Only people not switched off; Sub-Admins are not part of
 * the field chain (they stay on Staff). A Zonal Head starts on their own ASM list.
 */
export function OrgChartScreen() {
  const me = useAuthStore((state) => state.user);

  if (me?.role.key === "zonal_head") return <ZonalHeadTeamView id={me.id} own />;

  return (
    <>
      <PageHeader
        title="Org chart"
        description="Zonal Heads and their teams. Click a row to see the people under them; switched-off people are not shown."
      />
      <NoHeadZonesBox />
      <OrgTeamTable level="zonal_head" emptyText="Add a Zonal Head from the Staff page." />
    </>
  );
}
