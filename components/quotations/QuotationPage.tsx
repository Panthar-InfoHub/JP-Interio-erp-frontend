"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { ErrorState, NotFoundState } from "@/components/common/StateMessages";
import { Skeleton } from "@/components/ui/skeleton";
import { isApiError } from "@/lib/api/errors";

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
    >
      <ArrowLeft className="size-4" aria-hidden />
      {children}
    </Link>
  );
}

export function QuotationLoading() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-36 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}

/** A quotation (or the company details) that couldn't be loaded. */
export function QuotationProblem({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  // A bad id in the address is a 400 from the server; treat it like an unknown quotation.
  const notFound = isApiError(error) && (error.status === 404 || error.status === 400);
  return (
    <div className="rounded-xl border bg-card shadow-sm">
      {notFound ? (
        <NotFoundState title="Quotation not found" />
      ) : (
        <ErrorState error={error} onRetry={onRetry} />
      )}
    </div>
  );
}
