"use client";

import { format } from "date-fns";
import { CalendarDays } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fromDayString, toDayString, todayInIndia } from "@/lib/format/istDay";

interface ValidUntilFieldProps {
  id: string;
  /** "YYYY-MM-DD" (an India day). */
  value: string;
  onChange: (day: string) => void;
  invalid: boolean;
}

/** A quotation's last valid day: today (India) or later. */
export function ValidUntilField({ id, value, onChange, invalid }: ValidUntilFieldProps) {
  const [open, setOpen] = useState(false);
  const selected = fromDayString(value);
  const today = fromDayString(todayInIndia());
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            aria-invalid={invalid || undefined}
            className="w-full justify-start font-normal sm:w-56"
          />
        }
      >
        <CalendarDays data-icon="inline-start" />
        {selected ? format(selected, "EEE, d MMM yyyy") : "Pick a day"}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected ?? today}
          disabled={today ? { before: today } : undefined}
          onSelect={(day) => {
            if (day) onChange(toDayString(day));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
