"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, LogOut, PackageCheck, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useAdminDashboardStore } from "@/store/useAdminDashboardStore";
import { StockRanOutAlarms } from "./StockRanOutAlarms";
import { BackupNowCard } from "./BackupNowCard";
import { authService } from "@/services/authService";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "next/navigation";

export const AdminDashboardPage: React.FC = () => {
  const {
    newOrdersCount,
    packedOrdersCount,
    isLoadingSummary,
    fetchDashboardSummary,
  } = useAdminDashboardStore();
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);
    const clearSession = useAuthStore((state) => state.clearSession);
  const router = useRouter();
    const AUTH_STORAGE_KEY = "jewellery-auth-storage";
  useEffect(() => {
    fetchDashboardSummary().catch((err) => {
      console.error("Failed to fetch dashboard summary", err);
      toast.error("Failed to load order counts.");
    });
  }, [fetchDashboardSummary]);
  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await authService.logout();
    } finally {
      clearSession();
      if (typeof window !== "undefined") {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
      toast.success("Logged out.");
      router.replace("/account/login");
      setIsLoggingOut(false);
    }
  };
  return (
    <div className="min-h-screen bg-gray-50/60">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            Admin Dashboard
          </h1>
          <p className="text-sm text-gray-500">
            Live order fulfillment overview and low-stock inventory alerts.
          </p>
          
        </div>
        <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
          </button></div>
          <BackupNowCard/>
        {/* Top Order Status Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-7">
          {/* New Orders Card */}
          <Link
            href="/admin/orders/new"
            className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#F41F6B] to-[#D8135A] text-white p-6 sm:p-8 shadow-md shadow-pink-500/15 hover:shadow-lg hover:shadow-pink-500/25 transition-all duration-200 hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-white/80 font-semibold">
                    Awaiting Packing
                  </p>
                  <h2 className="text-lg sm:text-xl font-bold leading-tight">
                    New Orders
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:gap-4">
                <span className="text-2xl sm:text-3xl font-bold text-white/75">:</span>
                <span className="text-3xl sm:text-4xl font-extrabold tabular-nums">
                  {isLoadingSummary ? "—" : newOrdersCount}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs font-medium text-white/90">
              <span>View &amp; pack incoming orders</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Packed Orders Card */}
          <Link
            href="/admin/orders/packed"
            className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#F6A81E] to-[#DF8B09] text-white p-6 sm:p-8 shadow-md shadow-amber-500/15 hover:shadow-lg hover:shadow-amber-500/25 transition-all duration-200 hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                  <PackageCheck className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-white/85 font-semibold">
                    Ready for Courier
                  </p>
                  <h2 className="text-lg sm:text-xl font-bold leading-tight">
                    Packed Orders
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:gap-4">
                <span className="text-2xl sm:text-3xl font-bold text-white/75">:</span>
                <span className="text-3xl sm:text-4xl font-extrabold tabular-nums">
                  {isLoadingSummary ? "—" : packedOrdersCount}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs font-medium text-white/90">
              <span>Dispatch &amp; mark orders delivered</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>

        {/* Stock Ran Out Alarms */}
        <StockRanOutAlarms pageSize={6} />
      </div>
    </div>
  );
};