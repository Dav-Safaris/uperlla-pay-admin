import { Outlet } from "react-router-dom";

import { BrandWave } from "@/components/brand/brand-wave";
import { Logo } from "@/components/brand/logo";

export function AuthLayout() {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden overflow-hidden bg-navy-900 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="flex items-end gap-2">
          <Logo tone="light" />
          <span className="pb-0.5 font-heading text-lg font-bold text-mint">
            Pay
          </span>
        </div>
        <div className="relative max-w-md animate-rise space-y-4 pb-24">
          <h1 className="text-4xl text-white">
            Every payment, <span className="text-mint">accounted for.</span>
          </h1>
          <p className="text-lg text-navy-100">
            Support customers and manage merchants on Uperlla Pay.
          </p>
        </div>
        <BrandWave />
      </aside>
      <main className="flex flex-col items-center justify-center gap-6 p-4 sm:p-6">
        <Logo className="self-start sm:self-center lg:hidden" />
        <div className="w-full max-w-sm animate-page">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
