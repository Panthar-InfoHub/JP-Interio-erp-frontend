import { ChevronRight } from "lucide-react";
import Link from "next/link";

export interface Crumb {
  label: string;
  href?: string;
}

/** "Org chart › TEST Pune ZH › TEST Pune ASM 1": the way back up the Org chart (DEC-328). */
export function OrgBreadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Org chart path" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1 text-sm">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="truncate font-semibold text-primary hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className="truncate text-muted-foreground"
                  aria-current={last ? "page" : undefined}
                >
                  {item.label}
                </span>
              )}
              {!last ? (
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
