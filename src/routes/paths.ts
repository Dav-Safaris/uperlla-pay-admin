export const paths = {
  login: "/login",
  changePassword: "/change-password",
  overview: "/",
  payments: "/payments",
  payment: "/payments/:id",
  merchants: "/merchants",
  merchant: "/merchants/:id",
  staff: "/staff",
  audit: "/audit",
} as const;

export const paymentPath = (id: string) => `${paths.payments}/${id}`;
export const merchantPath = (id: string) => `${paths.merchants}/${id}`;
