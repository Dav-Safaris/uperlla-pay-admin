import { createBrowserRouter } from "react-router-dom";

import { AuthLayout } from "@/layouts/auth-layout";
import RouteErrorPage from "@/pages/errors/route-error-page";
import { GuestRoute } from "@/routes/guest-route";
import { paths } from "@/routes/paths";
import { ProtectedRoute } from "@/routes/protected-route";

const page =
  (load: () => Promise<{ default: React.ComponentType }>) => async () => ({
    Component: (await load()).default,
  });

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    // Routes load lazily, so the first paint has nothing to hydrate.
    HydrateFallback: () => null,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            element: <GuestRoute />,
            children: [
              {
                path: paths.login,
                lazy: page(() => import("@/pages/auth/login-page")),
              },
              {
                path: paths.forgotPassword,
                lazy: page(() => import("@/pages/auth/forgot-password-page")),
              },
            ],
          },
          // Open whether or not someone is signed in, since the link may be for another person.
          {
            path: paths.resetPassword,
            lazy: page(() => import("@/pages/auth/reset-password-page")),
          },
          {
            element: <ProtectedRoute />,
            children: [
              {
                path: paths.changePassword,
                lazy: page(() => import("@/pages/auth/change-password-page")),
              },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            lazy: async () => ({
              Component: (await import("@/layouts/app-layout")).AppLayout,
            }),
            children: [
              {
                path: paths.overview,
                lazy: page(() => import("@/pages/overview/overview-page")),
              },
              {
                path: paths.payments,
                lazy: page(() => import("@/pages/payments/payments-page")),
              },
              {
                path: paths.payment,
                lazy: page(() => import("@/pages/payments/payment-page")),
              },
              {
                path: paths.merchants,
                lazy: page(() => import("@/pages/merchants/merchants-page")),
              },
              {
                path: paths.merchant,
                lazy: page(() => import("@/pages/merchants/merchant-page")),
              },
              {
                path: paths.staff,
                lazy: page(() => import("@/pages/staff/staff-page")),
              },
              {
                path: paths.audit,
                lazy: page(() => import("@/pages/audit/audit-page")),
              },
              {
                path: paths.settings,
                lazy: page(() => import("@/pages/settings/settings-page")),
              },
            ],
          },
        ],
      },
      {
        path: "*",
        lazy: page(() => import("@/pages/errors/not-found-page")),
      },
    ],
  },
]);
