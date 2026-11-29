import { RefreshCwIcon, RotateCcwIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";

import { DataTable, EmptyRow, Td, Th } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { Panel, PanelBody, PanelHeader, Pill } from "@/components/common/panel";
import { Section } from "@/components/common/section";
import {
  MerchantStatusPill,
  ModePill,
  PaymentStatusPill,
} from "@/components/common/status-pill";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useErrorToast } from "@/hooks/use-error-toast";
import { useToast } from "@/hooks/use-toast";
import { formatDateTime } from "@/lib/format";
import { formatMoney, methodLabel, paymentStatus } from "@/lib/labels";
import { merchantPath, paths } from "@/routes/paths";
import { useAppSelector } from "@/store/hooks";
import {
  useAddNoteMutation,
  useGetPaymentQuery,
  useRecheckPaymentMutation,
  useReplayDeliveryMutation,
} from "@/store/requests/pay.requests";
import { selectCan } from "@/store/slices/auth.slice";
import type { PaymentDetail } from "@/types/pay.types";

export default function PaymentPage() {
  const { id = "" } = useParams();
  const toast = useToast();
  const { data, isLoading, error } = useGetPaymentQuery(id);
  useErrorToast(error, "Could not load this payment");
  const canRecheck = useAppSelector(selectCan("payments.recheck"));
  const [recheck, { isLoading: rechecking }] = useRecheckPaymentMutation();

  const runRecheck = async () => {
    try {
      const result = await recheck(id).unwrap();
      const label = paymentStatus[result.payment.status].label.toLowerCase();
      toast.success(
        result.changed
          ? `The provider confirmed it: now ${label}.`
          : `No change. The provider still reports it as ${label}.`,
      );
    } catch (failure) {
      toast.error(
        failure,
        "Could not reach the provider. Try again in a minute.",
      );
    }
  };

  if (isLoading || !data) {
    return (
      <div className="grid gap-4">
        <PageHeader
          title="Payment"
          parents={[{ label: "Payments", to: paths.payments }]}
        />
        <Skeleton className="h-48 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  const { payment } = data;
  return (
    <div className="grid gap-5">
      <PageHeader
        title={formatMoney(payment.amount, payment.currency)}
        parents={[{ label: "Payments", to: paths.payments }]}
        actions={
          canRecheck && (
            <Button
              variant="outline"
              size="sm"
              onClick={runRecheck}
              disabled={rechecking}
            >
              {rechecking ? <Spinner /> : <RefreshCwIcon />}
              Recheck with {methodLabel[payment.payment_method]}
            </Button>
          )
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid min-w-0 gap-5">
          <Panel>
            <PanelBody>
              <PanelHeader
                label="Payment"
                value={<PaymentStatusPill status={payment.status} />}
                meta={<ModePill livemode={payment.livemode} />}
              />
              {payment.failure && (
                <p className="mx-4 mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                  {payment.failure.message}
                </p>
              )}
              <dl className="grid gap-x-6 border-t px-4 py-3 text-sm sm:grid-cols-2">
                <Detail label="Merchant">
                  <Link
                    to={merchantPath(data.merchant.id)}
                    className="text-navy-900 hover:underline"
                  >
                    {data.merchant.name}
                  </Link>
                </Detail>
                <Detail label="Merchant reference">
                  {payment.merchant_reference}
                </Detail>
                <Detail label="Customer">{payment.customer.phone}</Detail>
                <Detail label="Network">
                  {methodLabel[payment.payment_method]}
                </Detail>
                <Detail label="Network transaction id">
                  {payment.provider_transaction_id || "Not yet"}
                </Detail>
                <Detail label="Payment id">
                  <code className="text-xs">{payment.id}</code>
                </Detail>
                <Detail label="Created">
                  {formatDateTime(payment.created_at)}
                </Detail>
                <Detail label="Last change">
                  {formatDateTime(payment.updated_at)}
                </Detail>
                {payment.description && (
                  <Detail label="Description">{payment.description}</Detail>
                )}
              </dl>
            </PanelBody>
          </Panel>

          <Section title="Timeline">
            <Panel>
              <ol className="grid gap-0 px-4 py-2">
                {data.status_history.map((change, index) => (
                  <li
                    key={index}
                    className="flex gap-3 border-b py-2.5 last:border-b-0"
                  >
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-teal-500" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-navy-900">
                        {paymentStatus[change.to]?.label ?? change.to}
                      </p>
                      {change.reason && (
                        <p className="truncate text-xs text-muted-foreground">
                          {change.reason}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatDateTime(change.created_at)}
                    </span>
                  </li>
                ))}
              </ol>
            </Panel>
          </Section>

          <WebhooksSection detail={data} />
          <ProviderSection detail={data} />
        </div>

        <div className="grid gap-5">
          <Panel>
            <PanelBody>
              <PanelHeader label="Merchant" value={data.merchant.name} />
              <div className="flex items-center justify-between border-t px-4 py-3">
                <MerchantStatusPill status={data.merchant.status} />
                <Link
                  to={merchantPath(data.merchant.id)}
                  className="text-sm font-medium text-teal-700 hover:underline"
                >
                  Open merchant
                </Link>
              </div>
            </PanelBody>
          </Panel>
          <NotesPanel detail={data} />
        </div>
      </div>
    </div>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-0.5 border-b py-2 last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-navy-900">{children}</dd>
    </div>
  );
}

function WebhooksSection({ detail }: { detail: PaymentDetail }) {
  const toast = useToast();
  const canReplay = useAppSelector(selectCan("webhooks.replay"));
  const [replay, { isLoading, originalArgs }] = useReplayDeliveryMutation();
  const tones = { succeeded: "teal", failed: "red", pending: "amber" } as const;

  return (
    <Section title="Webhooks to the merchant">
      <Panel>
        <DataTable>
          <thead>
            <tr>
              <Th>Event</Th>
              <Th>Delivery</Th>
              <Th className="hidden sm:table-cell">Sent</Th>
              {canReplay && <Th className="w-10" />}
            </tr>
          </thead>
          <tbody>
            {detail.webhook_deliveries.map((delivery) => (
              <tr key={delivery.id}>
                <Td className="text-navy-900">{delivery.event_type}</Td>
                <Td>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Pill tone={tones[delivery.status]}>
                      {delivery.status === "succeeded"
                        ? "Received"
                        : delivery.status === "failed"
                          ? "Gave up"
                          : "Retrying"}
                    </Pill>
                    <span className="text-xs text-muted-foreground">
                      {delivery.attempts}{" "}
                      {delivery.attempts === 1 ? "attempt" : "attempts"}
                      {delivery.last_response_code
                        ? `, last answer ${delivery.last_response_code}`
                        : ""}
                    </span>
                  </div>
                </Td>
                <Td className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">
                  {formatDateTime(delivery.delivered_at ?? delivery.created_at)}
                </Td>
                {canReplay && (
                  <Td>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Send ${delivery.event_type} again`}
                      disabled={
                        isLoading && originalArgs?.deliveryId === delivery.id
                      }
                      onClick={async () => {
                        try {
                          await replay({
                            deliveryId: delivery.id,
                            paymentId: detail.payment.id,
                          }).unwrap();
                          toast.success("Webhook queued to send again.");
                        } catch (failure) {
                          toast.error(failure, "Could not resend the webhook");
                        }
                      }}
                    >
                      <RotateCcwIcon />
                    </Button>
                  </Td>
                )}
              </tr>
            ))}
            {detail.webhook_deliveries.length === 0 && (
              <EmptyRow columns={canReplay ? 4 : 3}>
                The merchant has no webhook endpoint.
              </EmptyRow>
            )}
          </tbody>
        </DataTable>
      </Panel>
    </Section>
  );
}

function ProviderSection({ detail }: { detail: PaymentDetail }) {
  return (
    <Section title="Provider">
      <Panel>
        <DataTable>
          <thead>
            <tr>
              <Th>Attempt</Th>
              <Th>Provider says</Th>
              <Th className="hidden sm:table-cell">Checks</Th>
            </tr>
          </thead>
          <tbody>
            {detail.attempts.map((attempt) => (
              <tr key={attempt.id}>
                <Td>
                  <p className="text-navy-900">{methodLabel[attempt.method]}</p>
                  <code className="text-xs text-muted-foreground">
                    {attempt.provider_reference}
                  </code>
                </Td>
                <Td>
                  <p className="text-navy-900">
                    {attempt.raw_status || attempt.state}
                  </p>
                  {attempt.provider_transaction_id && (
                    <p className="text-xs text-muted-foreground">
                      Transaction {attempt.provider_transaction_id}
                    </p>
                  )}
                </Td>
                <Td className="hidden text-xs text-muted-foreground sm:table-cell">
                  {attempt.check_count} so far
                  <br />
                  {attempt.next_check_at
                    ? `Next at ${formatDateTime(attempt.next_check_at)}`
                    : "No more checks"}
                </Td>
              </tr>
            ))}
          </tbody>
        </DataTable>
        {detail.provider_callbacks.length > 0 && (
          <details className="border-t px-4 py-3 text-sm">
            <summary className="cursor-pointer text-navy-900">
              {detail.provider_callbacks.length} raw{" "}
              {detail.provider_callbacks.length === 1
                ? "callback"
                : "callbacks"}{" "}
              from the provider
            </summary>
            <div className="mt-2 grid gap-2">
              {detail.provider_callbacks.map((callback) => (
                <div key={callback.id}>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(callback.received_at)}
                  </p>
                  <pre className="overflow-x-auto rounded-lg bg-navy-50/60 p-2 text-xs">
                    {JSON.stringify(callback.payload, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          </details>
        )}
      </Panel>
    </Section>
  );
}

function NotesPanel({ detail }: { detail: PaymentDetail }) {
  const toast = useToast();
  const canNote = useAppSelector(selectCan("payments.note"));
  const [body, setBody] = useState("");
  const [addNote, { isLoading }] = useAddNoteMutation();

  return (
    <Panel>
      <PanelBody>
        <PanelHeader label="Support notes" />
        <ul className="grid gap-3 border-t px-4 py-3">
          {detail.notes.map((note) => (
            <li key={note.id} className="grid gap-1">
              <p className="text-sm whitespace-pre-wrap text-navy-900">
                {note.body}
              </p>
              <p className="text-xs text-muted-foreground">
                {note.staff_name}, {formatDateTime(note.created_at)}
              </p>
            </li>
          ))}
          {detail.notes.length === 0 && (
            <li className="text-sm text-muted-foreground">No notes yet.</li>
          )}
        </ul>
        {canNote && (
          <form
            className="grid gap-2 border-t px-4 py-3"
            onSubmit={async (event) => {
              event.preventDefault();
              if (!body.trim()) return;
              try {
                await addNote({
                  id: detail.payment.id,
                  body: body.trim(),
                }).unwrap();
                setBody("");
                toast.success("Note added");
              } catch (failure) {
                toast.error(failure, "Could not add the note");
              }
            }}
          >
            <Textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="What the customer said and what you did"
              aria-label="New note"
              maxLength={2000}
              rows={3}
            />
            <Button
              type="submit"
              size="sm"
              disabled={isLoading || !body.trim()}
              className="justify-self-end"
            >
              {isLoading && <Spinner />}
              Add note
            </Button>
          </form>
        )}
      </PanelBody>
    </Panel>
  );
}
