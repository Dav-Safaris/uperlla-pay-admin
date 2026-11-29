import { KeyRoundIcon, ReceiptTextIcon } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { DataTable, EmptyRow, Td, Th } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { Panel, PanelBody, PanelHeader, Pill } from "@/components/common/panel";
import { RowMenu } from "@/components/common/row-menu";
import { Section } from "@/components/common/section";
import { SecretDialog } from "@/components/common/secret-dialog";
import { MerchantStatusPill } from "@/components/common/status-pill";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useErrorToast } from "@/hooks/use-error-toast";
import { useToast } from "@/hooks/use-toast";
import { formatDate, formatDateTime, formatNumber } from "@/lib/format";
import { formatMoney, merchantStatus, paymentStatus } from "@/lib/labels";
import { paths } from "@/routes/paths";
import { useAppSelector } from "@/store/hooks";
import {
  useCreateKeyMutation,
  useGetMerchantQuery,
  useRevokeKeyMutation,
  useUpdateMerchantMutation,
} from "@/store/requests/pay.requests";
import { selectCan } from "@/store/slices/auth.slice";
import type {
  ApiKey,
  IssuedKey,
  MerchantDetail,
  MerchantStatus,
  Mode,
} from "@/types/pay.types";

const needsReason: MerchantStatus[] = ["suspended", "rejected"];

