"use client";

import React from "react";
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
      return { label: "Success", className: "bg-[#8CE62E] text-[#111111]" };
    case "FAILED":
      return { label: "Failed", className: "bg-red-500 text-white" };
    case "REFUNDED":
      return { label: "Refunded", className: "bg-amber-400 text-[#111111]" };
    default:
      return { label: "Pending", className: "bg-gray-300 text-[#111111]" };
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
      className="w-full rounded-full bg-[#ECECEC] hover:bg-[#E2E2E2] transition-colors px-6 py-3.5 grid grid-cols-2 sm:grid-cols-6 items-center gap-3 text-left cursor-pointer"
    >
      <span className="text-sm font-bold text-[#111111]">#{order.id}</span>

      <span className="text-sm font-bold text-[#111111] sm:text-center">
        {order.totalQuantity}
      </span>

      <span className="text-sm font-bold text-[#111111] sm:text-center">{dateStr}</span>

      <span className="text-sm font-bold text-[#111111] sm:text-center">{timeStr}</span>

      <span className="text-sm font-bold text-[#111111] sm:text-center">{formattedPrice}</span>

      <div className="flex sm:justify-end">
        <span
          className={`inline-flex items-center justify-center rounded-full px-5 py-1.5 text-sm font-bold ${badge.className}`}
        >
          {badge.label}
        </span>
      </div>
    </button>
  );
};