"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useAdminDrawerStore } from "@/store/useAdminDrawerStore";

interface NavItem {
  label: string;
  href: string;
  badgeCount?: number;
  badgeColor?: "pink" | "amber";
}

interface AdminNavigationDrawerProps {
  newOrdersCount?: number;
  packedOrdersCount?: number;
}

export const AdminNavigationDrawer: React.FC<AdminNavigationDrawerProps> = ({
  newOrdersCount = 2,
  packedOrdersCount = 5,
}) => {
  const pathname = usePathname();
  const { isMobileOpen, openDrawer, closeDrawer } = useAdminDrawerStore();

  const navItems: NavItem[] = [
    { label: "Dashboard", href: "/admin" },
    {
      label: "New Orders",
      href: "/admin/orders/new",
      badgeCount: newOrdersCount,
      badgeColor: "pink",
    },
    {
      label: "Packed Orders",
      href: "/admin/orders/packed",
      badgeCount: packedOrdersCount,
      badgeColor: "amber",
    },
    { label: "Delivered Orders", href: "/admin/orders/delivered" },
    { label: "Pending Orders", href: "/admin/orders/pending" },
    { label: "Cancelled Orders", href: "/admin/orders/cancelled" },
    { label: "Products", href: "/admin/products" },
    { label: "Add Category", href: "/admin/addCategory" },
    { label: "Add Product", href: "/admin/addProduct" },
    { label: "Add Package", href: "/admin/addPackage" },
  ];

  const isRouteActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Mobile top bar with open trigger */}
      <div className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#DCDCDC] border-b border-black/10">
        <span className="text-sm font-semibold text-gray-900">Admin Panel</span>
        <button
          type="button"
          onClick={openDrawer}
          aria-label="Open navigation drawer"
          className="p-1.5 rounded-lg text-gray-900 hover:bg-black/5 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile backdrop overlay */}
      {isMobileOpen && (
        <div
          onClick={closeDrawer}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      {/* Drawer Sidebar: slide-over on mobile, permanently visible from md up */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-56 bg-[#DCDCDC] text-[#111111] flex flex-col transition-transform duration-200 ease-out md:static md:translate-x-0 md:shrink-0 md:min-h-screen ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Mobile-only close button header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-1 md:hidden">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
            Menu
          </span>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close navigation drawer"
            className="p-1.5 rounded-lg text-gray-800 hover:bg-black/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-4 pt-6 pb-8 space-y-1.5">
          {navItems.map((item) => {
            const active = isRouteActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeDrawer}
                className={`group flex items-center justify-between px-4 py-2 text-[14px] leading-5 transition-colors ${
                  active
                    ? "bg-white text-black font-medium rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                    : "text-[#141414] font-normal rounded-full hover:bg-white/50"
                }`}
              >
                <span className="truncate">{item.label}</span>

                {typeof item.badgeCount === "number" && item.badgeCount > 0 && (
                  <span
                    className={`ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold text-white ${
                      item.badgeColor === "amber" ? "bg-[#F59E0B]" : "bg-[#EC008C]"
                    }`}
                  >
                    {item.badgeCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
};