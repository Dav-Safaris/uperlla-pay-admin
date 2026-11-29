export const paths = {
  login: "/login",
  changePassword: "/change-password",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  overview: "/",
  payments: "/payments",
  payment: "/payments/:id",
  merchants: "/merchants",
  merchant: "/merchants/:id",
  staff: "/staff",
  audit: "/audit",
  settings: "/settings",
} as const;

export const paymentPath = (id: string) => `${paths.payments}/${id}`;
export const merchantPath = (id: string) => `${paths.merchants}/${id}`;
