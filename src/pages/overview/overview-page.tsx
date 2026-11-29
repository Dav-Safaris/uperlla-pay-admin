import { ArrowRightIcon, CheckCircle2Icon } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { PageHeader } from "@/components/common/page-header";
import { Panel, PanelHeader } from "@/components/common/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useErrorToast } from "@/hooks/use-error-toast";
import { formatNumber, formatPercent } from "@/lib/format";
import { formatMoney, methodLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { paths } from "@/routes/paths";
import { useGetOverviewQuery } from "@/store/requests/pay.requests";
import type { Mode, Overview, PaymentMethod } from "@/types/pay.types";

const openStatuses = new Set([
  "created",
  "requires_action",
  "processing",
  "pending",
]);
const finishedStatuses = new Set([
  "succeeded",
  "failed",
  "expired",
  "cancelled",
]);

interface NetworkRow {
  method: PaymentMethod;
  succeeded: number;
  failed: number;
  open: number;
  collected: number;
}

/** Folds the per status counts into totals and one row per network. */
const summarise = (overview: Overview | undefined) => {
  const networks = new Map<PaymentMethod, NetworkRow>();
  let total = 0;
  let succeeded = 0;
  let finished = 0;
  let collected = 0;
  for (const entry of overview?.last_24_hours ?? []) {
    const row = networks.get(entry.method) ?? {
      method: entry.method,
      succeeded: 0,
      failed: 0,
      open: 0,
      collected: 0,
    };
    total += entry.count;
    if (entry.status === "succeeded") {
      row.succeeded += entry.count;
      row.collected += entry.amount;
      succeeded += entry.count;
      collected += entry.amount;
    } else if (openStatuses.has(entry.status)) {
      row.open += entry.count;
    } else {
      row.failed += entry.count;
    }
    if (finishedStatuses.has(entry.status)) finished += entry.count;
    networks.set(entry.method, row);
  }
  return {
    networks: [...networks.values()],
    total,
    collected,
    successRate: finished ? succeeded / finished : null,
  };
};

export default function OverviewPage() {
  const [mode, setMode] = useState<Mode>("live");
  const { data, isLoading, error } = useGetOverviewQuery(mode, {
    pollingInterval: 60_000,
  });
  useErrorToast(error, "Could not load the overview");
  const summary = summarise(data);

  const attention = [
    {
      label: "Stuck payments",
      detail: "Open for more than 15 minutes",
      count: data?.stuck_payments ?? 0,
      to: `${paths.payments}?status=pending`,
      tone: "amber" as const,
    },
    {
      label: "Needs reconciliation",
      detail: "Automatic checks have ended. Confirm with the provider.",
      count: data?.needs_reconciliation ?? 0,
      to: paths.payments,
      tone: "red" as const,
    },
    {
      label: "Failed webhooks",
      detail: "Merchants that missed a notice in the last day",
      count: data?.failed_webhooks_24_hours ?? 0,
      to: paths.payments,
      tone: "red" as const,
    },
    {
      label: "Merchants waiting for review",
      detail: "Submitted or under review",
      count: data?.pending_merchant_review ?? 0,
      to: `${paths.merchants}?status=under_review`,
      tone: "amber" as const,
    },
  ].filter((item) => item.count > 0);

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Overview"
        actions={
          <Tabs value={mode} onValueChange={(value) => setMode(value as Mode)}>
            <TabsList>
              <TabsTrigger value="live">Live</TabsTrigger>
              <TabsTrigger value="test">Test</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />

      <Panel>
        {/* A 1px gap over a tinted background draws single dividers at every breakpoint. */}
        <div className="grid gap-px bg-navy-100 sm:grid-cols-2 lg:grid-cols-4">
          <Metric
            label="Collected, last 24 hours"
            value={formatMoney(summary.collected)}
            caption={`${formatNumber(data?.active_merchants)} active merchants`}
            loading={isLoading}
            emphasis
          />
          <Metric
            label="Payments"
            value={formatNumber(summary.total)}
            caption="Created in the last 24 hours"
            loading={isLoading}
          />
          <Metric
            label="Success rate"
            value={
              summary.successRate === null
                ? "No data"
                : formatPercent(summary.successRate)
            }
            caption="Of payments that finished"
            loading={isLoading}
          />
          <Metric
            label="Failed webhooks"
            value={formatNumber(data?.failed_webhooks_24_hours)}
            caption="Last 24 hours"
            loading={isLoading}
          />
        </div>
      </Panel>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Panel>
          <PanelHeader
            label="Needs attention"
            value={isLoading ? undefined : attention.length || undefined}
          />
          {isLoading ? (
            <div className="grid gap-3 p-5">
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
            </div>
          ) : attention.length === 0 ? (
            <div className="flex items-center gap-3 px-5 py-6 text-sm text-navy-600">
              <CheckCircle2Icon className="size-5 text-teal-600" />
              Nothing needs attention right now.
            </div>
          ) : (
            <ul>
              {attention.map((item) => (
                <li
                  key={item.label}
                  className="border-b border-navy-50 last:border-b-0"
                >
                  <Link
                    to={item.to}
                    className="group flex items-center gap-3 px-5 py-3.5 hover:bg-navy-50/50"
                  >
                    <span
                      className={cn(
                        "size-2 shrink-0 rounded-full",
                        item.tone === "red" ? "bg-red-500" : "bg-amber-500",
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-navy-900">
                        {item.label}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {item.detail}
                      </span>
                    </span>
                    <span className="text-lg font-semibold text-navy-900 tabular-nums">
                      {formatNumber(item.count)}
                    </span>
                    <ArrowRightIcon className="size-4 text-navy-300 transition-transform group-hover:translate-x-0.5 group-hover:text-navy-700" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <PanelHeader label="By network" value="Last 24 hours" />
          {isLoading ? (
            <div className="grid gap-3 p-5">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : summary.networks.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted-foreground">
              No payments in the last 24 hours.
            </p>
          ) : (
            <ul className="grid gap-5 p-5">
              {summary.networks.map((network) => (
                <NetworkBar key={network.method} network={network} />
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  caption,
  loading,
  emphasis,
}: {
  label: string;
  value: string;
  caption: string;
  loading?: boolean;
  emphasis?: boolean;
}) {
  return (
    <div className="grid gap-1 bg-white px-5 py-4">
      <span className="text-xs text-muted-foreground">{label}</span>
      {loading ? (
        <Skeleton className="h-8 w-28" />
      ) : (
        <span
          className={cn(
            "font-heading text-2xl font-bold tracking-tight tabular-nums",
            emphasis ? "text-teal-700" : "text-navy-900",
          )}
        >
          {value}
        </span>
      )}
      <span className="text-xs text-navy-400">{caption}</span>
    </div>
  );
}

/** One network's payments as a proportion bar: succeeded, still open, failed. */
function NetworkBar({ network }: { network: NetworkRow }) {
  const total = network.succeeded + network.open + network.failed || 1;
  const parts = [
    { label: "Succeeded", count: network.succeeded, color: "bg-teal-500" },
    { label: "Open", count: network.open, color: "bg-amber-400" },
    { label: "Failed", count: network.failed, color: "bg-red-400" },
  ];
  return (
    <li className="grid gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-navy-900">
          {methodLabel[network.method]}
        </span>
        <span className="text-sm text-navy-600 tabular-nums">
          {formatMoney(network.collected)}
        </span>
      </div>
      <div className="flex h-2 overflow-hidden rounded-full bg-navy-50">
        {parts.map((part) =>
          part.count ? (
            <span
              key={part.label}
              className={part.color}
              style={{ width: `${(part.count / total) * 100}%` }}
            />
          ) : null,
        )}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {parts.map((part) => (
          <span key={part.label} className="flex items-center gap-1.5">
            <i
              aria-hidden
              className={cn("size-1.5 rounded-full", part.color)}
            />
            {part.label} {formatNumber(part.count)}
          </span>
        ))}
      </div>
    </li>
  );
}
