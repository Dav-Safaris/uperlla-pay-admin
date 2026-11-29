import { useState } from "react";
import { Outlet } from "react-router-dom";

import { LogoMark } from "@/components/brand/logo";
import { AppSidebar } from "@/components/common/app-sidebar";
import { PageHeaderSlot } from "@/components/common/page-header-slot";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export function AppLayout() {
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-soft-white">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b bg-white/95 px-4 backdrop-blur md:px-6">
          <SidebarTrigger className="-ml-1 md:hidden" />
          <LogoMark className="size-7 md:hidden" />
          <div ref={setSlot} className="flex min-w-0 flex-1 items-center" />
        </header>
        <main className="flex-1 animate-page px-4 py-4 md:px-6 md:py-5">
          <PageHeaderSlot.Provider value={slot}>
            <Outlet />
          </PageHeaderSlot.Provider>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
