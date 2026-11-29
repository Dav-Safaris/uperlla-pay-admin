import { Pill } from "@/components/common/panel";
import { merchantStatus, paymentStatus } from "@/lib/labels";
import type { MerchantStatus, PaymentStatus } from "@/types/pay.types";

export function PaymentStatusPill({ status }: { status: PaymentStatus }) {
  const { label, tone } = paymentStatus[status] ?? {
    label: status,
    tone: "navy",
  };
  return <Pill tone={tone}>{label}</Pill>;
}

export function MerchantStatusPill({ status }: { status: MerchantStatus }) {
  const { label, tone } = merchantStatus[status] ?? {
    label: status,
    tone: "navy",
  };
  return <Pill tone={tone}>{label}</Pill>;
}

export function ModePill({ livemode }: { livemode: boolean }) {
  return livemode ? (
    <Pill tone="teal">Live</Pill>
  ) : (
    <Pill tone="navy">Test</Pill>
  );
}
