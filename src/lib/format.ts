import { env } from "@/config/env";

const STATUS_MESSAGES: Record<number, string> = {
  400: "Check the details and try again.",
  401: "Your session ended. Sign in again.",
  403: "You do not have permission to do that.",
  404: "That item no longer exists.",
  409: "That clashes with something that already exists.",
  410: "That link has expired.",
  413: "That is too large to upload.",
  429: "Too many attempts. Wait a minute and try again.",
};

/** The gateway's stable error code, such as "password_change_required". */
export const getErrorCode = (error: unknown) =>
  (error as { data?: { error?: { code?: string } } } | undefined)?.data?.error
    ?.code;

/** Turns any failed request into one short sentence a person can act on. */
export const getErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Try again.",
) => {
  if (!error || typeof error !== "object") return fallback;
  const { status, data } = error as {
    status?: number | string;
    data?: { error?: { message?: string } };
  };
  if (status === "FETCH_ERROR") {
    return "Cannot reach Uperlla Pay. Check your connection and try again.";
  }
  if (status === "TIMEOUT_ERROR") {
    return "Uperlla Pay is taking too long to answer. Try again.";
  }
  if (status === "PARSING_ERROR") {
    return "Something went wrong on our side. Try again in a moment.";
  }
  // The gateway writes its messages for people, so they are shown as they are.
  const raw = data?.error?.message;
  if (raw) return raw;
  if (typeof status === "number") {
    if (status >= 500) {
      return "Something went wrong on our side. Try again in a moment.";
    }
    return STATUS_MESSAGES[status] ?? fallback;
  }
  return fallback;
};

const dateFormat = new Intl.DateTimeFormat("en-UG", {
  timeZone: env.timezone,
  dateStyle: "medium",
});

export const formatDate = (iso: string | null | undefined) =>
  iso ? dateFormat.format(new Date(iso)) : "Never";

export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const number = new Intl.NumberFormat("en-UG");
export const formatNumber = (value: number | null | undefined) =>
  number.format(value ?? 0);
export const formatUgx = (value: number | null | undefined) =>
  `UGX ${number.format(Math.round(value ?? 0))}`;

const dateTime = new Intl.DateTimeFormat("en-UG", {
  timeZone: env.timezone,
  dateStyle: "medium",
  timeStyle: "short",
});
export const formatDateTime = (iso: string | null | undefined) =>
  iso ? dateTime.format(new Date(iso)) : "Never";

const preciseTime = new Intl.DateTimeFormat("en-UG", {
  timeZone: env.timezone,
  dateStyle: "medium",
  timeStyle: "medium",
});
/** Down to the second, for tracker packets and commands. */
export const formatPreciseTime = (iso: string | null | undefined) =>
  iso ? preciseTime.format(new Date(iso)) : "Never";

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
/** "2 minutes ago" style, for last seen times. */
export const timeAgo = (iso: string | null | undefined, now = Date.now()) => {
  if (!iso) return "Never";
  // The caller's clock ticks slowly, so something newer than it reads as just now.
  const seconds = Math.min(0, Math.round((Date.parse(iso) - now) / 1000));
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ["second", 60],
    ["minute", 60],
    ["hour", 24],
    ["day", 30],
    ["month", 12],
  ];
  let value = seconds;
  for (const [unit, size] of steps) {
    if (Math.abs(value) < size) return relative.format(value, unit);
    value = Math.round(value / size);
  }
  return relative.format(value, "year");
};

export const todayIso = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: env.timezone }).format(
    new Date(),
  );

const monthFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: env.timezone,
  month: "short",
  year: "numeric",
});
/** "2026-11" becomes "Nov 2026". Noon avoids a month edge in any time zone. */
export const formatMonth = (month: string) =>
  monthFormat.format(new Date(`${month}-15T12:00:00+03:00`));

const compact = new Intl.NumberFormat("en-UG", {
  notation: "compact",
  maximumFractionDigits: 1,
});
export const formatCompact = (value: number) => compact.format(value);

export const formatPercent = (value: number) => `${Math.round(value * 100)}%`;
