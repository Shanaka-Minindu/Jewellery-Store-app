"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { AdminOrder } from "@/types/adminOrder";
import { useAdminOrdersStore } from "@/store/useAdminOrdersStore";
import { OrderItemDisplay, OrderItemDisplayData } from "./OrderItemDisplay";

interface DetailedOrderViewProps {
  order: AdminOrder | null;
  onClose: () => void;
}

const formatCurrency = (amount: number) =>
  `Rs ${Number(amount || 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const DetailedOrderView: React.FC<DetailedOrderViewProps> = ({
  order,
  onClose,
}) => {
  const { markOrderAsPacked, markOrderAsNew, markOrderAsDelivered,releaseBackItemsToStore } = useAdminOrdersStore();

  const [isSubmittingAction, setIsSubmittingAction] = useState(false);
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [orderDeliveryCode, setOrderDeliveryCode] = useState("");
  const [deliveryService, setDeliveryService] = useState("");

  useEffect(() => {
    setIsDeliveryModalOpen(false);
    setOrderDeliveryCode(order?.orderDeliveryCode ?? "");
    setDeliveryService(order?.deliveryService ?? "");
  }, [order]);

  console.log(order)
  useEffect(() => {
    if (!order) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isDeliveryModalOpen) {
          setIsDeliveryModalOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [order, isDeliveryModalOpen, onClose]);

  if (!order) return null;

  const isPackedOrder = order.orderStatus === "PACKED";
  const isDeliveredOrder = order.orderStatus === "DELIVERED";
  const isPendingOrder = order.orderStatus === "PENDING";
  const isCancelledOrder = order.orderStatus === "CANCELLED";
  const fullCustomerName = `${order.firstName} ${order.lastName}`.trim();
  const fullDeliveryAddress = [
    order.address,
    order.addressLine2,
    order.city,
    order.postalCode,
  ]
    .filter(Boolean)
    .join(", ");

    const handleReleaseBackItems = async () => {
    setIsSubmittingAction(true);
    try {
      await releaseBackItemsToStore(order.id);
      toast.success(`Order #${order.id} cancelled and items released back to store`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to release items back to store";
      toast.error(message);
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const handleMarkAsPacked = async () => {
    setIsSubmittingAction(true);
    try {
      await markOrderAsPacked(order.id);
      toast.success(`Order #${order.id} marked as PACKED`);
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to mark order as packed";
      toast.error(message);
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const handleMarkAsNew = async () => {
    setIsSubmittingAction(true);
    try {
      await markOrderAsNew(order.id);
      toast.success(`Order #${order.id} moved back to NEW`);
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to move order to NEW";
      toast.error(message);
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const handleConfirmDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedCode = orderDeliveryCode.trim();
    const trimmedService = deliveryService.trim();

    if (!trimmedCode || !trimmedService) {
      toast.error("Please enter both Delivery Code and Delivery Service.");
      return;
    }

    setIsSubmittingAction(true);
    try {
      await markOrderAsDelivered(order.id, {
        orderDeliveryCode: trimmedCode,
        deliveryService: trimmedService,
      });
      toast.success(`Order #${order.id} marked as DELIVERED`);
      setIsDeliveryModalOpen(false);
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to mark order as delivered";
      toast.error(message);
    } finally {
      setIsSubmittingAction(false);
    }
  };

  return (
    <>
      {/* Main Order Details Modal */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-6 overflow-y-auto"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Order #${order.id} details`}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-[28px] bg-[#E5E5E5] text-[#111111] shadow-2xl overflow-hidden"
        >
          {/* Top Metadata Header */}
          <div className="px-6 pt-5 pb-4 sm:px-8 bg-[#E5E5E5] border-b border-black/5 flex items-start justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-1.5 text-sm">
              <div className="flex items-baseline gap-2">
                <span className="w-32 shrink-0 text-[#111111]">Order Id</span>
                <span>:</span>
                <span className="font-medium">{order.id}</span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="w-32 shrink-0 text-[#111111]">Delivery address</span>
                <span>:</span>
                <span className="font-medium">{fullDeliveryAddress}</span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="w-32 shrink-0 text-[#111111]">Customer name</span>
                <span>:</span>
                <span className="font-medium">{fullCustomerName}</span>
              </div>

              {isPackedOrder || isDeliveredOrder ? (
                <div className="flex items-baseline gap-2">
                  <span className="w-32 shrink-0 text-[#111111]">Delivery Fee</span>
                  <span>:</span>
                  <span className="font-medium">{formatCurrency(order.deliveryFee)}</span>
                </div>
              ) : (
                <div className="hidden sm:block" />
              )}

              <div className="flex items-baseline gap-2">
                <span className="w-32 shrink-0 text-[#111111]">Phone number</span>
                <span>:</span>
                <span className="font-medium">{order.phone}</span>
              </div>

              {isDeliveredOrder && (
                <>
                  <div className="hidden sm:block" />

                  <div className="flex items-baseline gap-2">
                    <span className="w-32 shrink-0 text-[#111111]">Delivery code</span>
                    <span>:</span>
                    <span className="font-medium">{order.orderDeliveryCode || "-"}</span>
                  </div>

                  <div className="hidden sm:block" />

                  <div className="flex items-baseline gap-2">
                    <span className="w-32 shrink-0 text-[#111111]">Delivery Service</span>
                    <span>:</span>
                    <span className="font-medium">{order.deliveryService || "-"}</span>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close order details"
              className="p-1.5 rounded-lg text-[#111111] hover:bg-black/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>

            {isPendingOrder || isPackedOrder || isDeliveredOrder ? (
                <div className="flex items-baseline gap-2">
                  <span className="w-32 shrink-0 text-[#111111]">Delivery Fee</span>
                  <span>:</span>
                  <span className="font-medium">{formatCurrency(order.deliveryFee)}</span>
                </div>
              ) : (
                <div className="hidden sm:block" />
              )}
          </div>

          {/* Scrollable Order Items List */}
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-8 space-y-5">
            {order.items.map((item, idx) => {
              const resolvedUploadedImageUrls =
                Array.isArray(item.uploadedImageUrls) && item.uploadedImageUrls.length > 0
                  ? item.uploadedImageUrls
                  : item.uploadedImageUrl
                    ? [item.uploadedImageUrl]
                    : [];

              const displayItem: OrderItemDisplayData = {
                id: item.id,
                itemCode: item.itemCode,
                productName: item.productName,
                productImage: item.productImage,
                variantColor: item.variantColor,
                variantSize: item.variantSize,
                productSize: item.variantSize,
                quantity: item.quantity,
                productPrice: item.unitPrice,
                unitPrice: item.unitPrice,
                packageOptionId: item.packageOptionId,
                packageCategoryTitle: item.packageCategoryTitle,
                packageName: item.packageName,
                packageImage: item.packageImage,
                packageExtraPrice: item.packageExtraPrice,
                frontMessage: item.frontMessage,
                backMessage: item.backMessage,
                additionalNotes: item.additionalNotes,
                customMessageExtraPrice: item.customMessageExtraPrice,
                uploadedImageUrl: resolvedUploadedImageUrls[0] ?? null,
                uploadedImageUrls: resolvedUploadedImageUrls,
              };

              return (
                <OrderItemDisplay
                  key={item.id}
                  item={displayItem}
                  index={idx}
                  defaultExpanded={idx < 3}
                />
              );
            })}
          </div>

          {/* Bottom Action Footer */}
          {!isDeliveredOrder && !isCancelledOrder && (
            <div className="px-6 py-4 sm:px-8 bg-[#E5E5E5] flex flex-wrap items-center justify-end gap-4 border-t border-black/5">
              {isPendingOrder && (
                <button
                  type="button"
                  disabled={isSubmittingAction}
                  onClick={handleReleaseBackItems}
                  className="rounded-full bg-[#3A8FA0] hover:bg-[#317B8A] disabled:opacity-60 text-white font-bold text-sm px-8 py-3 transition-colors cursor-pointer"
                >
                  {isSubmittingAction ? "Releasing..." : "Release back Items to Store"}
                </button>
              )}

              {isPackedOrder && (
                <>
                  <button
                    type="button"
                    disabled={isSubmittingAction}
                    onClick={handleMarkAsNew}
                    className="rounded-full bg-[#558B16] hover:bg-[#497812] disabled:opacity-60 text-white font-bold text-sm px-8 py-3 transition-colors cursor-pointer"
                  >
                    {isSubmittingAction ? "Updating..." : "Mark as New"}
                  </button>

                  <button
                    type="button"
                    disabled={isSubmittingAction}
                    onClick={() => setIsDeliveryModalOpen(true)}
                    className="rounded-full bg-[#A12C2C] hover:bg-[#8B2424] disabled:opacity-60 text-white font-bold text-sm px-8 py-3 transition-colors cursor-pointer"
                  >
                    Mark as Delivered
                  </button>
                </>
              )}

              {order.orderStatus === "NEW" && (
                <button
                  type="button"
                  disabled={isSubmittingAction}
                  onClick={handleMarkAsPacked}
                  className="rounded-full bg-[#FFE600] hover:bg-[#F5DC00] disabled:opacity-60 text-[#111111] font-bold text-sm px-8 py-3 transition-colors cursor-pointer"
                >
                  {isSubmittingAction ? "Updating..." : "Mark as Packed"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delivery Info Popup Modal */}
      {isDeliveryModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setIsDeliveryModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Delivery Info"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[28px] bg-[#EFEFEF] p-6 sm:p-8 text-[#111111] shadow-2xl"
          >
            <div className="relative flex items-center justify-center mb-6">
              <h2 className="text-lg font-bold text-[#111111]">Delivery Info</h2>
              <button
                type="button"
                onClick={() => setIsDeliveryModalOpen(false)}
                aria-label="Close delivery info modal"
                className="absolute right-0 p-1 rounded-lg text-[#111111] hover:bg-black/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmDelivery} className="space-y-5">
              <div>
                <label
                  htmlFor="orderDeliveryCode"
                  className="block text-sm font-bold text-[#111111] mb-2"
                >
                  Delivery Code
                </label>
                <input
                  id="orderDeliveryCode"
                  type="text"
                  value={orderDeliveryCode}
                  onChange={(e) => setOrderDeliveryCode(e.target.value)}
                  placeholder="Enter delivery / tracking code"
                  className="w-full rounded-2xl bg-white px-4 py-3.5 text-sm text-[#111111] outline-none border border-transparent focus:border-black/25"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="deliveryService"
                  className="block text-sm font-bold text-[#111111] mb-2"
                >
                  Delivery Service
                </label>
                <input
                  id="deliveryService"
                  type="text"
                  value={deliveryService}
                  onChange={(e) => setDeliveryService(e.target.value)}
                  placeholder="Enter courier / delivery service"
                  className="w-full rounded-2xl bg-white px-4 py-3.5 text-sm text-[#111111] outline-none border border-transparent focus:border-black/25"
                  required
                />
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmittingAction}
                  className="rounded-full bg-[#A12C2C] hover:bg-[#8B2424] disabled:opacity-60 text-white font-bold text-sm px-8 py-3 transition-colors cursor-pointer"
                >
                  {isSubmittingAction ? "Saving..." : "Mark as Delivered"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};