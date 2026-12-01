"use client";

import Link from "next/link";

import { cn } from "@/lib/utils";

export interface HBarItem {
  key: string;
  label: string;
  /** What the bar length measures (one measure per chart). */
  value: number;
  /** The exact value as text, shown at the bar's tip, e.g. "12" or "₹12,400 · 8 payouts". */
  valueText: string;
  /** Opens the matching list (only when that list shows exactly these rows). */
  href?: string;
}

export interface HBarGroup {
  /** Small heading over a group of bars, e.g. "Waiting now". */
  title?: string;
  items: HBarItem[];
}

/**
 * Horizontal bars in plain HTML (DEC-236, DEC-327): one measure, one colour, one baseline,
 * so the length is the only thing compared. Bars ≤ 20px, rounded at the value end; the exact
 * value sits at the tip in text colour (no hover needed to read it). A row with `href` is a
 * link to the list it counts. Several groups share ONE scale so their bars compare fairly.
 */
export function HBarChart({
  groups,
  label,
  className,
}: {
  groups: HBarGroup[];
  /** Read out by screen readers, e.g. "Open requests by stage". */
  label: string;
  className?: string;
}) {
  const max = Math.max(1, ...groups.flatMap((group) => group.items.map((item) => item.value)));

  return (
    <div className={cn("flex flex-col gap-4", className)} role="group" aria-label={label}>
      {groups.map((group, index) => (
        <div key={group.title ?? index} className="flex flex-col gap-1.5">
          {group.title ? (
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {group.title}
            </p>
          ) : null}
          <ul className="flex flex-col gap-1">
            {group.items.map((item) => (
              <li key={item.key}>
                <BarRow item={item} max={max} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function BarRow({ item, max }: { item: HBarItem; max: number }) {
  // The longest bar uses 70% of the track, leaving room for its value at the tip.
  const width = item.value > 0 ? Math.max((item.value / max) * 70, 1.5) : 0;
  const content = (
    <>
      <span className="truncate text-sm">{item.label}</span>
      <span className="flex min-w-0 items-center gap-2">
        {width > 0 ? (
          <span
            aria-hidden
            className="h-5 shrink-0 rounded-r-[4px] bg-chart-1"
            style={{ width: `${width}%`, minWidth: "4px" }}
          />
        ) : null}
        <span className="truncate text-xs font-semibold tabular-nums">{item.valueText}</span>
      </span>
    </>
  );
  const rowClass =
    "grid grid-cols-[minmax(0,8.5rem)_1fr] items-center gap-3 rounded-md px-1.5 py-1 sm:grid-cols-[minmax(0,10rem)_1fr]";

  if (!item.href) {
    return (
      <div className={rowClass} aria-label={`${item.label}: ${item.valueText}`}>
        {content}
      </div>
    );
  }
  return (
    <Link
      href={item.href}
      aria-label={`${item.label}: ${item.valueText}. Open the list`}
      className={cn(
        rowClass,
        "transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50",
      )}
    >
      {content}
    </Link>
  );
}
