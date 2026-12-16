"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import { AdminOrder } from "@/types/adminOrder";

interface OrderRowProps {
  order: AdminOrder;
  onSelect: (order: AdminOrder) => void;
}

function formatDateAndTime(isoString: string): { dateStr: string; timeStr: string } {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return { dateStr: "-", timeStr: "-" };
  }

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return {
    dateStr: `${day}/${month}/${year}`,
    timeStr: `${hours}:${minutes}`,
  };
}

function getPaymentBadge(status: AdminOrder["paymentStatus"]) {
  switch (status) {
    case "PAID":
      return {
        label: "Success",
        className: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        dotClass: "bg-emerald-500",
      };
    case "FAILED":
      return {
        label: "Failed",
        className: "bg-rose-50 text-rose-700 border border-rose-200",
        dotClass: "bg-rose-500",
      };
    case "REFUNDED":
      return {
        label: "Refunded",
        className: "bg-amber-50 text-amber-800 border border-amber-200",
        dotClass: "bg-amber-500",
      };
    default:
      return {
        label: "Pending",
        className: "bg-gray-100 text-gray-700 border border-gray-200",
        dotClass: "bg-gray-400",
      };
  }
}

export const OrderRow: React.FC<OrderRowProps> = ({ order, onSelect }) => {
  const { dateStr, timeStr } = formatDateAndTime(order.createdAt);
  const badge = getPaymentBadge(order.paymentStatus);

  const formattedPrice = `Rs ${Number(order.totalAmount || 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  return (
    <button
      type="button"
      onClick={() => onSelect(order)}
      className="group w-full rounded-2xl bg-white hover:bg-gray-50/90 border border-gray-200/90 hover:border-gray-300 shadow-2xs hover:shadow-sm transition-all px-5 sm:px-6 py-4 grid grid-cols-2 sm:grid-cols-12 items-center gap-3 text-left cursor-pointer"
    >
      <span className="col-span-1 sm:col-span-2 text-sm font-bold text-gray-900 tabular-nums">
        #{order.id}
      </span>

      <span className="col-span-1 sm:col-span-2 text-right sm:text-center text-sm font-semibold text-gray-700 tabular-nums">
        {order.totalQuantity} {order.totalQuantity === 1 ? "item" : "items"}
      </span>

      <span className="col-span-1 sm:col-span-2 text-xs sm:text-sm font-medium text-gray-600 sm:text-center tabular-nums">
        {dateStr}
      </span>

      <span className="col-span-1 sm:col-span-2 text-right sm:text-center text-xs sm:text-sm font-medium text-gray-600 tabular-nums">
        {timeStr}
      </span>

      <span className="col-span-1 sm:col-span-2 text-sm font-bold text-gray-900 sm:text-center tabular-nums">
        {formattedPrice}
      </span>

      <div className="col-span-1 sm:col-span-2 flex items-center justify-end gap-2.5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${badge.dotClass}`} />
          <span>{badge.label}</span>
        </span>
        <ChevronRight className="hidden sm:block w-4 h-4 text-gray-400 group-hover:text-gray-800 group-hover:translate-x-0.5 transition-all shrink-0" />
      </div>
    </button>
  );
};