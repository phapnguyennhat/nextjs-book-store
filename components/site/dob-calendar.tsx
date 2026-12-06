"use client";

import { subYears } from "date-fns";
import { enUS, vi } from "react-day-picker/locale";
import { useLocale } from "next-intl";

import { Calendar } from "@/components/ui/calendar";

const calendarLocales = { vi, en: enUS };

// Mounted only while the popover is open, so "today" is read at interaction time, not at prerender.
export function DobCalendar({
  value,
  onSelect,
}: {
  value: Date | undefined;
  onSelect: (date: Date | undefined) => void;
}) {
  const locale = useLocale();
  const today = new Date();
  return (
    <Calendar
      mode="single"
      locale={calendarLocales[locale]}
      className="[--cell-size:--spacing(9)]"
      captionLayout="dropdown"
      selected={value}
      defaultMonth={value ?? subYears(today, 20)}
      startMonth={new Date(1920, 0)}
      endMonth={today}
      disabled={{ after: today }}
      onSelect={onSelect}
    />
  );
}
