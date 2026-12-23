"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { SquarePen, Plus, Check, X, LogOut } from "lucide-react";
import { toast } from "sonner";
import {
  DeliveryInfoData,
  UserOrderHistoryItem,
  UserProfileData,
} from "@/types/userProfile";
import { userProfileService } from "@/services/userProfileService";
import { authService } from "@/services/authService";
import { useAuthStore } from "@/store/useAuthStore";
import {
  DeliveryAddressFormValues,
  DeliveryAddressModal,
} from "./DeliveryAddressModal";
import { CartItemDetailedDisplay } from "@/components/checkout/CartItemDetailedDisplay";

const AUTH_STORAGE_KEY = "jewellery-auth-storage";

const profileEditSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(100),
  lastName: z.string().trim().max(100).optional(),
  phone: z
    .string()
    .trim()
    .regex(/^07\d{8}$/, "Phone number must start with 07 and contain 10 digits"),
});

type ProfileEditFormValues = z.infer<typeof profileEditSchema>;

export const UserProfile: React.FC = () => {
  const router = useRouter();
  const clearSession = useAuthStore((state) => state.clearSession);

  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfoData | null>(null);
  const [orders, setOrders] = useState<UserOrderHistoryItem[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);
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

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await authService.logout();
    } finally {
      clearSession();
      if (typeof window !== "undefined") {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
      toast.success("Logged out.");
      router.replace("/account/login");
      setIsLoggingOut(false);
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
      {/* 1 & 2: User Avatar + Name, Email, Phone (with Edit & Logout) */}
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

        <div className="flex flex-col items-end gap-2 shrink-0">
          {!isEditingProfile && (
            <button
              type="button"
              onClick={handleStartEditProfile}
              aria-label="Edit name and phone number"
              title="Edit profile"
              className="p-2 text-gray-800 hover:text-black hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <SquarePen className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
          </button>
        </div>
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
          <div className="relative overflow-hidden rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/80 via-white to-purple-50/70 p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-indigo-100">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600/10 px-3 py-1 text-xs font-semibold text-indigo-700">
                <span className="w-2 h-2 rounded-full bg-indigo-600" />
                Saved Shipping Address
              </span>
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(true)}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline underline-offset-4 cursor-pointer"
              >
                Edit Address
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-12 gap-x-4 gap-y-3 text-xs sm:text-sm">
              <dt className="sm:col-span-4 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-indigo-600/80">
                Recipient
              </dt>
              <dd className="sm:col-span-8 font-bold text-gray-900">
                {[deliveryInfo.firstName, deliveryInfo.lastName]
                  .filter(Boolean)
                  .join(" ") || "—"}
              </dd>

              <dt className="sm:col-span-4 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-purple-600/80">
                Phone
              </dt>
              <dd className="sm:col-span-8">
                <span className="inline-flex items-center rounded-md bg-purple-100/80 px-2.5 py-0.5 text-xs font-semibold text-purple-800">
                  {deliveryInfo.phone || "—"}
                </span>
              </dd>

              <dt className="sm:col-span-4 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-sky-600/80">
                Address
              </dt>
              <dd className="sm:col-span-8 font-medium text-gray-800 leading-relaxed">
                {deliveryInfo.address || "—"}
              </dd>

              {deliveryInfo.addressLine2 && (
                <>
                  <dt className="sm:col-span-4 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-sky-600/80">
                    Apartment / Suite
                  </dt>
                  <dd className="sm:col-span-8 text-gray-700 leading-relaxed">
                    {deliveryInfo.addressLine2}
                  </dd>
                </>
              )}

              <dt className="sm:col-span-4 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-emerald-600/80">
                City
              </dt>
              <dd className="sm:col-span-8">
                <span className="inline-flex items-center rounded-md bg-emerald-100/80 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  {deliveryInfo.city || "—"}
                </span>
              </dd>

              {deliveryInfo.postalCode && (
                <>
                  <dt className="sm:col-span-4 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-amber-600/80">
                    Postal Code
                  </dt>
                  <dd className="sm:col-span-8">
                    <span className="inline-flex items-center rounded-md bg-amber-100/80 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      {deliveryInfo.postalCode}
                    </span>
                  </dd>
                </>
              )}
            </dl>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 rounded-2xl border border-dashed border-indigo-300 bg-gradient-to-r from-indigo-50/70 via-purple-50/50 to-pink-50/60 p-4 sm:p-5">
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-semibold text-indigo-950">
                No delivery address saved yet
              </p>
              <p className="text-xs text-indigo-700/80">
                Add your default shipping details for faster checkout next time.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAddressModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-xl shadow-sm transition-all cursor-pointer shrink-0"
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
          <div className="rounded-2xl border border-dashed border-purple-200 bg-gradient-to-br from-purple-50/60 to-indigo-50/60 p-8 text-center">
            <p className="text-sm font-semibold text-gray-800">
              No orders placed yet
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Your completed and pending jewellery orders will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const computedItemsSubtotal =
                order.originalSubtotal !== undefined &&
                order.originalSubtotal !== null
                  ? Number(order.originalSubtotal)
                  : order.items.reduce(
                      (sum, it) =>
                        sum +
                        Number(it.unitPrice || 0) * Number(it.quantity || 0),
                      0
                    );

              const deliveryFee = Number(order.deliveryFee || 0);
              const fullTotalWithoutDiscount = computedItemsSubtotal + deliveryFee;
              const finalPaidTotal = Number(order.totalAmount || 0);
              const discountSaved =
                order.discountAmount !== undefined &&
                order.discountAmount !== null
                  ? Number(order.discountAmount)
                  : Math.max(0, fullTotalWithoutDiscount - finalPaidTotal);

              const hasDiscount =
                discountSaved > 0 || Boolean(order.discountCode);

              const orderStatusBadge =
                order.orderStatus === "DELIVERED"
                  ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                  : order.orderStatus === "PACKED"
                  ? "bg-sky-100 text-sky-800 border-sky-200"
                  : order.orderStatus === "NEW"
                  ? "bg-indigo-100 text-indigo-800 border-indigo-200"
                  : order.orderStatus === "CANCELLED"
                  ? "bg-rose-100 text-rose-800 border-rose-200"
                  : "bg-amber-100 text-amber-800 border-amber-200";

              const paymentStatusBadge =
                order.paymentStatus === "PAID"
                  ? "bg-emerald-500/15 text-emerald-700 border-emerald-300"
                  : order.paymentStatus === "FAILED"
                  ? "bg-rose-500/15 text-rose-700 border-rose-300"
                  : "bg-amber-500/15 text-amber-700 border-amber-300";

              const formatLkr = (val: number) =>
                `Rs ${Number(val || 0).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`;

              return (
                <div
                  key={order.orderId}
                  className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-indigo-50 via-purple-50/80 to-pink-50/70 px-4 sm:px-6 py-3.5 border-b border-indigo-100">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white shadow-xs">
                        Order #{order.orderId}
                      </span>
                      <span className="text-xs font-medium text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide ${orderStatusBadge}`}
                      >
                        {order.orderStatus}
                      </span>
                      <span
                        className={`rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide ${paymentStatusBadge}`}
                      >
                        Payment: {order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 sm:p-6 space-y-4">
                    {order.items.map((item) => (
                      <CartItemDetailedDisplay
                        key={item.id}
                        item={{
                          productId: item.productId ?? 0,
                          variantId: item.id,
                          title: item.title,
                          variantLabel: [
                            item.variantColor,
                            item.variantSize ? `Size: ${item.variantSize}` : "",
                          ]
                            .filter(Boolean)
                            .join(" · "),
                          size: item.variantSize ?? undefined,
                          quantity: item.quantity,
                          unitPrice: Number(item.unitPrice || 0),
                          originalUnitPrice:
                            Number(item.sellingPrice || 0) +
                            Number(item.packageExtraPrice || 0) +
                            Number(item.customMessageExtraPrice || 0),
                          sellingPrice: Number(item.sellingPrice || 0),
                          discountedBasePrice: Number(
                            item.discountedBasePrice || 0
                          ),
                          discountPercent: item.discountPercent,
                          packageExtraPrice: Number(item.packageExtraPrice || 0),
                          customMessageExtraPrice: Number(
                            item.customMessageExtraPrice || 0
                          ),
                          lineTotal:
                            Number(item.unitPrice || 0) *
                            Number(item.quantity || 0),
                          imageUrl: item.imageUrl ?? undefined,
                          available: true,
                          packageOption: item.packageName
                            ? {
                                packageOptionId: item.packageOptionId ?? 0,
                                packageCategoryTitle:
                                  item.packageCategoryTitle ?? "",
                                packageName: item.packageName,
                                packageImage: item.packageImage ?? "",
                                packagePrice: Number(
                                  item.packageExtraPrice || 0
                                ),
                              }
                            : undefined,
                          customizations:
                            item.frontMessage ||
                            item.backMessage ||
                            item.additionalNotes ||
                            item.uploadedImageUrl
                              ? {
                                  frontMessage: item.frontMessage ?? undefined,
                                  backMessage: item.backMessage ?? undefined,
                                  additionalNotes:
                                    item.additionalNotes ?? undefined,
                                  uploadedImageBase64:
                                    item.uploadedImageUrl ?? undefined,
                                }
                              : undefined,
                        }}
                      />
                    ))}
                  </div>

                  <div className="bg-gradient-to-br from-slate-50 via-indigo-50/40 to-emerald-50/40 px-4 sm:px-6 py-4 border-t border-indigo-100">
                    <div className="max-w-md ml-auto space-y-2 text-xs sm:text-sm">
                      <div className="flex items-center justify-between text-gray-600">
                        <span>Items Subtotal</span>
                        <span className="font-semibold text-gray-900">
                          {formatLkr(computedItemsSubtotal)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-gray-600">
                        <span>Delivery Fee</span>
                        {deliveryFee === 0 ? (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            FREE
                          </span>
                        ) : (
                          <span className="font-semibold text-gray-900">
                            {formatLkr(deliveryFee)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1.5 border-t border-dashed border-gray-200">
                        <span className="font-medium text-gray-700">
                          Full Total (Before Discount)
                        </span>
                        <span
                          className={
                            hasDiscount
                              ? "font-semibold text-gray-400 line-through"
                              : "font-semibold text-gray-900"
                          }
                        >
                          {formatLkr(fullTotalWithoutDiscount)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl bg-emerald-500/10 border border-emerald-200/80 px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-emerald-800">
                            Discount Added
                          </span>
                          {order.discountCode && (
                            <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase">
                              {order.discountCode}
                            </span>
                          )}
                        </div>
                        <span className="font-bold text-emerald-700">
                          {discountSaved > 0
                            ? `- ${formatLkr(discountSaved)}`
                            : "Rs 0.00"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-3.5 py-2.5 text-white shadow-xs">
                        <span className="text-xs sm:text-sm font-bold uppercase tracking-wide">
                          Total Paid (Discounted)
                        </span>
                        <span className="text-sm sm:text-base font-extrabold">
                          {formatLkr(finalPaidTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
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