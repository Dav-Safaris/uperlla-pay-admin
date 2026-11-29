import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  ClockIcon,
  ReceiptTextIcon,
  StoreIcon,
  WebhookIcon,
} from "lucide-react";
import { useState } from "react";

import {
  DataTable,
  EmptyRow,
  LoadingRows,
  Td,
  Th,
} from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { Panel, PanelBody, PanelHeader } from "@/components/common/panel";
import { Section } from "@/components/common/section";
import { StatTile } from "@/components/common/stat-tile";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useErrorToast } from "@/hooks/use-error-toast";
import { formatNumber, formatPercent } from "@/lib/format";
import { formatMoney, methodLabel } from "@/lib/labels";
import { paths } from "@/routes/paths";
import { useGetOverviewQuery } from "@/store/requests/pay.requests";
import type { Mode, Overview, PaymentMethod } from "@/types/pay.types";

const open = new Set(["created", "requires_action", "processing", "pending"]);
const finished = new Set(["succeeded", "failed", "expired", "cancelled"]);

interface MethodRow {
  method: PaymentMethod;
  succeeded: number;
  failed: number;
  open: number;
  volume: number;
}

/** Folds the per status counts into one row per network. */
const summarise = (overview: Overview | undefined) => {
  const rows = new Map<PaymentMethod, MethodRow>();
  let total = 0;
  let succeeded = 0;
  let done = 0;
  let volume = 0;
  for (const entry of overview?.last_24_hours ?? []) {
    const row = rows.get(entry.method) ?? {
      method: entry.method,
      succeeded: 0,
      failed: 0,
      open: 0,
      volume: 0,
    };
    total += entry.count;
    if (entry.status === "succeeded") {
      row.succeeded += entry.count;
      row.volume += entry.amount;
      succeeded += entry.count;
      volume += entry.amount;
    } else if (open.has(entry.status)) {
      row.open += entry.count;
    } else {
      row.failed += entry.count;
    }
    if (finished.has(entry.status)) done += entry.count;
    rows.set(entry.method, row);
  }
  return {
    rows: [...rows.values()],
    total,
    volume,
    successRate: done ? succeeded / done : null,
  };
};

export default function OverviewPage() {
  const [mode, setMode] = useState<Mode>("live");
  const { data, isLoading, error } = useGetOverviewQuery(mode, {
    pollingInterval: 60_000,
  });
  useErrorToast(error, "Could not load the overview");
  const summary = summarise(data);

  return (
    <div className="grid gap-5">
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

      <Section title="Last 24 hours">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <StatTile
            label="Payments"
            value={formatNumber(summary.total)}
            icon={<ReceiptTextIcon />}
            caption={`${formatMoney(summary.volume)} collected`}
            to={paths.payments}
            loading={isLoading}
          />
          <StatTile
            label="Success rate"
            value={
              summary.successRate === null
                ? "No data"
                : formatPercent(summary.successRate)
            }
            icon={<CheckCircle2Icon />}
            caption="Of payments that finished"
            loading={isLoading}
          />
          <StatTile
            label="Failed webhooks"
            value={formatNumber(data?.failed_webhooks_24_hours)}
            icon={<WebhookIcon />}
            caption="Merchants that missed a notice"
            loading={isLoading}
          />
        </div>
      </Section>

      <Section title="Needs attention">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <StatTile
            label="Stuck payments"
            value={formatNumber(data?.stuck_payments)}
            icon={<ClockIcon />}
            caption="Open for more than 15 minutes"
            to={`${paths.payments}?status=pending`}
            loading={isLoading}
          />
          <StatTile
            label="Needs reconciliation"
            value={formatNumber(data?.needs_reconciliation)}
            icon={<AlertTriangleIcon />}
            caption="Automatic checks have ended"
            loading={isLoading}
          />
          <StatTile
            label="Merchants"
            value={formatNumber(data?.active_merchants)}
            icon={<StoreIcon />}
            caption={`${formatNumber(data?.pending_merchant_review)} waiting for review`}
            to={`${paths.merchants}?status=under_review`}
            loading={isLoading}
          />
        </div>
      </Section>

      <Section title="By network">
        <Panel>
          <PanelBody>
            <PanelHeader label="Payments in the last 24 hours" />
            <DataTable>
              <thead>
                <tr>
                  <Th>Network</Th>
                  <Th className="text-right">Succeeded</Th>
                  <Th className="text-right">Failed</Th>
                  <Th className="text-right">Open</Th>
                  <Th className="text-right">Collected</Th>
                </tr>
              </thead>
              <tbody>
                {isLoading && <LoadingRows columns={5} rows={2} />}
                {summary.rows.map((row) => (
                  <tr key={row.method}>
                    <Td className="font-medium text-navy-900">
                      {methodLabel[row.method]}
                    </Td>
                    <Td className="text-right tabular-nums">
                      {formatNumber(row.succeeded)}
                    </Td>
                    <Td className="text-right tabular-nums">
                      {formatNumber(row.failed)}
                    </Td>
                    <Td className="text-right tabular-nums">
                      {formatNumber(row.open)}
                    </Td>
                    <Td className="text-right whitespace-nowrap tabular-nums">
                      {formatMoney(row.volume)}
                    </Td>
                  </tr>
                ))}
                {!isLoading && summary.rows.length === 0 && (
                  <EmptyRow columns={5}>
                    No payments in the last 24 hours.
                  </EmptyRow>
                )}
              </tbody>
            </DataTable>
          </PanelBody>
        </Panel>
      </Section>
    </div>
  );
}
