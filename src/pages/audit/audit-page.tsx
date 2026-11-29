import { useState } from "react";
import { Link } from "react-router-dom";

import { CursorPager } from "@/components/common/cursor-pager";
import {
  DataTable,
  EmptyRow,
  LoadingRows,
  Td,
  Th,
  Toolbar,
} from "@/components/common/data-table";
import { ALL, FilterSelect } from "@/components/common/filter-select";
import { PageHeader } from "@/components/common/page-header";
import { Panel, PanelBody, PanelHeader } from "@/components/common/panel";
import { SearchInput } from "@/components/common/search-input";
import { useCursorPages } from "@/hooks/use-cursor-pages";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useErrorToast } from "@/hooks/use-error-toast";
import { formatDateTime } from "@/lib/format";
import { actionLabel, actionOptions } from "@/lib/labels";
import { merchantPath, paymentPath } from "@/routes/paths";
import { useGetAuditQuery } from "@/store/requests/pay.requests";
import type { AuditEntry } from "@/types/pay.types";

const PAGE_SIZE = 30;

/** Links a target to its page when the dashboard has one. */
const targetLink = (target: string) => {
  if (target.startsWith("pi_")) return paymentPath(target);
  if (target.startsWith("mch_")) return merchantPath(target);
  return null;
};

const actorLabel = (entry: AuditEntry) => {
  const email = entry.details.staff_email;
  if (typeof email === "string") return email;
  if (entry.actor === "cli") return "Server command";
  if (entry.actor.startsWith("mch_")) return "Merchant";
  return entry.actor;
};

/** A short readable line from the details, without the fields shown elsewhere. */
const summary = (details: Record<string, unknown>) =>
  Object.entries(details)
    .filter(
      ([key, value]) =>
        !["staff_email", "ip"].includes(key) &&
        value !== null &&
        typeof value !== "object",
    )
    .map(([key, value]) => `${key.replaceAll("_", " ")} ${value}`)
    .join(", ");

export default function AuditPage() {
  const [action, setAction] = useState(ALL);
  const [target, setTarget] = useState("");
  const debouncedTarget = useDebouncedValue(target.trim());
  const pages = useCursorPages<number>();
  const { data, isLoading, isFetching, error } = useGetAuditQuery({
    action: action === ALL ? undefined : action,
    target: debouncedTarget || undefined,
    before: pages.cursor,
    limit: PAGE_SIZE,
  });
  useErrorToast(error, "Could not load the audit log");
  const filtered = action !== ALL || Boolean(debouncedTarget);

  return (
    <div className="grid gap-4">
      <PageHeader title="Audit log" />
      <Panel>
        <PanelBody>
          <PanelHeader
            label={filtered ? "Matching entries" : "Latest entries"}
          />
          <Toolbar>
            <FilterSelect
              label="Action"
              value={action}
              onChange={(value) => {
                setAction(value);
                pages.reset();
              }}
              allLabel="All actions"
              options={actionOptions}
              className="sm:w-56"
            />
            <SearchInput
              value={target}
              onChange={(event) => {
                setTarget(event.target.value);
                pages.reset();
              }}
              placeholder="Payment, merchant, key or staff id"
              aria-label="Filter by what was changed"
              className="sm:w-72"
            />
          </Toolbar>
          <DataTable className={isFetching ? "opacity-70" : undefined}>
            <thead>
              <tr>
                <Th>Action</Th>
                <Th className="hidden sm:table-cell">By</Th>
                <Th className="hidden md:table-cell">On</Th>
                <Th>When</Th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <LoadingRows columns={4} />}
              {data?.data.map((entry) => {
                const line = summary(entry.details);
                const link = targetLink(entry.target);
                return (
                  <tr key={entry.id}>
                    <Td>
                      <p className="text-navy-900">
                        {actionLabel(entry.action)}
                      </p>
                      {line && (
                        <p className="max-w-md truncate text-xs text-muted-foreground">
                          {line}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground sm:hidden">
                        {actorLabel(entry)}
                      </p>
                    </Td>
                    <Td className="hidden sm:table-cell">
                      <p className="text-navy-900">{actorLabel(entry)}</p>
                      {typeof entry.details.ip === "string" && (
                        <p className="text-xs text-muted-foreground">
                          {entry.details.ip}
                        </p>
                      )}
                    </Td>
                    <Td className="hidden md:table-cell">
                      {link ? (
                        <Link
                          to={link}
                          className="text-xs text-navy-900 hover:underline"
                        >
                          <code>{entry.target}</code>
                        </Link>
                      ) : (
                        <code className="text-xs text-muted-foreground">
                          {entry.target}
                        </code>
                      )}
                    </Td>
                    <Td className="whitespace-nowrap text-muted-foreground">
                      {formatDateTime(entry.created_at)}
                    </Td>
                  </tr>
                );
              })}
              {!isLoading && data?.data.length === 0 && (
                <EmptyRow columns={4}>
                  {filtered ? "No entries match." : "Nothing logged yet."}
                </EmptyRow>
              )}
            </tbody>
          </DataTable>
          <CursorPager
            page={pages.page}
            hasMore={Boolean(data?.has_more)}
            onNext={() => {
              const last = data?.data.at(-1);
              if (last) pages.next(last.id);
            }}
            onPrevious={pages.previous}
          />
        </PanelBody>
      </Panel>
    </div>
  );
}
