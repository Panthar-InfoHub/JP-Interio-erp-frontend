"use client";

import { useState } from "react";
import { toast } from "sonner";

import { FormDialog } from "@/components/common/FormDialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field";
import { useStaffActions } from "@/hooks/staff/useStaffActions";
import type { Area } from "@/lib/api/subAdmins.api";
import { areaLabel, areaUnlocks, SUB_ADMIN_AREAS } from "@/lib/auth/roles";
import { errorMessage } from "@/lib/forms/serverErrors";
import type { StaffDetail } from "@/types/staff";

interface MakeSubAdminDialogProps {
  member: StaffDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Turn another Admin into a Sub-Admin (Module 20, DEC-347): tick the areas they keep (none
 * allowed; changeable later on Sub-Admins). They are logged out and log in again; everyone
 * who reported to them now reports to me (the server says how many). Mounted only while open.
 */
export function MakeSubAdminDialog({ member, open, onOpenChange }: MakeSubAdminDialogProps) {
  const { makeSubAdmin } = useStaffActions(member.id);
  const [areas, setAreas] = useState<Area[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const name = member.name ?? "this Admin";

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const ordered = SUB_ADMIN_AREAS.filter((area) => areas.includes(area));
    makeSubAdmin.mutate(ordered, {
      onSuccess: (reply) => {
        toast.success(reply.message ?? `${name} is now a Sub-Admin`);
        onOpenChange(false);
      },
      onError: (error) => setFormError(errorMessage(error)),
    });
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Make ${name} a Sub-Admin?`}
      description="They lose full Admin access and keep only the areas you tick. They are logged out and must log in again. Anyone who reported to them will report to you."
      submitLabel="Make Sub-Admin"
      pending={makeSubAdmin.isPending}
      onSubmit={save}
      formError={formError}
      destructive
      size="md"
    >
      <div className="grid gap-4">
        {SUB_ADMIN_AREAS.map((area) => (
          <Field key={area} orientation="horizontal">
            <Checkbox
              id={`demote-area-${area}`}
              checked={areas.includes(area)}
              onCheckedChange={(checked) =>
                setAreas((current) =>
                  checked ? [...current, area] : current.filter((item) => item !== area),
                )
              }
            />
            <FieldContent>
              <FieldLabel htmlFor={`demote-area-${area}`}>{areaLabel(area)}</FieldLabel>
              <FieldDescription>{areaUnlocks(area)}</FieldDescription>
            </FieldContent>
          </Field>
        ))}
        {areas.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No area ticked: they can only browse the catalog and do tasks given to them. Areas can
            be given later on the Sub-Admins page.
          </p>
        ) : null}
      </div>
    </FormDialog>
  );
}
