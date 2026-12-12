"use client";

import type { FormEventHandler, ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

interface StepCardProps {
  title: string;
  description?: ReactNode;
  /** The form's submit handler: saves this step. */
  onSubmit: FormEventHandler<HTMLFormElement>;
  pending: boolean;
  /** e.g. while a file is uploading. */
  disabled?: boolean;
  submitLabel?: string;
  children: ReactNode;
}

/** One step of "Add partner" (F14): a card with the step's form and a Next button. */
export function StepCard({
  title,
  description,
  onSubmit,
  pending,
  disabled = false,
  submitLabel = "Save and next",
  children,
}: StepCardProps) {
  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
          {children}
          <div className="flex justify-end border-t pt-4">
            <Button type="submit" disabled={pending || disabled}>
              {pending ? <Spinner data-icon="inline-start" /> : null}
              {submitLabel}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
