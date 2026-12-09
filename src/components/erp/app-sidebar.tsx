import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Store, ShoppingCart, Truck, Boxes, Landmark, Users, Package, Info } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar";

import { Brand } from "@/components/erp/brand";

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
        <div className="px-2 py-5 group-data-[collapsible=icon]:hidden"><Brand /></div>
        <div className="hidden py-4 group-data-[collapsible=icon]:block"><Brand compact /></div>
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
        <SidebarGroup><SidebarGroupLabel>Informasi</SidebarGroupLabel><SidebarGroupContent><SidebarMenu><SidebarMenuItem><SidebarMenuButton asChild isActive={path === "/tentang"} tooltip="Tentang"><Link to="/tentang"><Info /><span>Tentang</span></Link></SidebarMenuButton></SidebarMenuItem></SidebarMenu></SidebarGroupContent></SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
