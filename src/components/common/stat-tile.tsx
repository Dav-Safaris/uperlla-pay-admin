import { ArrowRightIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import {
  Panel,
  PanelBody,
  PanelFooter,
  PanelHeader,
} from "@/components/common/panel";
import { Skeleton } from "@/components/ui/skeleton";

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
    <Panel className={className}>
      <PanelBody>
        <PanelHeader
          label={label}
          value={loading ? <Skeleton className="h-7 w-16" /> : value}
          meta={meta}
          icon={icon}
        />
      </PanelBody>
      <PanelFooter>
        <span className="truncate">{caption}</span>
        {to && (
          <Link
            to={to}
            aria-label={`Open ${label.toLowerCase()}`}
            className="rounded p-0.5 text-navy-900 transition-transform hover:translate-x-0.5 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <ArrowRightIcon className="size-4" />
          </Link>
        )}
      </PanelFooter>
    </Panel>
  );
}
