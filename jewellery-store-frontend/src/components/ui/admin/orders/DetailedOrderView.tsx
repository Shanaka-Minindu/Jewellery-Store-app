"use client";

import React, { useEffect, useState } from "react";
import { MapPin, PackageCheck, Phone, RotateCcw, Truck, User, X } from "lucide-react";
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

function getOrderStatusBadge(status: AdminOrder["orderStatus"]) {
  switch (status) {
    case "NEW":
      return "bg-rose-50 text-rose-700 border border-rose-200";
    case "PACKED":
      return "bg-amber-50 text-amber-800 border border-amber-200";
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    case "CANCELLED":
      return "bg-gray-200 text-gray-700 border border-gray-300";
    default:
      return "bg-sky-50 text-sky-700 border border-sky-200";
  }
}

export const DetailedOrderView: React.FC<DetailedOrderViewProps> = ({
  order,
  onClose,
}) => {
  const {
    markOrderAsPacked,
    markOrderAsNew,
    markOrderAsDelivered,
    releaseBackItemsToStore,
  } = useAdminOrdersStore();

  const [isSubmittingAction, setIsSubmittingAction] = useState(false);
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [orderDeliveryCode, setOrderDeliveryCode] = useState("");
  const [deliveryService, setDeliveryService] = useState("");

  useEffect(() => {
    setIsDeliveryModalOpen(false);
    setOrderDeliveryCode(order?.orderDeliveryCode ?? "");
    setDeliveryService(order?.deliveryService ?? "");
  }, [order]);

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
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-3 sm:p-6 overflow-y-auto"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Order #${order.id} details`}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-3xl bg-gray-100 text-gray-900 shadow-2xl border border-gray-200 overflow-hidden"
        >
          {/* Top Metadata Header */}
          <div className="px-6 pt-5 pb-5 sm:px-8 bg-white border-b border-gray-200 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 tabular-nums">
                  Order #{order.id}
                </h2>
                <span
                  className={`inline-flex items-center rounded-full px-3 py-0.5 text-xs font-bold ${getOrderStatusBadge(
                    order.orderStatus
                  )}`}
                >
                  {order.orderStatus}
                </span>
                <span className="text-xs font-medium text-gray-500">
                  Total: <strong className="text-gray-900">{formatCurrency(order.totalAmount)}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close order details"
                className="p-2 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
              <div className="flex items-start gap-2.5 rounded-2xl bg-gray-50 border border-gray-200/70 p-3">
                <User className="w-4 h-4 text-gray-500 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Customer Name
                  </p>
                  <p className="font-semibold text-gray-900 truncate">
                    {fullCustomerName || "-"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-2xl bg-gray-50 border border-gray-200/70 p-3">
                <Phone className="w-4 h-4 text-gray-500 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Phone Number
                  </p>
                  <p className="font-semibold text-gray-900">{order.phone || "-"}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-2xl bg-gray-50 border border-gray-200/70 p-3">
                <MapPin className="w-4 h-4 text-gray-500 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Delivery Address
                  </p>
                  <p className="font-medium text-gray-900 break-words">
                    {fullDeliveryAddress || "-"}
                  </p>
                </div>
              </div>

              {(isPendingOrder || isPackedOrder || isDeliveredOrder) && (
                <div className="flex items-start gap-2.5 rounded-2xl bg-gray-50 border border-gray-200/70 p-3">
                  <Truck className="w-4 h-4 text-gray-500 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      Delivery Fee
                    </p>
                    <p className="font-semibold text-gray-900">
                      {formatCurrency(order.deliveryFee)}
                    </p>
                  </div>
                </div>
              )}

              {isDeliveredOrder && (
                <>
                  <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200/80 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                      Delivery Code
                    </p>
                    <p className="font-bold text-gray-900 mt-0.5">
                      {order.orderDeliveryCode || "-"}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200/80 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                      Delivery Service
                    </p>
                    <p className="font-bold text-gray-900 mt-0.5">
                      {order.deliveryService || "-"}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Scrollable Order Items List */}
          <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-8 space-y-4">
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
            <div className="px-6 py-4 sm:px-8 bg-white flex flex-wrap items-center justify-end gap-3 border-t border-gray-200">
              {isPendingOrder && (
                <button
                  type="button"
                  disabled={isSubmittingAction}
                  onClick={handleReleaseBackItems}
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 disabled:opacity-60 text-white font-semibold text-sm px-6 py-2.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>
                    {isSubmittingAction ? "Releasing..." : "Release back Items to Store"}
                  </span>
                </button>
              )}

              {isPackedOrder && (
                <>
                  <button
                    type="button"
                    disabled={isSubmittingAction}
                    onClick={handleMarkAsNew}
                    className="inline-flex items-center gap-2 rounded-xl bg-lime-700 hover:bg-lime-800 disabled:opacity-60 text-white font-semibold text-sm px-6 py-2.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{isSubmittingAction ? "Updating..." : "Mark as New"}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isSubmittingAction}
                    onClick={() => setIsDeliveryModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-rose-700 hover:bg-rose-800 disabled:opacity-60 text-white font-semibold text-sm px-6 py-2.5 transition-colors cursor-pointer"
                  >
                    <Truck className="w-4 h-4" />
                    <span>Mark as Delivered</span>
                  </button>
                </>
              )}

              {order.orderStatus === "NEW" && (
                <button
                  type="button"
                  disabled={isSubmittingAction}
                  onClick={handleMarkAsPacked}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-500 disabled:opacity-60 text-gray-950 font-bold text-sm px-6 py-2.5 shadow-2xs transition-colors cursor-pointer"
                >
                  <PackageCheck className="w-4 h-4" />
                  <span>{isSubmittingAction ? "Updating..." : "Mark as Packed"}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delivery Info Popup Modal */}
      {isDeliveryModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
          onClick={() => setIsDeliveryModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Delivery Info"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 text-gray-900 shadow-2xl border border-gray-200"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Delivery Info</h2>
                <p className="text-xs text-gray-500">
                  Add tracking details to complete Order #{order.id}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDeliveryModalOpen(false)}
                aria-label="Close delivery info modal"
                className="p-2 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmDelivery} className="space-y-4">
              <div>
                <label
                  htmlFor="orderDeliveryCode"
                  className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2"
                >
                  Delivery Code
                </label>
                <input
                  id="orderDeliveryCode"
                  type="text"
                  value={orderDeliveryCode}
                  onChange={(e) => setOrderDeliveryCode(e.target.value)}
                  placeholder="Enter delivery / tracking code"
                  className="w-full rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none border border-gray-300 focus:border-gray-900 focus:bg-white transition-colors"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="deliveryService"
                  className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2"
                >
                  Delivery Service
                </label>
                <input
                  id="deliveryService"
                  type="text"
                  value={deliveryService}
                  onChange={(e) => setDeliveryService(e.target.value)}
                  placeholder="Enter courier / delivery service"
                  className="w-full rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none border border-gray-300 focus:border-gray-900 focus:bg-white transition-colors"
                  required
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsDeliveryModalOpen(false)}
                  className="rounded-xl bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-semibold text-sm px-5 py-2.5 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingAction}
                  className="rounded-xl bg-rose-700 hover:bg-rose-800 disabled:opacity-60 text-white font-semibold text-sm px-6 py-2.5 transition-colors cursor-pointer"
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