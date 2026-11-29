import { ArrowRightIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StatTileProps {
  label: string;
  value: ReactNode;
  meta?: ReactNode;
  icon: ReactNode;
  caption: ReactNode;
  to?: string;
  loading?: boolean;
  className?: string;
}

/** A clean white card for one number: label and icon, the value, then a short caption. */
export function StatTile({
  label,
  value,
  meta,
  icon,
  caption,
  to,
  loading,
  className,
}: StatTileProps) {
  return (
    <section
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-navy-100 bg-white p-4",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="text-teal-600 [&_svg]:size-4">{icon}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <span className="font-heading text-2xl font-bold text-navy-900 tabular-nums">
            {value}
          </span>
        )}
        {meta}
      </div>
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="truncate">{caption}</span>
        {to && (
          <Link
            to={to}
            aria-label={`Open ${label.toLowerCase()}`}
            className="rounded p-0.5 text-navy-400 transition-colors hover:text-navy-900 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <ArrowRightIcon className="size-4" />
          </Link>
        )}
      </div>
    </section>
  );
}
