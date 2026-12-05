"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
import { useFormatter } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { PastCalendar } from "./past-calendar";

/** Past-date picker (today allowed), same look as the sign-up date of birth. */
export function DateField({
  id,
  value,
  onChange,
  invalid,
  disabled,
  placeholder,
  defaultYearsAgo = 5,
}: {
  id: string;
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  invalid?: boolean;
  disabled?: boolean;
  placeholder: string;
  defaultYearsAgo?: number;
}) {
  const format = useFormatter();
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            variant="outline"
            disabled={disabled}
            aria-invalid={invalid}
            className="w-full justify-between bg-transparent font-normal"
          />
        }
      >
        <span className={value ? undefined : "text-muted-foreground"}>
          {value
            ? format.dateTime(value, {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })
            : placeholder}
        </span>
        <CalendarIcon data-icon="inline-end" />
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <PastCalendar
          value={value}
          defaultYearsAgo={defaultYearsAgo}
          onSelect={(date) => {
            onChange(date);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