export default function MerchantPage() {
  const { id = "" } = useParams();
  const { data, isLoading, error } = useGetMerchantQuery(id);
  useErrorToast(error, "Could not load this merchant");
  const canManage = useAppSelector(selectCan("merchants.manage"));

  if (isLoading || !data) {
    return (
      <div className="grid gap-4">
        <PageHeader
          title="Merchant"
          parents={[{ label: "Merchants", to: paths.merchants }]}
        />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  const { merchant } = data;
  return (
    <div className="grid gap-5">
      <PageHeader
        title={merchant.name}
        parents={[{ label: "Merchants", to: paths.merchants }]}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link to={`${paths.payments}?merchant=${merchant.id}`}>
                <ReceiptTextIcon />
                Payments
              </Link>
            </Button>
            {canManage && <StatusMenu detail={data} />}
          </>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid min-w-0 gap-5">
          <KeysSection detail={data} />
          <EndpointsSection detail={data} />
        </div>
        <div className="grid gap-5">
          <Panel>
            <PanelBody>
              <PanelHeader
                label="Status"
                value={<MerchantStatusPill status={merchant.status} />}
              />
              <dl className="grid gap-2 border-t px-4 py-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Merchant id</dt>
                  <dd>
                    <code className="text-xs text-navy-900">{merchant.id}</code>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Joined</dt>
                  <dd className="text-navy-900">
                    {formatDate(merchant.created_at)}
                  </dd>
                </div>
              </dl>
            </PanelBody>
          </Panel>
          <VolumePanel detail={data} />
        </div>
      </div>
    </div>
  );
}

function StatusMenu({ detail }: { detail: MerchantDetail }) {
  const toast = useToast();
  const [update, { isLoading }] = useUpdateMerchantMutation();
  const [pending, setPending] = useState<MerchantStatus | null>(null);
  const [reason, setReason] = useState("");
  const current = detail.merchant.status;

  const apply = async (status: MerchantStatus, why?: string) => {
    try {
      await update({ id: detail.merchant.id, status, reason: why }).unwrap();
      toast.success(
        `${detail.merchant.name} is now ${merchantStatus[status].label.toLowerCase()}.`,
      );
      setPending(null);
      setReason("");
    } catch (failure) {
      toast.error(failure, "Could not change the status");
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" disabled={isLoading}>
            {isLoading && <Spinner />}
            Change status
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {(Object.keys(merchantStatus) as MerchantStatus[])
            .filter((status) => status !== current)
            .map((status) => (
              <DropdownMenuItem
                key={status}
                onSelect={() =>
                  needsReason.includes(status)
                    ? setPending(status)
                    : apply(status)
                }
              >
                {status === "approved"
                  ? "Approve"
                  : merchantStatus[status].label}
              </DropdownMenuItem>
            ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog
        open={Boolean(pending)}
        onOpenChange={(open) => !open && setPending(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading text-navy-900">
              {pending === "suspended" ? "Suspend" : "Reject"}{" "}
              {detail.merchant.name}
            </DialogTitle>
            <DialogDescription>
              {pending === "suspended"
                ? "Their keys stop working at once. The reason goes in the audit log."
                : "They cannot take payments. The reason goes in the audit log."}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Reason"
            aria-label="Reason"
            rows={3}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setPending(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={!reason.trim() || isLoading}
              onClick={() => pending && apply(pending, reason.trim())}
            >
              {isLoading && <Spinner />}
              {pending === "suspended" ? "Suspend" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function KeysSection({ detail }: { detail: MerchantDetail }) {
  const toast = useToast();
  const canManageKeys = useAppSelector(selectCan("keys.manage"));
  const [createKey, { isLoading: creating }] = useCreateKeyMutation();
  const [revokeKey] = useRevokeKeyMutation();
  const [issued, setIssued] = useState<IssuedKey | null>(null);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);
  const approved = detail.merchant.status === "approved";

  const issue = async (mode: Mode) => {
    try {
      setIssued(
        await createKey({ merchantId: detail.merchant.id, mode }).unwrap(),
      );
    } catch (failure) {
      toast.error(failure, "Could not issue the key");
    }
  };

  return (
    <Section title="API keys">
      <Panel>
        <DataTable>
          <thead>
            <tr>
              <Th>Key</Th>
              <Th className="hidden sm:table-cell">Last used</Th>
              <Th>State</Th>
              {canManageKeys && <Th className="w-10" />}
            </tr>
          </thead>
          <tbody>
            {detail.api_keys.map((key) => (
              <tr key={key.id}>
                <Td>
                  <code className="text-sm text-navy-900">{key.prefix}…</code>
                  <p className="text-xs text-muted-foreground">
                    {key.mode === "live" ? "Live" : "Test"}
                    {key.name ? `, ${key.name}` : ""}, issued{" "}
                    {formatDate(key.created_at)}
                  </p>
                </Td>
                <Td className="hidden text-muted-foreground sm:table-cell">
                  {formatDateTime(key.last_used_at)}
                </Td>
                <Td>
                  {key.revoked_at ? (
                    <Pill tone="red">Revoked</Pill>
                  ) : (
                    <Pill tone="teal">Active</Pill>
                  )}
                </Td>
                {canManageKeys && (
                  <Td>
                    {!key.revoked_at && (
                      <RowMenu label={key.prefix}>
                        <DropdownMenuItem
                          variant="destructive"
                          onSelect={() => setRevoking(key)}
                        >
                          Revoke key
                        </DropdownMenuItem>
                      </RowMenu>
                    )}
                  </Td>
                )}
              </tr>
            ))}
            {detail.api_keys.length === 0 && (
              <EmptyRow columns={canManageKeys ? 4 : 3}>No keys yet.</EmptyRow>
            )}
          </tbody>
        </DataTable>
        {canManageKeys && (
          <div className="flex flex-wrap items-center gap-2 border-t px-4 py-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => issue("test")}
              disabled={creating}
            >
              <KeyRoundIcon />
              Issue test key
            </Button>
            <Button
              size="sm"
              onClick={() => issue("live")}
              disabled={creating || !approved}
            >
              <KeyRoundIcon />
              Issue live key
            </Button>
            {!approved && (
              <span className="text-xs text-muted-foreground">
                Approve the merchant to issue live keys.
              </span>
            )}
          </div>
        )}
      </Panel>

      <SecretDialog
        open={Boolean(issued)}
        onClose={() => setIssued(null)}
        title={`${issued?.mode === "live" ? "Live" : "Test"} key issued`}
        description="Send it to the merchant securely. It is shown only once."
        secrets={issued ? [{ label: "Secret key", value: issued.secret }] : []}
      />
      <ConfirmDialog
        open={Boolean(revoking)}
        onOpenChange={(open) => !open && setRevoking(null)}
        title={`Revoke ${revoking?.prefix}…?`}
        description="Requests with this key fail from now on. The merchant needs a new key."
        confirmLabel="Revoke key"
        onConfirm={async () => {
          if (!revoking) return;
          try {
            await revokeKey({
              keyId: revoking.id,
              merchantId: detail.merchant.id,
            }).unwrap();
            toast.success("Key revoked");
          } catch (failure) {
            toast.error(failure, "Could not revoke the key");
          }
          setRevoking(null);
        }}
      />
    </Section>
  );
}

function EndpointsSection({ detail }: { detail: MerchantDetail }) {
  const endpoints = [
    ...detail.webhook_endpoints.live,
    ...detail.webhook_endpoints.test,
  ];
  return (
    <Section title="Webhook endpoints">
      <Panel>
        <DataTable>
          <thead>
            <tr>
              <Th>URL</Th>
              <Th className="hidden sm:table-cell">Events</Th>
              <Th>Mode</Th>
            </tr>
          </thead>
          <tbody>
            {endpoints.map((endpoint) => (
              <tr key={endpoint.id}>
                <Td className="max-w-72 truncate text-navy-900">
                  {endpoint.url}
                </Td>
                <Td className="hidden text-xs text-muted-foreground sm:table-cell">
                  {endpoint.enabled_events.includes("*")
                    ? "Every event"
                    : endpoint.enabled_events.join(", ")}
                </Td>
                <Td>
                  {endpoint.livemode ? (
                    <Pill tone="teal">Live</Pill>
                  ) : (
                    <Pill>Test</Pill>
                  )}
                </Td>
              </tr>
            ))}
            {endpoints.length === 0 && (
              <EmptyRow columns={3}>
                The merchant has not set up a webhook endpoint.
              </EmptyRow>
            )}
          </tbody>
        </DataTable>
      </Panel>
    </Section>
  );
}

function VolumePanel({ detail }: { detail: MerchantDetail }) {
  const live = detail.volume_30_days.filter((row) => row.mode === "live");
  const collected = live
    .filter((row) => row.status === "succeeded")
    .reduce((sum, row) => sum + row.amount, 0);
  return (
    <Panel>
      <PanelBody>
        <PanelHeader
          label="Live, last 30 days"
          value={formatMoney(collected)}
        />
        <ul className="grid gap-1.5 border-t px-4 py-3 text-sm">
          {live.map((row) => (
            <li key={row.status} className="flex justify-between">
              <span className="text-muted-foreground">
                {paymentStatus[row.status]?.label ?? row.status}
              </span>
              <span className="text-navy-900 tabular-nums">
                {formatNumber(row.count)}
              </span>
            </li>
          ))}
          {live.length === 0 && (
            <li className="text-muted-foreground">No live payments yet.</li>
          )}
        </ul>
      </PanelBody>
    </Panel>
  );
}
