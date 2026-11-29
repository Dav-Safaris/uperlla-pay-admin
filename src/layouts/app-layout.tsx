import { Outlet } from "react-router-dom";

import { TopNav } from "@/components/layout/top-nav";

export function AppLayout() {
  return (
    <div className="min-h-svh bg-soft-white">
      <TopNav />
      <main className="mx-auto w-full max-w-7xl animate-page px-4 py-6 md:px-6">
        <Outlet />
      </main>
    </div>
  );
}
