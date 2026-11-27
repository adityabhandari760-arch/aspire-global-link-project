import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateUTC(
  dateInput: string | number | Date,
  monthFormat: "short" | "long" = "short"
): string {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: monthFormat,
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function getYearUTC(dateInput: string | number | Date): string {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return d.getUTCFullYear().toString();
}
