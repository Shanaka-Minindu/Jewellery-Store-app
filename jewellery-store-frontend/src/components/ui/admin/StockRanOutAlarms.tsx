"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { adminDashboardService } from "@/services/adminDashboardService";
import { StockAlarmItem } from "@/types/adminDashboard";
import { StockAlarmItemCard } from "./StockAlarmItemCard";
import { Pagination } from "@/components/ui/Pagination"; // adjust path to your Pagination component

interface StockRanOutAlarmsProps {
  pageSize?: number;
}

export const StockRanOutAlarms: React.FC<StockRanOutAlarmsProps> = ({ pageSize = 6 }) => {
  const [items, setItems] = useState<StockAlarmItem[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadAlarms = useCallback(
    async (page: number) => {
      setIsLoading(true);
      try {
        const data = await adminDashboardService.getStockAlarms(page, pageSize);
        setItems(Array.isArray(data.content) ? data.content : []);
        setTotalPages(Number(data.totalPages ?? 0));
        setCurrentPage(Number(data.number ?? page));
      } catch (err) {
        console.error("Failed to load stock alarms", err);
        toast.error("Failed to load stock alarms.");
      } finally {
        setIsLoading(false);
      }
    },
    [pageSize]
  );

  useEffect(() => {
    loadAlarms(currentPage);
  }, [loadAlarms, currentPage]);

  return (
    <section className="space-y-4">
      <h2 className="text-base sm:text-lg font-bold text-gray-900 underline underline-offset-4">
        Stock Ran Out Alarms
      </h2>

      {isLoading ? (
        <div className="py-10 text-center text-sm text-gray-500">
          Loading stock alarms...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-gray-50 border border-gray-200 p-8 text-center text-sm text-gray-500">
          No low or out-of-stock variants (below 3 qty) right now.
        </div>
      ) : (
        <div className="space-y-3.5">
          {items.map((item) => (
            <StockAlarmItemCard key={item.sizeVariantId} item={item} />
          ))}
        </div>
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(nextPage) => {
          if (nextPage >= 0 && nextPage < totalPages) {
            setCurrentPage(nextPage);
          }
        }}
      />
    </section>
  );
};