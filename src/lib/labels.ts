import type { Pill } from "@/components/common/panel";
import type {
  MerchantStatus,
  PaymentMethod,
  PaymentStatus,
  StaffRole,
} from "@/types/pay.types";
import type { ComponentProps } from "react";

type Tone = NonNullable<ComponentProps<typeof Pill>["tone"]>;

export const paymentStatus: Record<
  PaymentStatus,
  { label: string; tone: Tone }
> = {
  created: { label: "Created", tone: "navy" },
  requires_action: { label: "Awaiting customer", tone: "amber" },
  processing: { label: "Processing", tone: "amber" },
  pending: { label: "Pending", tone: "amber" },
  succeeded: { label: "Succeeded", tone: "teal" },
  failed: { label: "Failed", tone: "red" },
  cancelled: { label: "Cancelled", tone: "navy" },
  expired: { label: "Expired", tone: "navy" },
  reversed: { label: "Reversed", tone: "red" },
};

export const paymentStatusOptions = Object.entries(paymentStatus).map(
  ([value, { label }]) => ({ value, label }),
);

export const methodLabel: Record<PaymentMethod, string> = {
  mtn_momo: "MTN MoMo",
  airtel_money: "Airtel Money",
};

export const merchantStatus: Record<
  MerchantStatus,
  { label: string; tone: Tone }
> = {
  draft: { label: "Draft", tone: "navy" },
  submitted: { label: "Submitted", tone: "amber" },
  under_review: { label: "Under review", tone: "amber" },
  approved: { label: "Approved", tone: "teal" },
  rejected: { label: "Rejected", tone: "red" },
  suspended: { label: "Suspended", tone: "red" },
};

export const merchantStatusOptions = Object.entries(merchantStatus).map(
  ([value, { label }]) => ({ value, label }),
);

export const roleLabel: Record<StaffRole, string> = {
  support: "Support",
  finance: "Finance",
  admin: "Admin",
};

export const roleOptions = Object.entries(roleLabel).map(([value, label]) => ({
  value,
  label,
}));

const actions: Record<string, string> = {
  "staff.login": "Signed in",
  "staff.logout": "Signed out",
  "staff.password_changed": "Changed password",
  "staff.created": "Added a staff member",
  "staff.updated": "Changed a staff member",
  "staff.password_reset": "Reset a password",
  "staff.password_reset_requested": "Asked for a password reset link",
  "staff.password_reset_completed": "Reset their password by email",
  "staff.authenticator_enabled": "Turned on an authenticator app",
  "staff.authenticator_disabled": "Switched back to email codes",
  "payment.rechecked": "Rechecked a payment",
  "payment.note_added": "Added a payment note",
  "webhook_delivery.replayed": "Replayed a webhook",
  "webhook_endpoint.created": "Merchant added a webhook",
  "webhook_endpoint.deleted": "Merchant removed a webhook",
  "merchant.created": "Added a merchant",
  "merchant.status_changed": "Changed merchant status",
  "api_key.created": "Issued an API key",
  "api_key.revoked": "Revoked an API key",
};

export const actionLabel = (action: string) => actions[action] ?? action;

export const actionOptions = Object.entries(actions).map(([value, label]) => ({
  value,
  label,
}));

/** Money in the currency's own units. UGX has no minor units. */
export const formatMoney = (amount: number, currency = "UGX") =>
  `${currency} ${new Intl.NumberFormat("en-UG").format(amount)}`;
