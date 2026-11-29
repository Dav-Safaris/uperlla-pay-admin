import { baseApi } from "@/store/api/baseApi";
import type {
  AuditEntry,
  IssuedKey,
  List,
  MerchantDetail,
  MerchantStatus,
  MerchantSummary,
  Mode,
  NewStaffCredentials,
  Overview,
  Payment,
  PaymentDetail,
  PaymentNote,
  PaymentRow,
  StaffRole,
  StaffUser,
} from "@/types/pay.types";

/** Drops empty filters, so the URL only carries what was chosen. */
const params = (values: Record<string, string | number | undefined>) =>
  Object.fromEntries(
    Object.entries(values).filter(
      ([, value]) => value !== undefined && value !== "",
    ),
  );

export interface PaymentFilter {
  query?: string;
  status?: string;
  mode?: string;
  merchant_id?: string;
  starting_after?: string;
  limit?: number;
}

export interface AuditFilter {
  action?: string;
  target?: string;
  actor?: string;
  before?: number;
  limit?: number;
}

const payApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getOverview: build.query<Overview, Mode>({
      query: (mode) => ({ url: "/overview", params: { mode } }),
      providesTags: ["Overview"],
    }),

    searchPayments: build.query<List<PaymentRow>, PaymentFilter>({
      query: (filter) => ({ url: "/payments", params: params({ ...filter }) }),
      providesTags: ["Payment"],
    }),
    getPayment: build.query<PaymentDetail, string>({
      query: (id) => `/payments/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Payment", id }],
    }),
    recheckPayment: build.mutation<
      { payment: Payment; changed: boolean },
      string
    >({
      query: (id) => ({ url: `/payments/${id}/recheck`, method: "POST" }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Payment", id },
        "Payment",
        "Overview",
      ],
    }),
    addNote: build.mutation<PaymentNote, { id: string; body: string }>({
      query: ({ id, body }) => ({
        url: `/payments/${id}/notes`,
        method: "POST",
        body: { body },
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "Payment", id }],
    }),
    replayDelivery: build.mutation<
      { id: string },
      { deliveryId: string; paymentId: string }
    >({
      query: ({ deliveryId }) => ({
        url: `/webhook-deliveries/${deliveryId}/replay`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, { paymentId }) => [
        { type: "Payment", id: paymentId },
      ],
    }),

    listMerchants: build.query<
      List<MerchantSummary>,
      {
        query?: string;
        status?: string;
        starting_after?: string;
        limit?: number;
      }
    >({
      query: (filter) => ({ url: "/merchants", params: params({ ...filter }) }),
      providesTags: ["Merchant"],
    }),
    getMerchant: build.query<MerchantDetail, string>({
      query: (id) => `/merchants/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Merchant", id }],
    }),
    createMerchant: build.mutation<
      { merchant: MerchantSummary; api_key: IssuedKey },
      { name: string; status?: MerchantStatus }
    >({
      query: (body) => ({ url: "/merchants", method: "POST", body }),
      invalidatesTags: ["Merchant", "Overview"],
    }),
    updateMerchant: build.mutation<
      MerchantSummary,
      { id: string; status: MerchantStatus; reason?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/merchants/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Merchant", id },
        "Merchant",
        "Overview",
      ],
    }),
    createKey: build.mutation<
      IssuedKey,
      { merchantId: string; mode: Mode; name?: string }
    >({
      query: ({ merchantId, ...body }) => ({
        url: `/merchants/${merchantId}/keys`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { merchantId }) => [
        { type: "Merchant", id: merchantId },
      ],
    }),
    revokeKey: build.mutation<
      { id: string },
      { keyId: string; merchantId: string }
    >({
      query: ({ keyId }) => ({ url: `/keys/${keyId}/revoke`, method: "POST" }),
      invalidatesTags: (_result, _error, { merchantId }) => [
        { type: "Merchant", id: merchantId },
      ],
    }),

    listStaff: build.query<List<StaffUser>, void>({
      query: () => "/staff",
      providesTags: ["Staff"],
    }),
    createStaff: build.mutation<
      NewStaffCredentials,
      { email: string; name: string; role: StaffRole }
    >({
      query: (body) => ({ url: "/staff", method: "POST", body }),
      invalidatesTags: ["Staff"],
    }),
    resetStaffPassword: build.mutation<NewStaffCredentials, string>({
      query: (id) => ({ url: `/staff/${id}/reset-password`, method: "POST" }),
      invalidatesTags: ["Staff"],
    }),
    updateStaff: build.mutation<
      StaffUser,
      { id: string; role?: StaffRole; disabled?: boolean }
    >({
      query: ({ id, ...body }) => ({
        url: `/staff/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Staff"],
    }),

    getAudit: build.query<List<AuditEntry>, AuditFilter>({
      query: (filter) => ({
        url: "/audit-logs",
        params: params({ ...filter }),
      }),
      providesTags: ["Audit"],
    }),
  }),
});

export const {
  useGetOverviewQuery,
  useSearchPaymentsQuery,
  useGetPaymentQuery,
  useRecheckPaymentMutation,
  useAddNoteMutation,
  useReplayDeliveryMutation,
  useListMerchantsQuery,
  useGetMerchantQuery,
  useCreateMerchantMutation,
  useUpdateMerchantMutation,
  useCreateKeyMutation,
  useRevokeKeyMutation,
  useListStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useResetStaffPasswordMutation,
  useGetAuditQuery,
} = payApi;
