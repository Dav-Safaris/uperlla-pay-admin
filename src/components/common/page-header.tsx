import { Fragment, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronRightIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { PageHeaderSlot } from "@/components/common/page-header-slot";
import { paths } from "@/routes/paths";

interface Crumb {
  label: string;
  to: string;
}

interface PageHeaderProps {
  title: string;
  /** Pages between Overview and this one, such as Organisations for one organisation. */
  parents?: Crumb[];
  actions?: ReactNode;
}

/** Renders the breadcrumbs, page title and actions into the app's top bar. */
export function PageHeader({ title, parents = [], actions }: PageHeaderProps) {
  const slot = useContext(PageHeaderSlot);
  if (!slot) return null;
  const isOverview = title === "Overview" && parents.length === 0;
  const crumbs: Crumb[] = isOverview
    ? []
    : [{ label: "Overview", to: paths.overview }, ...parents];
  return createPortal(
    <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
      <div className="min-w-0">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb">
            <ol className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
              {crumbs.map((c) => (
                <Fragment key={c.to}>
                  <li className="shrink-0">
                    <Link to={c.to} className="hover:text-navy-900">
                      {c.label}
                    </Link>
                  </li>
                  <li aria-hidden className="shrink-0">
                    <ChevronRightIcon className="size-3" />
                  </li>
                </Fragment>
              ))}
              <li aria-current="page" className="truncate">
                {title}
              </li>
            </ol>
          </nav>
        )}
        <h1 className="truncate text-base text-navy-900 md:text-lg">{title}</h1>
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </div>,
    slot,
  );
}
