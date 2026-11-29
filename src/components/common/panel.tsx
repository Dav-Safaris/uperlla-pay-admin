import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

/** A flat bordered surface. Uperlla Pay's panels have no shadow, only a hairline edge. */
export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-navy-100 bg-white",
        className,
      )}
      {...props}
    />
  );
}

export function PanelBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex-1", className)} {...props} />;
}

export function PanelFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 border-t border-navy-100 px-5 py-3 text-xs text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

interface PanelHeaderProps {
  label: string;
  /** Shown beside the title: a count, a status, or a headline amount. */
  value?: ReactNode;
  meta?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/** The title bar of a panel: title and value on the left, actions on the right. */
export function PanelHeader({
  label,
  value,
  meta,
  icon,
  actions,
  className,
}: PanelHeaderProps) {
  return (
    <div
      className={cn(
        "flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-navy-100 px-5 py-3",
        className,
      )}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {icon && <span className="text-teal-600 [&_svg]:size-4">{icon}</span>}
        <h2 className="font-sans text-sm font-semibold tracking-normal text-navy-900">
          {label}
        </h2>
        {value !== undefined && value !== null && (
          <span className="text-sm text-navy-500 tabular-nums">{value}</span>
        )}
        {meta}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

const tones = {
  teal: "bg-teal-50 text-teal-800 [&>i]:bg-teal-500",
  red: "bg-red-50 text-red-800 [&>i]:bg-red-500",
  amber: "bg-amber-50 text-amber-900 [&>i]:bg-amber-500",
  navy: "bg-navy-50 text-navy-600 [&>i]:bg-navy-300",
} as const;

/** A status label with a coloured dot. */
export function Pill({
  tone = "navy",
  className,
  children,
  ...props
}: ComponentProps<"span"> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-xs font-medium whitespace-nowrap",
        tones[tone],
        className,
      )}
      {...props}
    >
      <i aria-hidden className="size-1.5 shrink-0 rounded-full" />
      {children}
    </span>
  );
}
