import { ChevronRightIcon } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { Link } from "react-router-dom";

interface Crumb {
  label: string;
  to: string;
}

interface PageHeaderProps {
  title: string;
  /** Pages above this one, such as Merchants for one merchant. */
  parents?: Crumb[];
  actions?: ReactNode;
}

/** The page's title row, at the top of the page itself. */
export function PageHeader({ title, parents = [], actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 pb-1">
      <div className="min-w-0">
        {parents.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-1">
            <ol className="flex items-center gap-1 text-xs text-muted-foreground">
              {parents.map((crumb) => (
                <Fragment key={crumb.to}>
                  <li>
                    <Link to={crumb.to} className="hover:text-navy-900">
                      {crumb.label}
                    </Link>
                  </li>
                  <li aria-hidden>
                    <ChevronRightIcon className="size-3" />
                  </li>
                </Fragment>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="truncate text-2xl text-navy-900">{title}</h1>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
