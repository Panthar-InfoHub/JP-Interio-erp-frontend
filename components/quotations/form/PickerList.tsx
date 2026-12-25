"use client";

import { Search } from "lucide-react";
import type { ReactNode } from "react";

import { ErrorState } from "@/components/common/StateMessages";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PICKER_LIMIT } from "@/hooks/quotations/useQuotations";
import { formatCount } from "@/lib/format/number";
import { cn } from "@/lib/utils";
import type { PageMeta } from "@/types/api-response";

interface PickerDialogProps<T> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  placeholder: string;
  search: string;
  onSearch: (search: string) => void;
  query: {
    data: { items: T[]; meta: PageMeta } | undefined;
    isPending: boolean;
    isFetching: boolean;
    error: unknown;
    refetch: () => unknown;
  };
  emptyText: string;
  getKey: (item: T) => string;
  onPick: (item: T) => void;
  children: (item: T) => ReactNode;
}

/** A pop-up to search on the server and pick one row (partners, products) for a quotation. */
export function PickerDialog<T>({
  open,
  onOpenChange,
  title,
  placeholder,
  search,
  onSearch,
  query,
  emptyText,
  getKey,
  onPick,
  children,
}: PickerDialogProps<T>) {
  const items = query.data?.items ?? [];
  const total = query.data?.meta.total ?? 0;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="grid min-w-0 gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              placeholder={placeholder}
              aria-label={placeholder}
              className="pl-8"
              maxLength={100}
              autoFocus
            />
          </div>
          <ul
            aria-label={title}
            aria-busy={query.isFetching}
            className={cn(
              "flex max-h-[50vh] flex-col gap-0.5 overflow-y-auto rounded-lg border p-1 transition-opacity",
              query.isFetching && query.data && "opacity-60",
            )}
          >
            {query.isPending ? (
              [0, 1, 2].map((index) => (
                <li key={index} className="p-2">
                  <Skeleton className="h-9 w-full" />
                </li>
              ))
            ) : query.error && !query.data ? (
              <li>
                <ErrorState error={query.error} onRetry={() => void query.refetch()} />
              </li>
            ) : items.length === 0 ? (
              <li className="px-2 py-6 text-center text-sm text-muted-foreground">{emptyText}</li>
            ) : (
              items.map((item) => (
                <li key={getKey(item)}>
                  <button
                    type="button"
                    onClick={() => onPick(item)}
                    className="flex w-full items-start gap-3 rounded-md p-2 text-left text-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    {children(item)}
                  </button>
                </li>
              ))
            )}
          </ul>
          {total > PICKER_LIMIT ? (
            <p className="text-xs text-muted-foreground">
              Showing the first {PICKER_LIMIT} of {formatCount(total)}. Type more to narrow it down.
            </p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
