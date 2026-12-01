"use client";

import { TriangleAlert } from "lucide-react";
import Link from "next/link";

import { useZoneList } from "@/hooks/zones/useZones";
import { formatCount } from "@/lib/format/number";

// Active zones, A → Z (100 = the server's page maximum; there are far fewer zones).
const ACTIVE_ZONES = { status: "active", sort: "name", limit: 100 } as const;

/**
 * "Zones without a Zonal Head" (DEC-328), above the Zonal Head table (Admin): their ASMs
 * report to no one, so each zone links to its ASM list. Hidden when every active zone has
 * a Zonal Head (or while loading).
 */
export function NoHeadZonesBox() {
  const zones = useZoneList(ACTIVE_ZONES);
  const missing = (zones.data?.items ?? []).filter((zone) => !zone.zonalHead);
  if (missing.length === 0) return null;

  return (
    <div
      role="status"
      className="mb-4 flex flex-col gap-2 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm"
    >
      <p className="inline-flex items-center gap-2 font-semibold">
        <TriangleAlert className="size-4 text-warning" aria-hidden />
        Zones without a Zonal Head
      </p>
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {missing.map((zone) => (
          <li key={zone.id}>
            <Link
              href={`/org-chart/zones/${zone.id}`}
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              {zone.name}
            </Link>{" "}
            <span className="text-muted-foreground">
              ({formatCount(zone.counts.asms)} {zone.counts.asms === 1 ? "ASM" : "ASMs"})
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">Set a Zonal Head on the Zones page.</p>
    </div>
  );
}
