"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { SquarePen, Plus, Check, X } from "lucide-react";
import { toast } from "sonner";
import {
  DeliveryInfoData,
  UserOrderHistoryItem,
  UserProfileData,
} from "@/types/userProfile";
import { userProfileService } from "@/services/userProfileService";
import {
  DeliveryAddressFormValues,
  DeliveryAddressModal,
} from "./DeliveryAddressModal";
import {
  CartItemDetailedDisplay,

} from "@/components/checkout/CartItemDetailedDisplay";
import { ExtendedCheckoutDisplayItem } from "@/types/checkout";

const profileEditSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(100),
  lastName: z.string().trim().max(100).optional(),
  phone: z
    .string()
    .trim()
    .regex(/^07\d{8}$/, "Phone number must start with 07 and contain 10 digits"),
});

type ProfileEditFormValues = z.infer<typeof profileEditSchema>;

const formatRs = (val: number) =>
  `Rs ${Number(val || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const UserProfile: React.FC = () => {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfoData | null>(null);
  const [orders, setOrders] = useState<UserOrderHistoryItem[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting: isSavingProfile },
  } = useForm<ProfileEditFormValues>({
    resolver: zodResolver(profileEditSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phone: "",
    },
  });

  useEffect(() => {
    let active = true;

    const loadAll = async () => {
      setIsLoading(true);
      try {
        const [profileRes, deliveryRes, ordersRes] = await Promise.all([
          userProfileService.getProfile(),
          userProfileService.getDeliveryInfo(),
          userProfileService.getOrderHistory(),
        ]);

        if (!active) return;
        setProfile(profileRes);
        setDeliveryInfo(deliveryRes);
        setOrders(ordersRes ?? []);
        reset({
          firstName: profileRes.firstName ?? "",
          lastName: profileRes.lastName ?? "",
          phone: profileRes.phone ?? "",
        });
      } catch {
        if (active) {
          toast.error("Failed to load profile details.");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    loadAll();
    return () => {
      active = false;
    };
  }, [reset]);

  const handleStartEditProfile = () => {
    if (!profile) return;
    reset({
      firstName: profile.firstName ?? "",
      lastName: profile.lastName ?? "",
      phone: profile.phone ?? "",
    });
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async (values: ProfileEditFormValues) => {
    try {
      const updated = await userProfileService.updateProfile({
        firstName: values.firstName,
        lastName: values.lastName ?? "",
        phone: values.phone,
      });
      setProfile(updated);
      setIsEditingProfile(false);
      toast.success("Profile updated.");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Could not update profile.";
      toast.error(msg);
    }
  };

  const handleSaveDeliveryAddress = async (values: DeliveryAddressFormValues) => {
    try {
      const saved = await userProfileService.saveDeliveryInfo(values);
      setDeliveryInfo(saved);
      toast.success("Delivery address saved.");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Could not save delivery address.";
      toast.error(msg);
      throw err;
    }
  };

  const mapOrderItemToDisplay = (
    orderItem: UserOrderHistoryItem["items"][number]
  ): ExtendedCheckoutDisplayItem => {
    const qty = orderItem.quantity ?? 1;
    const unitPrice = Number(orderItem.unitPrice ?? 0);
    const pkgExtra = Number(orderItem.packageExtraPrice ?? 0);
    const customExtra = Number(orderItem.customMessageExtraPrice ?? 0);
    const discountedBase = Number(orderItem.discountedBasePrice ?? unitPrice);
    const sellingPrice = Number(orderItem.sellingPrice ?? discountedBase);

    const variantParts = [
      orderItem.variantColor,
      orderItem.variantSize ? `Size: ${orderItem.variantSize}` : null,
    ].filter(Boolean);

    return {
      productId: orderItem.productId ?? 0,
      variantId: orderItem.id,
      title: orderItem.title,
      variantLabel: variantParts.join(" · "),
      size: orderItem.variantSize ?? undefined,
      quantity: qty,
      unitPrice,
      originalUnitPrice: sellingPrice + pkgExtra + customExtra,
      sellingPrice,
      discountedBasePrice: discountedBase,
      discountPercent: orderItem.discountPercent ?? 0,
      packageExtraPrice: pkgExtra,
      customMessageExtraPrice: customExtra,
      lineTotal: unitPrice * qty,
      imageUrl: orderItem.imageUrl ?? undefined,
      available: true,
      packageOption:
        orderItem.packageName || orderItem.packageImage || pkgExtra > 0
          ? {
              isDefault: false,
              packageName: orderItem.packageName ?? "Selected Package",
              packageImage: orderItem.packageImage ?? undefined,
            }
          : undefined,
      customizations: {
        frontMessage: orderItem.frontMessage ?? undefined,
        backMessage: orderItem.backMessage ?? undefined,
        additionalNotes: orderItem.additionalNotes ?? undefined,
        uploadedImageBase64: orderItem.uploadedImageUrl ?? undefined,
      },
    };
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 text-sm text-gray-500">
        Loading profile...
      </div>
    );
  }

  const fullName = [profile?.firstName, profile?.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();
  const avatarLetter = (
    profile?.firstName?.trim() ||
    profile?.email?.trim() ||
    "U"
  )
    .charAt(0)
    .toUpperCase();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* 1 & 2: User Avatar + Name, Email, Phone (with Edit Option) */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-5 min-w-0 flex-1">
          <div
            className="w-20 h-20 rounded-full bg-[#D9D9D9] text-white text-3xl font-bold flex items-center justify-center shrink-0 select-none"
            aria-label={`Avatar for ${fullName || "User"}`}
          >
            {avatarLetter}
          </div>

          {!isEditingProfile ? (
            <div className="space-y-1.5 pt-1 text-sm text-gray-900">
              <p>
                <span className="font-semibold">Name :</span>{" "}
                <span>{fullName || "-"}</span>
              </p>
              <p>
                <span className="font-semibold">Email :</span>{" "}
                <span>{profile?.email || "-"}</span>
              </p>
              <p>
                <span className="font-semibold">Phone Number :</span>{" "}
                <span>{profile?.phone || "-"}</span>
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(handleSaveProfile)}
              noValidate
              className="w-full max-w-md space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-200"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    {...register("firstName")}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg outline-none focus:border-gray-900"
                  />
                  {errors.firstName && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors.firstName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    {...register("lastName")}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg outline-none focus:border-gray-900"
                  />
                  {errors.lastName && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Phone Number (07XXXXXXXX)
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  {...register("phone")}
                  className="w-full px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg outline-none focus:border-gray-900"
                />
                {errors.phone && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-gray-900 hover:bg-black rounded-lg disabled:opacity-50 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  {isSavingProfile ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {!isEditingProfile && (
          <button
            type="button"
            onClick={handleStartEditProfile}
            aria-label="Edit name and phone number"
            className="p-2 text-gray-800 hover:text-black transition-colors cursor-pointer"
          >
            <SquarePen className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* 3: Delivery Info Section */}
      <section className="rounded-2xl bg-[#EFEFEF] p-6">
        <div className="flex items-center justify-between gap-4 mb-3">
          <h2 className="text-sm font-bold text-gray-900">Delivery Info</h2>
          {deliveryInfo && (
            <button
              type="button"
              onClick={() => setIsAddressModalOpen(true)}
              aria-label="Edit delivery address"
              className="p-1.5 text-gray-800 hover:text-black transition-colors cursor-pointer"
            >
              <SquarePen className="w-4 h-4" />
            </button>
          )}
        </div>

        {deliveryInfo ? (
          <div className="text-xs sm:text-sm text-gray-800 space-y-1">
            <p className="font-semibold text-gray-900">
              {deliveryInfo.firstName} {deliveryInfo.lastName} · {deliveryInfo.phone}
            </p>
            <p>{deliveryInfo.address}</p>
            {deliveryInfo.addressLine2 && <p>{deliveryInfo.addressLine2}</p>}
            <p>
              {deliveryInfo.city}
              {deliveryInfo.postalCode ? ` ${deliveryInfo.postalCode}` : ""}
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs sm:text-sm text-gray-600">
              No delivery address saved yet.
            </p>
            <button
              type="button"
              onClick={() => setIsAddressModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gray-900 hover:bg-black rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Delivery Address
            </button>
          </div>
        )}
      </section>

      {/* 4: Order History Section */}
      <section className="space-y-4">
        <h2 className="text-sm font-bold text-gray-900 underline underline-offset-4">
          Order History
        </h2>

        {orders.length === 0 ? (
          <p className="text-sm text-gray-500 py-4">You have no orders yet.</p>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order.orderId}
                className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 space-y-4"
              >
                {/* Order Header: Order ID, Order Status, Payment Status */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                    <span className="font-bold text-gray-900">
                      Order #{order.orderId}
                    </span>
                    <span className="text-gray-700">
                      Order Status:{" "}
                      <strong className="font-semibold text-gray-900">
                        {order.orderStatus}
                      </strong>
                    </span>
                    <span className="text-gray-700">
                      Payment Status:{" "}
                      <strong className="font-semibold text-gray-900">
                        {order.paymentStatus}
                      </strong>
                    </span>
                  </div>

                  <span className="text-xs sm:text-sm font-bold text-gray-900">
                    Total: {formatRs(order.totalAmount)}
                  </span>
                </div>

                {/* Order Items using CartItemDetailedDisplay */}
                <div className="space-y-3">
                  {order.items.map((orderItem) => {
                    const displayItem = mapOrderItemToDisplay(orderItem);
                    const targetUrl = orderItem.productId
                      ? `/products/${orderItem.productId}`
                      : null;

                    return (
                      <div
                        key={orderItem.id}
                        onClick={() => {
                          if (targetUrl) {
                            router.push(targetUrl);
                          }
                        }}
                        className={
                          targetUrl
                            ? "cursor-pointer rounded-2xl transition-opacity hover:opacity-95"
                            : undefined
                        }
                      >
                        <CartItemDetailedDisplay item={displayItem} />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Delivery Address Popup Box */}
      <DeliveryAddressModal
        isOpen={isAddressModalOpen}
        initialData={deliveryInfo}
        defaultFirstName={profile?.firstName}
        defaultLastName={profile?.lastName ?? ""}
        defaultPhone={profile?.phone}
        onClose={() => setIsAddressModalOpen(false)}
        onSave={handleSaveDeliveryAddress}
      />
    </div>
  );
};