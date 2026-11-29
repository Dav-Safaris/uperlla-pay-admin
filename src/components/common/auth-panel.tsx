import type { ReactNode } from "react";

interface AuthPanelProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

/** A sign-in card's content: a heading, the form, then a link. */
export function AuthPanel({
  title,
  description,
  children,
  footer,
}: AuthPanelProps) {
  return (
    <div className="grid gap-6">
      <div className="space-y-1">
        <h1 className="text-xl text-navy-900">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
      {footer && <p className="text-sm text-muted-foreground">{footer}</p>}
    </div>
  );
}
