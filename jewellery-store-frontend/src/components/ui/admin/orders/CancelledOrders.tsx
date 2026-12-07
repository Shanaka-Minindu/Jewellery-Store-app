"use client";

import React, { useEffect, useRef } from "react";
import { Calendar, X } from "lucide-react";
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

  useEffect(() => {
    fetchCancelledOrders(cancelledDateFilter).catch((err) => {
      const msg = err instanceof Error ? err.message : "Failed to load cancelled orders";
      toast.error(msg);
    });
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
    <div className="p-6 sm:p-10 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-bold underline underline-offset-4 text-[#111111]">
          Cancelled Orders
        </h1>

        <div className="relative flex items-center gap-2">
          {cancelledDateFilter && (
            <div className="flex items-center gap-1.5 rounded-full bg-[#ECECEC] px-3.5 py-1.5 text-xs font-semibold text-[#111111]">
              <span>{cancelledDateFilter}</span>
              <button
                type="button"
                onClick={() => setCancelledDateFilter("")}
                aria-label="Clear date filter"
                className="p-0.5 rounded-full hover:bg-black/10 transition-colors cursor-pointer"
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
            className="p-2 rounded-lg text-[#111111] hover:bg-black/5 transition-colors cursor-pointer"
          >
            <Calendar className="w-6 h-6 stroke-[2]" />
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

      <div className="hidden sm:grid grid-cols-6 px-6 text-sm font-bold text-[#111111]">
        <span>Order Id</span>
        <span className="text-center">Order Qty</span>
        <span className="text-center">Date</span>
        <span className="text-center">Time</span>
        <span className="text-center">Price</span>
        <span className="text-right">Payment Status</span>
      </div>

      {isLoadingCancelled ? (
        <div className="py-12 text-center text-sm text-gray-500">
          Loading cancelled orders...
        </div>
      ) : cancelledOrders.length === 0 ? (
        <div className="py-12 text-center text-sm text-gray-500">
          {cancelledDateFilter
            ? `No cancelled orders found for ${cancelledDateFilter}.`
            : "No cancelled orders found."}
        </div>
      ) : (
        <div className="space-y-3.5">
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
  );
};