"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { AdminNavigationDrawer } from "@/components/ui/admin/AdminNavigationDrawer";

const ALLOWED_ROLES = new Set(["ADMIN", "SUPER_ADMIN"]); // Change to new Set(['ADMIN']) if strictly ADMIN only

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { token, role, hasHydrated } = useAuthStore();

  const isAuthorized = Boolean(token && role && ALLOWED_ROLES.has(role));

  useEffect(() => {
    if (!hasHydrated) return;

    if (!isAuthorized) {
      router.replace("/");
    }
  }, [hasHydrated, isAuthorized, router]);

  // Prevent flashing admin UI while hydrating from localStorage or redirecting
  if (!hasHydrated || !isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-sm text-gray-500">
        Verifying access...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      <AdminNavigationDrawer />
      <main className="flex-1 min-w-0 bg-white">{children}</main>
    </div>
  );
}