"use client";

import React, { useEffect, useRef } from "react";
import { Calendar, X } from "lucide-react";
import { toast } from "sonner";
import { useAdminOrdersStore } from "@/store/useAdminOrdersStore";
import { OrderRow } from "./OrderRow";
import { DetailedOrderView } from "./DetailedOrderView";

export const DeliveredOrders: React.FC = () => {
  const {
    deliveredOrders,
    deliveredDateFilter,
    isLoadingDelivered,
    selectedOrder,
    setSelectedOrder,
    setDeliveredDateFilter,
    fetchDeliveredOrders,
  } = useAdminOrdersStore();

  const dateInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchDeliveredOrders(deliveredDateFilter).catch((err) => {
      const msg = err instanceof Error ? err.message : "Failed to load delivered orders";
      toast.error(msg);
    });
  }, [deliveredDateFilter, fetchDeliveredOrders]);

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
      {/* Header Row with Title & Calendar Date Filter */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-bold underline underline-offset-4 text-[#111111]">
          Delivered Orders
        </h1>

        <div className="relative flex items-center gap-2">
          {deliveredDateFilter && (
            <div className="flex items-center gap-1.5 rounded-full bg-[#ECECEC] px-3.5 py-1.5 text-xs font-semibold text-[#111111]">
              <span>{deliveredDateFilter}</span>
              <button
                type="button"
                onClick={() => setDeliveredDateFilter("")}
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
            aria-label="Filter delivered orders by date"
            title="Filter by date"
            className="p-2 rounded-lg text-[#111111] hover:bg-black/5 transition-colors cursor-pointer"
          >
            <Calendar className="w-6 h-6 stroke-[2]" />
          </button>

          <input
            ref={dateInputRef}
            type="date"
            value={deliveredDateFilter}
            onChange={(e) => setDeliveredDateFilter(e.target.value)}
            aria-label="Select delivered order date"
            className="sr-only"
          />
        </div>
      </div>

      {/* Table Column Headings */}
      <div className="hidden sm:grid grid-cols-6 px-6 text-sm font-bold text-[#111111]">
        <span>Order Id</span>
        <span className="text-center">Order Qty</span>
        <span className="text-center">Date</span>
        <span className="text-center">Time</span>
        <span className="text-center">Price</span>
        <span className="text-right">Payment Status</span>
      </div>

      {/* Orders List */}
      {isLoadingDelivered ? (
        <div className="py-12 text-center text-sm text-gray-500">
          Loading delivered orders...
        </div>
      ) : deliveredOrders.length === 0 ? (
        <div className="py-12 text-center text-sm text-gray-500">
          {deliveredDateFilter
            ? `No delivered orders found for ${deliveredDateFilter}.`
            : "No delivered orders found."}
        </div>
      ) : (
        <div className="space-y-3.5">
          {deliveredOrders.map((order) => (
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