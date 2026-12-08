import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Store, ShoppingCart, Truck, Boxes, Landmark, Users, Package } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar";

const modules = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Website Toko", url: "/website", icon: Store },
  { title: "Sales", url: "/sales", icon: ShoppingCart },
  { title: "Purchase", url: "/purchase", icon: Truck },
  { title: "Inventory", url: "/inventory", icon: Boxes },
  { title: "Akuntansi", url: "/akuntansi", icon: Landmark },
] as const;

const masters = [
  { title: "Produk", url: "/produk", icon: Package },
  { title: "Kontak / Partner", url: "/partner", icon: Users },
] as const;

export function AppSidebar() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const renderItem = (item: (typeof modules)[number] | (typeof masters)[number]) => (
    <SidebarMenuItem key={item.url}>
      <SidebarMenuButton asChild isActive={path === item.url} tooltip={item.title}>
        <Link to={item.url}>
          <item.icon />
          <span>{item.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-1 py-1.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary font-bold text-sidebar-primary-foreground">U</div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold">UMKM ERP</p>
            <p className="truncate text-xs text-sidebar-foreground/60">Terintegrasi</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Modul</SidebarGroupLabel>
          <SidebarGroupContent><SidebarMenu>{modules.map(renderItem)}</SidebarMenu></SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Master Data</SidebarGroupLabel>
          <SidebarGroupContent><SidebarMenu>{masters.map(renderItem)}</SidebarMenu></SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
