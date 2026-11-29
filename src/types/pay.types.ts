// Shapes returned by the Uperlla Pay admin API. See docs/ADMIN_API.md in the gateway repo.

export type Mode = "test" | "live";

export type PaymentStatus =
  | "created"
  | "requires_action"
  | "processing"
  | "pending"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "expired"
  | "reversed";

export type PaymentMethod = "mtn_momo" | "airtel_money";

export type MerchantStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected"
  | "suspended";

export type StaffRole = "support" | "finance" | "admin";

export type Permission =
  | "payments.read"
  | "payments.recheck"
  | "payments.note"
  | "webhooks.replay"
  | "merchants.read"
  | "merchants.manage"
  | "keys.manage"
  | "staff.manage"
  | "audit.read"
  | "stats.read";

export interface List<T> {
  object: "list";
  data: T[];
  has_more: boolean;
}

export interface Payment {
  id: string;
  livemode: boolean;
  amount: number;
  currency: string;
  status: PaymentStatus;
  payment_method: PaymentMethod;
  merchant_reference: string;
  description?: string;
  customer: { phone: string };
  metadata: Record<string, string>;
  next_action: { type: string; message?: string } | null;
  failure: { code: string; message: string } | null;
  provider_transaction_id?: string;
  created_at: string;
  updated_at: string;
}

export interface PaymentRow extends Payment {
  merchant_id: string;
  merchant_name: string;
}

export interface MerchantSummary {
  id: string;
  name: string;
  status: MerchantStatus;
  created_at: string;
}

export interface StatusChange {
  from: PaymentStatus | null;
  to: PaymentStatus;
  reason: string;
  created_at: string;
}

export interface Attempt {
  id: string;
  method: PaymentMethod;
  provider_reference: string;
  provider_transaction_id: string;
  state: string;
  raw_status: string;
  check_count: number;
  next_check_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProviderCallback {
  id: number;
  method: PaymentMethod;
  payload: unknown;
  received_at: string;
}

export interface WebhookDelivery {
  id: string;
  event_id: string;
  event_type: string;
  endpoint_id: string;
  status: "pending" | "succeeded" | "failed";
  attempts: number;
  next_attempt_at: string | null;
  last_response_code: number | null;
  last_error?: string;
  delivered_at: string | null;
  created_at: string;
}

export interface PaymentNote {
  id: string;
  body: string;
  staff_id: string;
  staff_name: string;
  created_at: string;
}

export interface PaymentDetail {
  payment: Payment;
  merchant: MerchantSummary;
  status_history: StatusChange[];
  attempts: Attempt[];
  provider_callbacks: ProviderCallback[];
  webhook_deliveries: WebhookDelivery[];
  notes: PaymentNote[];
}

export interface ApiKey {
  id: string;
  mode: Mode;
  prefix: string;
  name: string;
  last_used_at: string | null;
  revoked_at: string | null;
  created_at: string;
}

export interface WebhookEndpoint {
  id: string;
  url: string;
  enabled_events: string[];
  livemode: boolean;
  created_at: string;
}

export interface MerchantVolume {
  mode: Mode;
  status: PaymentStatus;
  currency: string;
  count: number;
  amount: number;
}

export interface MerchantDetail {
  merchant: MerchantSummary;
  api_keys: ApiKey[];
  webhook_endpoints: Record<Mode, WebhookEndpoint[]>;
  volume_30_days: MerchantVolume[];
}

export interface StaffUser {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
  must_change_password: boolean;
  disabled: boolean;
  last_login_at: string | null;
  created_at: string;
  sign_in_method: "email" | "authenticator";
}

export interface NewStaffCredentials {
  staff: StaffUser;
  temporary_password: string;
}

/** A sign in that passed the password check and waits for its emailed code. */
export interface LoginChallenge {
  challenge_id: string;
  /** Where the code comes from: an email, or the person's authenticator app. */
  method: "email" | "authenticator";
  email_hint?: string;
  expires_at: string;
  resend_available_at?: string;
}

export interface Session {
  token: string;
  expires_at: string;
  password_change_required: boolean;
  staff: StaffUser;
  permissions: Permission[];
}

export interface AuditEntry {
  id: number;
  actor: string;
  action: string;
  target: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface Overview {
  mode: Mode;
  last_24_hours: {
    method: PaymentMethod;
    status: PaymentStatus;
    count: number;
    amount: number;
  }[];
  stuck_payments: number;
  needs_reconciliation: number;
  failed_webhooks_24_hours: number;
  active_merchants: number;
  pending_merchant_review: number;
}

/** A secret the API returns once, such as a new API key. */
export interface IssuedKey {
  id: string;
  mode: Mode;
  prefix?: string;
  secret: string;
}
