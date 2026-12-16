"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { AdminNavigationDrawer } from "@/components/ui/admin/AdminNavigationDrawer";

const ALLOWED_ROLES = new Set(["ADMIN", "SUPER_ADMIN"]);

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { token, role, hasHydrated } = useAuthStore();

  const isAuthorized = Boolean(token && role && ALLOWED_ROLES.has(role));

  useEffect(() => {
    if (hasHydrated && !isAuthorized) {
      router.replace("/");
    }
  }, [hasHydrated, isAuthorized, router]);

  if (hasHydrated && !isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-sm text-gray-500">
        Redirecting...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      <AdminNavigationDrawer />
      <main className="flex-1 min-w-0 bg-white">
        {hasHydrated ? (
          children
        ) : (
          <div className="min-h-[60vh] flex items-center justify-center text-sm text-gray-500">
            Verifying access...
          </div>
        )}
      </main>
    </div>
  );
}