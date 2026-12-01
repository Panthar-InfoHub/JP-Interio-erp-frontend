import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * A titled group of dashboard cards: 2 per row on phones, up to 4 on wide screens.
 * With `chart` (DEC-327) the cards sit on the left, 2 per row, and the chart in its own
 * box on the right; on phones and tablets the chart goes under the cards.
 */
export function StatSection({
  title,
  description,
  children,
  className,
  chart,
  chartTitle,
  chartNote,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  chart?: ReactNode;
  chartTitle?: string;
  /** A line under the chart title, e.g. which time the bars count. */
  chartNote?: string;
}) {
  return (
    <section className={cn("flex flex-col gap-3", className)} aria-label={title}>
      <div>
        <h2 className="text-base">{title}</h2>
        {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      </div>
      {chart ? (
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="grid grid-cols-2 content-start gap-3">{children}</div>
          <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
            {chartTitle ? (
              <div>
                <h3 className="text-sm font-semibold">{chartTitle}</h3>
                {chartNote ? <p className="text-xs text-muted-foreground">{chartNote}</p> : null}
              </div>
            ) : null}
            {chart}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{children}</div>
      )}
    </section>
  );
}
