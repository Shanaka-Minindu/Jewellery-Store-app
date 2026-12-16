"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Ban,
  Box,
  CheckCircle2,
  Clock,
  FolderPlus,
  GalleryHorizontalEnd,
  LayoutDashboard,
  Menu,
  MessageSquareQuote,
  PackageCheck,
  PackagePlus,
  ShoppingBag,
  X,
} from "lucide-react";
import { useAdminDrawerStore } from "@/store/useAdminDrawerStore";
import { useAdminDashboardStore } from "@/store/useAdminDashboardStore";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeCount?: number;
  badgeColor?: "pink" | "amber";
}

interface AdminNavigationDrawerProps {
  newOrdersCount?: number;
  packedOrdersCount?: number;
}

export const AdminNavigationDrawer: React.FC<AdminNavigationDrawerProps> = ({
  newOrdersCount: propNewCount,
  packedOrdersCount: propPackedCount,
}) => {
  const pathname = usePathname();
  const { isMobileOpen, openDrawer, closeDrawer } = useAdminDrawerStore();
  const {
    newOrdersCount: storeNewCount,
    packedOrdersCount: storePackedCount,
    fetchDashboardSummary,
  } = useAdminDashboardStore();

  useEffect(() => {
    fetchDashboardSummary().catch(() => {
      // Handled gracefully if summary request fails
    });
  }, [fetchDashboardSummary]);

  const resolvedNewCount = propNewCount ?? storeNewCount;
  const resolvedPackedCount = propPackedCount ?? storePackedCount;

  const orderNavItems: NavItem[] = [
    {
      label: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
    },
    {
      label: "New Orders",
      href: "/admin/orders/new",
      icon: ShoppingBag,
      badgeCount: resolvedNewCount,
      badgeColor: "pink",
    },
    {
      label: "Packed Orders",
      href: "/admin/orders/packed",
      icon: PackageCheck,
      badgeCount: resolvedPackedCount,
      badgeColor: "amber",
    },
    {
      label: "Delivered Orders",
      href: "/admin/orders/delivered",
      icon: CheckCircle2,
    },
    {
      label: "Pending Orders",
      href: "/admin/orders/pending",
      icon: Clock,
    },
    {
      label: "Cancelled Orders",
      href: "/admin/orders/cancelled",
      icon: Ban,
    },
  ];

  const catalogNavItems: NavItem[] = [
    {
      label: "Products",
      href: "/admin/products",
      icon: Box,
    },
    {
      label: "Add Category",
      href: "/admin/addCategory",
      icon: FolderPlus,
    },
    {
      label: "Add Product",
      href: "/admin/addProduct",
      icon: PackagePlus,
    },
    {
      label: "Add Package",
      href: "/admin/addPackage",
      icon: PackagePlus,
    },
    {
      label: "Carousel",
      href: "/admin/carousel",
      icon: GalleryHorizontalEnd,
    },
    {
      label: "Reviews",
      href: "/admin/reviews",
      icon: MessageSquareQuote,
    },
  ];

  const isRouteActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = isRouteActive(item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={closeDrawer}
        className={`group flex items-center justify-between px-3.5 py-2.5 text-[13.5px] leading-5 rounded-xl transition-all ${
          active
            ? "bg-gray-900 text-white font-semibold shadow-xs"
            : "text-gray-700 font-medium hover:bg-gray-100 hover:text-gray-950"
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 transition-colors ${
              active ? "text-white" : "text-gray-400 group-hover:text-gray-700"
            }`}
          />
          <span className="truncate">{item.label}</span>
        </span>

        {typeof item.badgeCount === "number" && item.badgeCount > 0 && (
          <span
            className={`ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums ${
              active
                ? "bg-white text-gray-900"
                : item.badgeColor === "amber"
                  ? "bg-amber-100 text-amber-800 border border-amber-200"
                  : "bg-rose-100 text-rose-700 border border-rose-200"
            }`}
          >
            {item.badgeCount}
          </span>
        )}
      </Link>
    );
  };

  return (
    <>
      {/* Mobile top bar with open trigger */}
      <div className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white/95 backdrop-blur-xs border-b border-gray-200 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <img
            src="/logon.png"
            alt="Ruby and Rue Logo"
            className="h-7 w-auto object-contain"
          />
          <span className="text-sm font-bold text-gray-900">Admin Panel</span>
        </div>

        <button
          type="button"
          onClick={openDrawer}
          aria-label="Open navigation drawer"
          className="p-2 rounded-xl text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile backdrop overlay */}
      {isMobileOpen && (
        <div
          onClick={closeDrawer}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px] md:hidden"
        />
      )}

      {/* Drawer Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200/90 text-gray-900 flex flex-col transition-transform duration-200 ease-out md:static md:translate-x-0 md:shrink-0 md:min-h-screen ${
          isMobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <Link
            href="/admin"
            onClick={closeDrawer}
            className="flex items-center gap-2.5 min-w-0"
          >
            <img
              src="/logon.png"
              alt="Ruby and Rue Logo"
              className="h-8 w-auto object-contain shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">Admin Studio</p>
              <p className="text-[11px] text-gray-400 truncate">Store Management</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close navigation drawer"
            className="p-1.5 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer md:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sections */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
          <div className="space-y-1">
            <p className="px-3.5 pb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
              Overview &amp; Orders
            </p>
            {orderNavItems.map(renderNavItem)}
          </div>

          <div className="space-y-1 pt-2 border-t border-gray-100">
            <p className="px-3.5 pb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
              Catalog &amp; Inventory
            </p>
            {catalogNavItems.map(renderNavItem)}
          </div>
        </nav>
      </aside>
    </>
  );
};