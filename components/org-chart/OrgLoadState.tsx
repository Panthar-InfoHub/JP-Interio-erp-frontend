import { ErrorState, NotFoundState } from "@/components/common/StateMessages";
import { Skeleton } from "@/components/ui/skeleton";
import { isApiError } from "@/lib/api/errors";

/** Loading / not found / error for an Org chart level while its person or zone loads. */
export function OrgLoadState({
  error,
  notFoundTitle,
  onRetry,
}: {
  /** Null while loading. */
  error: unknown;
  notFoundTitle: string;
  onRetry: () => void;
}) {
  if (!error) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-10 w-full max-w-sm" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }
  const notFound = isApiError(error) && error.status === 404;
  return (
    <div className="rounded-xl border bg-card shadow-sm">
      {notFound ? (
        <NotFoundState title={notFoundTitle} />
      ) : (
        <ErrorState error={error} onRetry={onRetry} />
      )}
    </div>
  );
}
