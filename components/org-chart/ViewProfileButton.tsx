"use client";

import { UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { currentAddress, withFrom } from "@/lib/navigation/returnTo";

/** The staff profile of this person, coming back here afterwards (`?from=`, DEC-283). */
export function useProfileHref() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  return (id: string) => withFrom(`/staff/${id}`, currentAddress(pathname, search));
}

/**
 * "View profile" at the right end of an Org chart row (DEC-328). It sits inside a clickable
 * row, so its click / Enter must not reach the row (which opens the next level).
 */
export function ViewProfileButton({ id, name }: { id: string; name: string }) {
  const profileHref = useProfileHref();
  return (
    <div
      className="flex justify-end"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<Link href={profileHref(id)} aria-label={`View ${name}'s profile`} />}
      >
        <UserRound data-icon="inline-start" />
        View profile
      </Button>
    </div>
  );
}
