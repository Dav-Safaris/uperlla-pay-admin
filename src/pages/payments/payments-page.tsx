import { XIcon } from "lucide-react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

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
import { ModePill, PaymentStatusPill } from "@/components/common/status-pill";
import { Button } from "@/components/ui/button";
import { useCursorPages } from "@/hooks/use-cursor-pages";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useErrorToast } from "@/hooks/use-error-toast";
import { formatDateTime } from "@/lib/format";
import { formatMoney, methodLabel, paymentStatusOptions } from "@/lib/labels";
import { paymentPath } from "@/routes/paths";
import { useSearchPaymentsQuery } from "@/store/requests/pay.requests";

const PAGE_SIZE = 25;

export default function PaymentsPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const merchantId = params.get("merchant") ?? undefined;
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(params.get("status") ?? ALL);
  const [mode, setMode] = useState(ALL);
  const query = useDebouncedValue(search.trim());
  const pages = useCursorPages<string>();
  const { data, isLoading, isFetching, error } = useSearchPaymentsQuery({
    query,
    status: status === ALL ? undefined : status,
    mode: mode === ALL ? undefined : mode,
    merchant_id: merchantId,
    starting_after: pages.cursor,
    limit: PAGE_SIZE,
  });
  useErrorToast(error, "Could not load payments");
  const filtered =
    Boolean(query) || status !== ALL || mode !== ALL || Boolean(merchantId);
  const merchantName = merchantId ? data?.data[0]?.merchant_name : undefined;
  const changeFilter = (apply: () => void) => {
    apply();
    pages.reset();
  };

  return (
    <div className="grid gap-4">
      <PageHeader title="Payments" />
      <Panel>
        <PanelBody>
          <PanelHeader
            label={filtered ? "Matching payments" : "Latest payments"}
          />
          <Toolbar>
            <SearchInput
              value={search}
              onChange={(event) =>
                changeFilter(() => setSearch(event.target.value))
              }
              placeholder="Phone, reference or payment id"
              aria-label="Search payments"
              className="sm:w-80"
              autoFocus
            />
            <FilterSelect
              label="Status"
              value={status}
              onChange={(value) => changeFilter(() => setStatus(value))}
              allLabel="All statuses"
              options={paymentStatusOptions}
            />
            <FilterSelect
              label="Mode"
              value={mode}
              onChange={(value) => changeFilter(() => setMode(value))}
              allLabel="Live and test"
              options={[
                { value: "live", label: "Live" },
                { value: "test", label: "Test" },
              ]}
              className="sm:w-36"
            />
            {merchantId && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setParams({});
                  pages.reset();
                }}
              >
                {merchantName ?? "One merchant"}
                <XIcon />
              </Button>
            )}
          </Toolbar>
          <DataTable className={isFetching ? "opacity-70" : undefined}>
            <thead>
              <tr>
                <Th>Payment</Th>
                <Th className="hidden md:table-cell">Customer</Th>
                <Th className="hidden lg:table-cell">Merchant</Th>
                <Th>Status</Th>
                <Th className="hidden sm:table-cell">Created</Th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <LoadingRows columns={5} />}
              {data?.data.map((payment) => (
                <tr
                  key={payment.id}
                  className="cursor-pointer hover:bg-navy-50/40"
                  onClick={() => navigate(paymentPath(payment.id))}
                >
                  <Td>
                    <p className="font-medium whitespace-nowrap text-navy-900 tabular-nums">
                      {formatMoney(payment.amount, payment.currency)}
                    </p>
                    <p className="max-w-56 truncate text-xs text-muted-foreground">
                      {payment.merchant_reference}
                    </p>
                  </Td>
                  <Td className="hidden md:table-cell">
                    <p className="text-navy-900 tabular-nums">
                      {payment.customer.phone}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {methodLabel[payment.payment_method]}
                    </p>
                  </Td>
                  <Td className="hidden text-navy-900 lg:table-cell">
                    {payment.merchant_name}
                  </Td>
                  <Td>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <PaymentStatusPill status={payment.status} />
                      {!payment.livemode && <ModePill livemode={false} />}
                    </div>
                  </Td>
                  <Td className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">
                    {formatDateTime(payment.created_at)}
                  </Td>
                </tr>
              ))}
              {!isLoading && data?.data.length === 0 && (
                <EmptyRow columns={5}>
                  {filtered ? "No payments match." : "No payments yet."}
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
