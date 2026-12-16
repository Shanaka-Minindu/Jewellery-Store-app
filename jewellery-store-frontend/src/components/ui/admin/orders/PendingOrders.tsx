"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { Calendar, Clock, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { useAdminOrdersStore } from "@/store/useAdminOrdersStore";
import { OrderRow } from "./OrderRow";
import { DetailedOrderView } from "./DetailedOrderView";

export const PendingOrders: React.FC = () => {
  const {
    pendingOrders,
    pendingDateFilter,
    isLoadingPending,
    selectedOrder,
    setSelectedOrder,
    setPendingDateFilter,
    fetchPendingOrders,
  } = useAdminOrdersStore();

  const dateInputRef = useRef<HTMLInputElement>(null);

  const handleLoadOrders = useCallback(() => {
    fetchPendingOrders(pendingDateFilter).catch((err) => {
      const msg = err instanceof Error ? err.message : "Failed to load pending orders";
      toast.error(msg);
    });
  }, [pendingDateFilter, fetchPendingOrders]);

  useEffect(() => {
    handleLoadOrders();
  }, [handleLoadOrders]);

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
        {/* Header & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                Pending Orders
              </h1>
              {!isLoadingPending && (
                <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-3 py-0.5 text-xs font-bold text-amber-800 tabular-nums">
                  {pendingOrders.length}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-gray-500">
              Orders awaiting payment verification, confirmation, or processing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {pendingDateFilter && (
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-gray-900 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs">
                <span>{pendingDateFilter}</span>
                <button
                  type="button"
                  onClick={() => setPendingDateFilter("")}
                  aria-label="Clear date filter"
                  className="p-0.5 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleOpenDatePicker}
              aria-label="Filter pending orders by date"
              title="Filter by date"
              className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-800 shadow-2xs transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-gray-600" />
              <span>{pendingDateFilter ? "Change Date" : "Filter Date"}</span>
            </button>

            <button
              type="button"
              onClick={handleLoadOrders}
              disabled={isLoadingPending}
              className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-800 shadow-2xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingPending ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>

            <input
              ref={dateInputRef}
              type="date"
              value={pendingDateFilter}
              onChange={(e) => setPendingDateFilter(e.target.value)}
              aria-label="Select pending order date"
              className="sr-only"
            />
          </div>
        </div>

        {/* Column Headers */}
        <div className="hidden sm:grid grid-cols-12 px-6 py-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <span className="col-span-2">Order ID</span>
          <span className="col-span-2 text-center">Order Qty</span>
          <span className="col-span-2 text-center">Date</span>
          <span className="col-span-2 text-center">Time</span>
          <span className="col-span-2 text-center">Total Price</span>
          <span className="col-span-2 text-right">Payment Status</span>
        </div>

        {/* Orders List / Loading / Empty State */}
        {isLoadingPending ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-16 rounded-2xl bg-white border border-gray-200/70 animate-pulse"
              />
            ))}
          </div>
        ) : pendingOrders.length === 0 ? (
          <div className="rounded-3xl bg-white border border-gray-200/80 p-12 text-center space-y-2">
            <Clock className="w-9 h-9 text-gray-400 mx-auto" />
            <p className="text-sm font-semibold text-gray-900">No pending orders found</p>
            <p className="text-xs text-gray-500">
              {pendingDateFilter
                ? `No pending orders were recorded on ${pendingDateFilter}.`
                : "Orders awaiting payment or confirmation will appear here."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingOrders.map((order) => (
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