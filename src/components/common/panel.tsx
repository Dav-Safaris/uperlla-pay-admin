import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

/** One clean white surface with a soft shadow. */
export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgb(16_31_56/0.06),0_1px_2px_rgb(16_31_56/0.04)]",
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
        "flex items-center justify-between gap-2 border-t border-navy-50 bg-navy-50/30 px-4 py-2.5 text-xs text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

interface PanelHeaderProps {
  label: string;
  value?: ReactNode;
  meta?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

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
        "flex items-start justify-between gap-3 px-4 pt-3.5 pb-3",
        className,
      )}
    >
      <div className="min-w-0 space-y-1">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        {value !== undefined && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-xl font-bold text-navy-900">
              {value}
            </span>
            {meta}
          </div>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {actions}
        {icon && <IconBox>{icon}</IconBox>}
      </div>
    </div>
  );
}

export function IconBox({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700 [&_svg]:size-4">
      {children}
    </span>
  );
}

const tones = {
  teal: "bg-teal-50 text-teal-700 ring-teal-200",
  red: "bg-red-50 text-red-700 ring-red-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  navy: "bg-navy-50 text-navy-600 ring-navy-100",
} as const;

export function Pill({
  tone = "navy",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset [&_svg]:size-3",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
