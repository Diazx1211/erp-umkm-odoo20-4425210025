import { createFileRoute, Outlet, redirect, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/erp/app-sidebar";
import { UserMenu } from "@/components/erp/user-menu";

import { ThemeToggle } from "@/components/erp/theme-toggle";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    return { user: { id: data.user.id, email: data.user.email ?? "" } };
  },
  component: Layout,
});

function Layout() {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b app-header px-4 backdrop-blur">
            <SidebarTrigger />
            <span className="text-xs font-semibold sm:text-sm">ERP BAKTI JAYA</span>
            <div className="ml-auto flex min-w-0 items-center gap-2"><ThemeToggle /><UserMenu /></div>
          </header>
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t px-6 py-4 text-xs text-muted-foreground"><span>ERP BAKTI JAYA · Sistem ERP Terpadu untuk UMKM</span><Link to="/website" className="hover:text-primary">Lihat Website Toko</Link></footer>
        </div>
      </div>
    </SidebarProvider>
  );
}
