"use client";

import React, { useEffect, useRef } from "react";
import { Ban, Calendar, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { useAdminOrdersStore } from "@/store/useAdminOrdersStore";
import { OrderRow } from "./OrderRow";
import { DetailedOrderView } from "./DetailedOrderView";

export const CancelledOrders: React.FC = () => {
  const {
    cancelledOrders,
    cancelledDateFilter,
    isLoadingCancelled,
    selectedOrder,
    setSelectedOrder,
    setCancelledDateFilter,
    fetchCancelledOrders,
  } = useAdminOrdersStore();

  const dateInputRef = useRef<HTMLInputElement>(null);

  const handleRefresh = () => {
    fetchCancelledOrders(cancelledDateFilter).catch((err) => {
      const msg = err instanceof Error ? err.message : "Failed to load cancelled orders";
      toast.error(msg);
    });
  };

  useEffect(() => {
    handleRefresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cancelledDateFilter, fetchCancelledOrders]);

  const handleOpenDatePicker = () => {
    const input = dateInputRef.current;
    if (!input) return;
    if (typeof input.showPicker === "function") {
      input.showPicker();
    } else {
      input.focus();
      input.click();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                Cancelled Orders
              </h1>
              {!isLoadingCancelled && (
                <span className="inline-flex items-center rounded-full bg-gray-100 border border-gray-300 px-3 py-0.5 text-xs font-bold text-gray-700 tabular-nums">
                  {cancelledOrders.length}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-gray-500">
              Cancelled orders with inventory released back to store stock.
            </p>
          </div>

          <div className="relative flex items-center gap-2">
            {cancelledDateFilter && (
              <div className="flex items-center gap-1.5 rounded-xl bg-white border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-800 shadow-2xs">
                <span>{cancelledDateFilter}</span>
                <button
                  type="button"
                  onClick={() => setCancelledDateFilter("")}
                  aria-label="Clear date filter"
                  className="p-0.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleOpenDatePicker}
              aria-label="Filter cancelled orders by date"
              title="Filter by date"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 px-3.5 py-2.5 text-xs font-semibold text-gray-800 shadow-2xs transition-colors cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-gray-700" />
              <span className="hidden sm:inline">Filter Date</span>
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoadingCancelled}
              aria-label="Refresh cancelled orders"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 px-3.5 py-2.5 text-xs font-semibold text-gray-800 shadow-2xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoadingCancelled ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <input
              ref={dateInputRef}
              type="date"
              value={cancelledDateFilter}
              onChange={(e) => setCancelledDateFilter(e.target.value)}
              aria-label="Select cancelled order date"
              className="sr-only"
            />
          </div>
        </div>

        <div className="hidden sm:grid grid-cols-12 px-6 py-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <span className="col-span-2">Order ID</span>
          <span className="col-span-2 text-center">Order Qty</span>
          <span className="col-span-2 text-center">Date</span>
          <span className="col-span-2 text-center">Time</span>
          <span className="col-span-2 text-center">Total Price</span>
          <span className="col-span-2 text-right">Payment Status</span>
        </div>

        {isLoadingCancelled ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-16 rounded-2xl bg-white border border-gray-200/70 animate-pulse"
              />
            ))}
          </div>
        ) : cancelledOrders.length === 0 ? (
          <div className="rounded-3xl bg-white border border-gray-200/80 p-12 text-center space-y-2">
            <Ban className="w-9 h-9 text-gray-400 mx-auto" />
            <p className="text-sm font-semibold text-gray-900">
              {cancelledDateFilter
                ? `No cancelled orders found for ${cancelledDateFilter}`
                : "No cancelled orders found"}
            </p>
            <p className="text-xs text-gray-500">
              {cancelledDateFilter
                ? "Try clearing the selected date filter to view all cancelled orders."
                : "Cancelled orders will appear here."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {cancelledOrders.map((order) => (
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