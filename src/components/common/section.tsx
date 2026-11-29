import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** A labelled part of a page, with an optional one line description. */
export function Section({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        "flex min-w-0 flex-col gap-2.5 [&>section]:flex-1",
        className,
      )}
    >
      <div className="flex items-baseline gap-2">
        <h2 className="font-sans text-[13px] font-semibold tracking-normal text-navy-900">
          {title}
        </h2>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}
