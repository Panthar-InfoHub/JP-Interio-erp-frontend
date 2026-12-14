"use client";

import { UserPlus } from "lucide-react";

import { EmptyState, ErrorState } from "@/components/common/StateMessages";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useOnboardingDrafts } from "@/hooks/partners/useAdminOnboarding";
import { formatDate } from "@/lib/format/date";
import { formatPhone } from "@/lib/format/phone";
import { ONBOARDING_STEP_LABELS } from "@/lib/labels/partner";

interface OnboardingDraftsProps {
  onContinue: (partnerId: string) => void;
  onStartNew: () => void;
}

/**
 * The first screen of "Add partner" (F14, DEC-342): the partners I started and didn't finish,
 * each with Continue, and "Start a new partner". The server removes a draft after a month.
 */
export function OnboardingDrafts({ onContinue, onStartNew }: OnboardingDraftsProps) {
  const drafts = useOnboardingDrafts();
  const startButton = (
    <Button onClick={onStartNew}>
      <UserPlus data-icon="inline-start" />
      Start a new partner
    </Button>
  );

  return (
    <Card className="max-w-4xl">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <CardTitle>My unfinished partners</CardTitle>
          <CardDescription>
            Partners you started adding. Each is removed a month after it was started.
          </CardDescription>
        </div>
        {drafts.data && drafts.data.length > 0 ? startButton : null}
      </CardHeader>
      <CardContent>
        {drafts.isPending ? (
          <div className="flex flex-col gap-2" aria-busy="true" aria-label="Loading">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        ) : drafts.isError ? (
          <ErrorState error={drafts.error} onRetry={() => void drafts.refetch()} />
        ) : drafts.data.length === 0 ? (
          <EmptyState
            title="No unfinished partners"
            description="Start adding a partner: their mobile number, ASM, details, bank or UPI and KYC."
            action={startButton}
          />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Partner</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>Next step</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Removed on</TableHead>
                  <TableHead>
                    <span className="sr-only">Action</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {drafts.data.map((draft) => (
                  <TableRow key={draft.partnerId}>
                    <TableCell>
                      <span className="font-medium">{draft.name ?? "—"}</span>
                      {draft.businessName ? (
                        <span className="block text-xs text-muted-foreground">
                          {draft.businessName}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{formatPhone(draft.phone)}</TableCell>
                    <TableCell>{ONBOARDING_STEP_LABELS[draft.currentStep]}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(draft.startedAt)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(draft.removedAfter)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onContinue(draft.partnerId)}
                      >
                        Continue
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
