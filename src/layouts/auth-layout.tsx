import { Outlet } from "react-router-dom";

import { Logo } from "@/components/brand/logo";

/** Sign-in screens: one centred card on a quiet dotted background. */
export function AuthLayout() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-soft-white bg-[radial-gradient(var(--color-navy-100)_1px,transparent_1px)] [background-size:20px_20px] p-4">
      <div className="flex items-end gap-1.5">
        <Logo />
        <span className="mb-1 rounded bg-teal-600 px-1.5 py-px text-xs font-semibold text-white">
          Pay
        </span>
      </div>
      <div className="w-full max-w-sm animate-page rounded-2xl border border-navy-100 bg-white p-6 sm:p-8">
        <Outlet />
      </div>
      <p className="text-xs text-muted-foreground">
        Staff console. Every sign in is recorded.
      </p>
    </div>
  );
}
