"use client";

import React, { useEffect } from "react";
import { PackageOpen, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useAdminOrdersStore } from "@/store/useAdminOrdersStore";
import { OrderRow } from "@/components/ui/admin/orders/OrderRow";
import { DetailedOrderView } from "@/components/ui/admin/orders/DetailedOrderView";

export const NewOrdersClient: React.FC = () => {
  const {
    newOrders,
    isLoadingNew,
    selectedOrder,
    setSelectedOrder,
    fetchNewOrders,
  } = useAdminOrdersStore();

  const handleRefresh = () => {
    fetchNewOrders().catch((err) => {
      const msg = err instanceof Error ? err.message : "Failed to load new orders";
      toast.error(msg);
    });
  };

  useEffect(() => {
    handleRefresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchNewOrders]);

  return (
    <div className="min-h-screen bg-gray-50/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                New Orders
              </h1>
              {!isLoadingNew && (
                <span className="inline-flex items-center rounded-full bg-rose-50 border border-rose-200 px-3 py-0.5 text-xs font-bold text-rose-700 tabular-nums">
                  {newOrders.length}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-gray-500">
              Select any order row to inspect customizations, packaging, and mark as packed.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoadingNew}
            className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-800 shadow-2xs transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingNew ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Column Header Bar */}
        <div className="hidden sm:grid grid-cols-12 px-6 py-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <span className="col-span-2">Order ID</span>
          <span className="col-span-2 text-center">Order Qty</span>
          <span className="col-span-2 text-center">Date</span>
          <span className="col-span-2 text-center">Time</span>
          <span className="col-span-2 text-center">Total Price</span>
          <span className="col-span-2 text-right">Payment Status</span>
        </div>

        {/* Orders List / States */}
        {isLoadingNew ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-16 rounded-2xl bg-white border border-gray-200/70 animate-pulse"
              />
            ))}
          </div>
        ) : newOrders.length === 0 ? (
          <div className="rounded-3xl bg-white border border-gray-200/80 p-12 text-center space-y-2">
            <PackageOpen className="w-9 h-9 text-gray-400 mx-auto" />
            <p className="text-sm font-semibold text-gray-900">No new orders right now</p>
            <p className="text-xs text-gray-500">
              Newly placed orders awaiting packing will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {newOrders.map((order) => (
              <OrderRow
                key={order.id}
                order={order}
                onSelect={(clickedOrder) => setSelectedOrder(clickedOrder)}
              />
            ))}
          </div>
        )}

        <DetailedOrderView
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      </div>
    </div>
  );
};