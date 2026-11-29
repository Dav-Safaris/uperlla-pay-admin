import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** A labelled group of panels, so long pages read in clear parts. */
export function Section({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        "flex min-w-0 flex-col gap-2 [&>section]:flex-1",
        className,
      )}
    >
      <h2 className="text-sm font-medium text-navy-900">{title}</h2>
      {children}
    </section>
  );
}
