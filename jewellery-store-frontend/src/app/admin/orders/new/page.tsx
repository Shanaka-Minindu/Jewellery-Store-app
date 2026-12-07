"use client";

import React, { useEffect } from "react";
import { toast } from "sonner";
import { useAdminOrdersStore } from "@/store/useAdminOrdersStore";
import { OrderRow } from "@/components/ui/admin/orders/OrderRow";
import { DetailedOrderView } from "@/components/ui/admin/orders/DetailedOrderView";

export default function NewOrdersPage() {
  const {
    newOrders,
    isLoadingNew,
    selectedOrder,
    setSelectedOrder,
    fetchNewOrders,
  } = useAdminOrdersStore();

  useEffect(() => {
    fetchNewOrders().catch((err) => {
      const msg = err instanceof Error ? err.message : "Failed to load new orders";
      toast.error(msg);
    });
  }, [fetchNewOrders]);

  return (
    <div className="p-6 sm:p-10 space-y-6">
      <h1 className="text-xl font-bold underline underline-offset-4 text-[#111111]">
        New Orders
      </h1>

      <div className="hidden sm:grid grid-cols-6 px-6 text-sm font-bold text-[#111111]">
        <span>Order Id</span>
        <span className="text-center">Order Qty</span>
        <span className="text-center">Date</span>
        <span className="text-center">Time</span>
        <span className="text-center">Price</span>
        <span className="text-right">Payment Status</span>
      </div>

      {isLoadingNew ? (
        <div className="py-12 text-center text-sm text-gray-500">Loading new orders...</div>
      ) : newOrders.length === 0 ? (
        <div className="py-12 text-center text-sm text-gray-500">No new orders found.</div>
      ) : (
        <div className="space-y-3.5">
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
  );
}