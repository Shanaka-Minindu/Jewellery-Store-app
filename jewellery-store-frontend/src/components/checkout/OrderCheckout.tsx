"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { checkoutService } from "@/services/checkoutService";
import { productService } from "@/services/productService";
import {
  RevalidatedCartItemDto,
  ExtendedCheckoutDisplayItem,
  CheckoutOrderItemReqDto,
} from "@/types/checkout";
import { useCartStore } from "@/store/useCartStore";
import { BillingAddressSection } from "./BillingAddressSection";
import { OrderSummarySidebar } from "./OrderSummarySidebar";
import { CheckoutFormValues, checkoutSchema } from "@/schemas/checkoutSchema";
import { CHECKOUT_STORAGE_KEY } from "@/components/ProductViewContent";

interface DiscountValidationResponse {
  percentage: number;
  expDate: string;
  valid: boolean;
}

interface OrderCheckoutProps {
  isAuthenticated?: boolean;
  userEmail?: string;
  onValidateDiscount?: (code: string) => Promise<DiscountValidationResponse>;
}

const FREE_SHIPPING_THRESHOLD = 2899;
const STANDARD_SHIPPING_FEE = 299;
const MAX_CUSTOM_IMAGE_BYTES = 3 * 1024 * 1024; // 3MB

function computeDiscountedBasePrice(
  sellingPrice: number,
  salePrice?: number,
  discountPercent?: number,
  fallbackPrice?: number
): number {
  if (salePrice !== undefined && salePrice !== null && Number(salePrice) > 0) {
    return Number(salePrice);
  }
  if (discountPercent !== undefined && discountPercent !== null && Number(discountPercent) > 0) {
    return Number((Number(sellingPrice) * (1 - Number(discountPercent) / 100)).toFixed(2));
  }
  if (fallbackPrice !== undefined && fallbackPrice > 0) {
    return Number(fallbackPrice);
  }
  return Number(sellingPrice || 0);
}

function dataUrlToFile(dataUrl: string, filename: string): File {
  const arr = dataUrl.split(",");
  const mimeMatch = arr[0]?.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/png";
  const bstr = atob(arr[1] || "");
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

export const OrderCheckout: React.FC<OrderCheckoutProps> = ({
  isAuthenticated = false,
  userEmail,
  onValidateDiscount,
}) => {
  const router = useRouter();
  const { items: rawCartItems, clearCart } = useCartStore();

  const [revalidatedMap, setRevalidatedMap] = useState<Record<number, RevalidatedCartItemDto>>({});
  const [isRevalidating, setIsRevalidating] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [discountCodeInput, setDiscountCodeInput] = useState("");
  const [appliedDiscountCode, setAppliedDiscountCode] = useState<string | undefined>(undefined);
  const [discountPercentage, setDiscountPercentage] = useState(0);
  const [isApplyingDiscount, setIsApplyingDiscount] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema) as any,
    defaultValues: {
      email: "",
      countryRegion: "Sri Lanka",
      firstName: "",
      lastName: "",
      address: "",
      addressLine2: "",
      city: "",
      postalCode: "",
      phone: "",
      saveForNextTime: false,
      paymentType: "ONLINE_GATEWAY",
      useDifferentBillingAddress: false,
      billingAddress: {
        firstName: "",
        lastName: "",
        address: "",
        addressLine2: "",
        city: "",
        postalCode: "",
        phone: "",
      },
    },
  });

  const saveForNextTime = watch("saveForNextTime");
  const paymentType = watch("paymentType");
  const useDifferentBilling = watch("useDifferentBillingAddress");

  useEffect(() => {
    const runRevalidation = async () => {
      const cartList = Array.isArray(rawCartItems) ? rawCartItems : [];
      const variantIds = cartList
        .map((item: { variantId?: number; id?: number }) => item.variantId ?? item.id)
        .filter((id): id is number => typeof id === "number");

      if (variantIds.length === 0) {
        setIsRevalidating(false);
        return;
      }

      setIsRevalidating(true);
      try {
        const freshItems = await checkoutService.revalidateCart(variantIds);
        const map: Record<number, RevalidatedCartItemDto> = {};
        for (const item of freshItems) {
          map[item.variantId] = item;
        }
        setRevalidatedMap(map);
      } catch (err) {
        console.error("Failed to revalidate cart items", err);
        toast.error("Could not verify latest item prices and availability.");
      } finally {
        setIsRevalidating(false);
      }
    };

    runRevalidation();
  }, [rawCartItems]);

  useEffect(() => {
    if (!isAuthenticated) return;

    if (userEmail) {
      setValue("email", userEmail, { shouldValidate: true });
    }

    let active = true;
    checkoutService
      .getSavedDeliveryInfo()
      .then((info) => {
        if (!active || !info) return;
        if (info.firstName) setValue("firstName", info.firstName);
        if (info.lastName) setValue("lastName", info.lastName);
        if (info.address) setValue("address", info.address);
        if (info.addressLine2) setValue("addressLine2", info.addressLine2);
        if (info.city) setValue("city", info.city);
        if (info.postalCode) setValue("postalCode", info.postalCode);
        if (info.phone) setValue("phone", info.phone);
      })
      .catch(() => {
        // Ignore if user has no saved delivery info yet
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, userEmail, setValue]);

  const displayItems: ExtendedCheckoutDisplayItem[] = useMemo(() => {
    const cartList = Array.isArray(rawCartItems) ? rawCartItems : [];
    return cartList.map((raw: any) => {
      const variantId = raw.variantId ?? raw.id;
      const fresh = revalidatedMap[variantId];
      const qty = Number(raw.quantity ?? 1);

      const pkg = (raw.packageOption || {}) as Record<string, any>;
      const pkgExtra = Number(pkg.packagePrice ?? raw.priceBreakdown?.packageExtraPrice ?? 0);
      const msgExtra = Number(raw.priceBreakdown?.customMessageExtraPrice ?? 0);

      const salePrice =
        fresh?.salePrice !== undefined && fresh?.salePrice !== null
          ? Number(fresh.salePrice)
          : raw.priceBreakdown?.salePrice !== undefined && raw.priceBreakdown?.salePrice !== null
            ? Number(raw.priceBreakdown.salePrice)
            : undefined;

      const discountPercent =
        fresh?.discount !== undefined && fresh?.discount !== null
          ? Number(fresh.discount)
          : raw.priceBreakdown?.discountPercent !== undefined &&
              raw.priceBreakdown?.discountPercent !== null
            ? Number(raw.priceBreakdown.discountPercent)
            : undefined;

      const sellingPrice = Number(
        fresh?.sellingPrice ??
          raw.priceBreakdown?.sellingPrice ??
          raw.basePrice ??
          raw.price ??
          0
      );

      const discountedBasePrice =
        (salePrice && salePrice > 0) || (discountPercent && discountPercent > 0)
          ? computeDiscountedBasePrice(sellingPrice, salePrice, discountPercent)
          : fresh && Number(fresh.effectivePrice) > 0
            ? Number(fresh.effectivePrice)
            : computeDiscountedBasePrice(
                sellingPrice,
                salePrice,
                discountPercent,
                raw.basePrice ?? raw.price
              );

      const baseOriginalPrice =
        sellingPrice > discountedBasePrice
          ? sellingPrice
          : Number(raw.priceBreakdown?.sellingPrice ?? sellingPrice);

      const unitPrice = discountedBasePrice + pkgExtra + msgExtra;
      const originalUnitPrice = baseOriginalPrice + pkgExtra + msgExtra;

      const availableQty = fresh
        ? Number(fresh.availableQuantity ?? 0)
        : Number(raw.maxStock ?? qty);
      const isAvailable = fresh
        ? Boolean(fresh.available) && availableQty > 0 && qty <= availableQty
        : availableQty > 0 && qty <= availableQty;

      let stockMessage: string | undefined;
      if (!isAvailable) {
        if (availableQty <= 0 || (fresh && !fresh.available)) {
          stockMessage = "Out of stock — no units available.";
        } else if (qty > availableQty) {
          stockMessage = `Only ${availableQty} left in stock (requested ${qty}).`;
        }
      }

      const colorName = fresh?.colorName ?? raw.variantColor ?? raw.colorName ?? "";
      const sizeValue = fresh?.size ?? raw.size ?? raw.variantSize ?? "";
      const labelParts = [colorName, sizeValue ? `Size: ${sizeValue}` : ""].filter(Boolean);
      const resolvedItemCode = (fresh?.itemCode ?? raw.itemCode ?? "").trim();

      return {
        productId: fresh?.productId ?? raw.productId ?? 0,
        variantId,
        itemCode: resolvedItemCode || undefined,
        title: fresh?.productTitle ?? raw.title ?? raw.productTitle ?? "Jewellery Item",
        variantLabel: labelParts.join(" · "),
        size: sizeValue || undefined,
        quantity: qty,
        unitPrice,
        originalUnitPrice,
        sellingPrice,
        discountedBasePrice,
        salePrice,
        discountPercent,
        packageExtraPrice: pkgExtra,
        customMessageExtraPrice: msgExtra,
        lineTotal: unitPrice * qty,
        imageUrl: fresh?.imageUrl ?? raw.imageUrl ?? raw.image,
        available: isAvailable,
        stockMessage,
        packageOption: raw.packageOption,
        customizations: raw.customizations,
        priceBreakdown: raw.priceBreakdown,
        revalidated: fresh,
      };
    });
  }, [rawCartItems, revalidatedMap]);

  const totalItemCount = useMemo(
    () => displayItems.reduce((acc, item) => acc + item.quantity, 0),
    [displayItems]
  );

  const subtotal = useMemo(
    () => displayItems.reduce((acc, item) => acc + item.lineTotal, 0),
    [displayItems]
  );

  const deliveryFee =
    totalItemCount === 0 ? 0 : subtotal > FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;

  const discountAmount = useMemo(() => {
    if (discountPercentage <= 0 || subtotal <= 0) return 0;
    return Number(((subtotal * discountPercentage) / 100).toFixed(2));
  }, [subtotal, discountPercentage]);

  const finalTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const handleApplyDiscount = async () => {
    if (!onValidateDiscount) {
      throw new Error("Invalid or expired discount code");
    }
    setIsApplyingDiscount(true);
    try {
      const res = await onValidateDiscount(discountCodeInput.trim());
      if (!res?.valid || Number(res.percentage) <= 0) {
        setDiscountPercentage(0);
        setAppliedDiscountCode(undefined);
        throw new Error("Invalid or expired discount code");
      }
      setDiscountPercentage(Number(res.percentage));
      setAppliedDiscountCode(discountCodeInput.trim());
      toast.success(`Discount of ${res.percentage}% applied`);
    } catch {
      setDiscountPercentage(0);
      setAppliedDiscountCode(undefined);
      throw new Error("Invalid or expired discount code");
    } finally {
      setIsApplyingDiscount(false);
    }
  };

  const handleSaveCheckboxChange = (checked: boolean) => {
    if (checked && !isAuthenticated) {
      toast.error("Please sign in first to save delivery info for next time.");
      return;
    }
    setValue("saveForNextTime", checked);
  };

  const onSubmit = async (values: CheckoutFormValues) => {
    if (displayItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    const outOfStockItems = displayItems.filter((i) => !i.available);
    if (outOfStockItems.length > 0) {
      toast.error(
        `Cannot proceed: ${outOfStockItems.map((i) => i.title).join(", ")} is out of stock or exceeds available quantity.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const mappedItems: CheckoutOrderItemReqDto[] = await Promise.all(
        displayItems.map(async (item, idx) => {
          const rawColor =
            item.revalidated?.colorName ??
            item.variantLabel.split(" · ")[0] ??
            "Standard";

          const itemCode = (item.revalidated?.itemCode ?? item.itemCode ?? "").trim();

          const pkg = (item.packageOption || {}) as Record<string, any>;
          const pkgName = pkg.packageName ?? pkg.optionName ?? pkg.title ?? pkg.name;
          const pkgImage = pkg.packageImage ?? pkg.imageUrl ?? pkg.image;

          const pendingImages = Array.isArray(item.customizations?.uploadedImages)
            ? item.customizations.uploadedImages
            : [];

          const uploadedImageUrls: string[] = [];

          if (pendingImages.length > 0) {
            for (let i = 0; i < pendingImages.length; i++) {
              const img = pendingImages[i];
              if (!img?.dataUrl) continue;

              if (img.dataUrl.startsWith("http://") || img.dataUrl.startsWith("https://")) {
                uploadedImageUrls.push(img.dataUrl);
                continue;
              }

              const file = dataUrlToFile(
                img.dataUrl,
                img.name || `custom-order-${item.variantId}-${idx}-${i}.png`
              );

              if (file.size > MAX_CUSTOM_IMAGE_BYTES) {
                throw new Error(
                  `Custom image "${file.name}" for "${item.title}" exceeds the 3MB size limit.`
                );
              }

              const s3Url = await productService.uploadCustomizationImageToS3(file);
              uploadedImageUrls.push(s3Url);
            }
          } else if (item.customizations?.uploadedImageBase64) {
            const rawBase64 = item.customizations.uploadedImageBase64;
            if (rawBase64.startsWith("http://") || rawBase64.startsWith("https://")) {
              uploadedImageUrls.push(rawBase64);
            } else {
              const file = dataUrlToFile(
                rawBase64,
                item.customizations.uploadedImageName || `custom-order-${item.variantId}-${idx}.png`
              );

              if (file.size > MAX_CUSTOM_IMAGE_BYTES) {
                throw new Error(`Custom image for "${item.title}" exceeds the 3MB size limit.`);
              }

              const s3Url = await productService.uploadCustomizationImageToS3(file);
              uploadedImageUrls.push(s3Url);
            }
          }

          return {
            productId: item.productId,
            variantId: item.variantId,
            itemCode,
            variantColor: rawColor,
            variantSize: item.size,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            basePrice: item.discountedBasePrice,
            sellingPrice: item.sellingPrice,
            salePrice: item.salePrice,
            discountPercent: item.discountPercent,
            packageOptionId: item.packageOption?.packageOptionId ?? null,
            packageCategoryTitle: item.packageOption?.packageCategoryTitle,
            packageName: pkgName,
            packageImage: pkgImage,
            packageExtraPrice: item.packageExtraPrice,
            frontMessage: item.customizations?.frontMessage,
            backMessage: item.customizations?.backMessage,
            additionalNotes: item.customizations?.additionalNotes,
            customMessageExtraPrice: item.customMessageExtraPrice,
            uploadedImageUrl: uploadedImageUrls[0],
            uploadedImageUrls,
          };
        })
      );

      const orderRes = await checkoutService.placeOrder({
        email: values.email || undefined,
        firstName: values.firstName,
        lastName: values.lastName,
        address: values.address,
        addressLine2: values.addressLine2 || undefined,
        city: values.city,
        postalCode: values.postalCode || undefined,
        phone: values.phone,
        saveForNextTime: Boolean(values.saveForNextTime && isAuthenticated),
        paymentType: values.paymentType,
        orderStatus: "PENDING",
        paymentStatus: "PENDING",
        discountCode: appliedDiscountCode,
        useDifferentBillingAddress: values.useDifferentBillingAddress,
        billingAddress:
          values.useDifferentBillingAddress && values.billingAddress
            ? {
                firstName: values.billingAddress.firstName?.trim() ?? "",
                lastName: values.billingAddress.lastName?.trim() ?? "",
                address: values.billingAddress.address?.trim() ?? "",
                addressLine2: values.billingAddress.addressLine2?.trim() || undefined,
                city: values.billingAddress.city?.trim() ?? "",
                postalCode: values.billingAddress.postalCode?.trim() || undefined,
                phone: values.billingAddress.phone?.trim() ?? "",
              }
            : undefined,
        items: mappedItems,
      });

      toast.success(`Order #${orderRes.orderId} created (${orderRes.orderStatus})`);
      clearCart?.();
      try {
        localStorage.removeItem(CHECKOUT_STORAGE_KEY);
      } catch {
        // ignore storage cleanup errors
      }
      router.push(`/checkout/payment?orderId=${orderRes.orderId}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to create order";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 bg-white">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="lg:col-span-7 px-4 sm:px-10 py-8 space-y-7"
      >
        {!isAuthenticated ? (
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-gray-900">Contact</h2>
              <Link
                href="/sign-in?redirect=/store/check-out"
                className="text-sm underline text-gray-800 hover:text-black"
              >
                Sign in
              </Link>
            </div>
            <input
              {...register("email")}
              type="email"
              placeholder="Email (optional for guest checkout)"
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-black"
            />
            {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
          </section>
        ) : (
          userEmail && (
            <div className="rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 text-sm text-gray-700">
              Signed in as <span className="font-medium text-gray-900">{userEmail}</span>
            </div>
          )
        )}

        <section className="space-y-3">
          <h2 className="text-base font-semibold text-gray-900">Delivery</h2>

          <div>
            <label className="block text-[11px] text-gray-500 mb-1">Country/Region</label>
            <select
              {...register("countryRegion")}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-lg outline-none focus:border-black"
            >
              <option value="Sri Lanka">Sri Lanka</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <input
                {...register("firstName")}
                placeholder="First name"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-black"
              />
              {errors.firstName && (
                <p className="text-xs text-red-600 mt-1">{errors.firstName.message}</p>
              )}
            </div>

            <div>
              <input
                {...register("lastName")}
                placeholder="Last name"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-black"
              />
              {errors.lastName && (
                <p className="text-xs text-red-600 mt-1">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div>
            <input
              {...register("address")}
              placeholder="Address"
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-black"
            />
            {errors.address && (
              <p className="text-xs text-red-600 mt-1">{errors.address.message}</p>
            )}
          </div>

          <div>
            <input
              {...register("addressLine2")}
              placeholder="Apartment, suite, etc. (optional)"
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-black"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <input
                {...register("city")}
                placeholder="City"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-black"
              />
              {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city.message}</p>}
            </div>

            <div>
              <input
                {...register("postalCode")}
                placeholder="Postal code (optional)"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-black"
              />
            </div>
          </div>

          <div>
            <input
              {...register("phone")}
              placeholder="Phone"
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-black"
            />
            {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
          </div>

          <label className="flex items-center gap-2.5 pt-1 text-sm text-gray-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={saveForNextTime}
              onChange={(e) => handleSaveCheckboxChange(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 accent-black cursor-pointer"
            />
            <span>Save this information for next time</span>
            {!isAuthenticated && (
              <span className="text-xs text-gray-400">(Sign in required)</span>
            )}
          </label>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-gray-900">Shipping method</h2>
          <div className="flex items-center justify-between p-4 border border-gray-900 bg-gray-50/60 rounded-xl text-sm">
            <div>
              <p className="font-medium text-gray-900">Standard Shipping</p>
              <p className="text-xs text-gray-500">
                {subtotal > FREE_SHIPPING_THRESHOLD
                  ? "Free shipping applied (orders above Rs 2,899)"
                  : "Rs 299.00 · Free shipping on orders above Rs 2,899"}
              </p>
            </div>
            <span className="font-semibold text-gray-900">
              {deliveryFee === 0 ? "FREE" : "Rs 299.00"}
            </span>
          </div>
        </section>

        <section className="space-y-2.5">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Payment</h2>
            <p className="text-xs text-gray-500">All transactions are secure and encrypted.</p>
          </div>

          <div className="border border-gray-300 rounded-xl overflow-hidden divide-y divide-gray-200">
            <label
              className={`flex flex-col p-4 cursor-pointer text-sm ${
                paymentType === "ONLINE_GATEWAY" ? "bg-gray-50/70" : "bg-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  value="ONLINE_GATEWAY"
                  {...register("paymentType")}
                  className="w-4 h-4 accent-black cursor-pointer"
                />
                <span className="font-medium text-gray-900">Online Payment Gateway</span>
              </div>
              {paymentType === "ONLINE_GATEWAY" && (
                <p className="text-xs text-gray-500 mt-2 pl-7">
                  Order will be created as PENDING and redirected to the payment gateway.
                </p>
              )}
            </label>

            {/* <label
              className={`flex items-center gap-3 p-4 cursor-pointer text-sm ${
                paymentType === "CASH_ON_DELIVERY" ? "bg-gray-50/70" : "bg-white"
              }`}
            >
              <input
                type="radio"
                value="CASH_ON_DELIVERY"
                {...register("paymentType")}
                className="w-4 h-4 accent-black cursor-pointer"
              />
              <span className="font-medium text-gray-900">Cash on Delivery (COD)</span>
            </label> */}
          </div>
        </section>

        <BillingAddressSection
          useDifferentBilling={useDifferentBilling}
          onToggleBilling={(val) => setValue("useDifferentBillingAddress", val)}
          register={register}
          errors={errors}
        />

        <button
          type="submit"
          disabled={isSubmitting || isRevalidating || displayItems.length === 0}
          className="w-full py-3.5 px-6 rounded-xl bg-gray-900 hover:bg-black text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? "Processing..." : isRevalidating ? "Checking cart..." : "Pay now"}
        </button>

        <div className="pt-2">
          <Link href="/terms" className="text-xs underline text-gray-600 hover:text-black">
            Terms and policies
          </Link>
        </div>
      </form>

      <div className="lg:col-span-5">
        <OrderSummarySidebar
          items={displayItems}
          totalItemCount={totalItemCount}
          subtotal={subtotal}
          deliveryFee={deliveryFee}
          discountCodeInput={discountCodeInput}
          onDiscountCodeChange={setDiscountCodeInput}
          onApplyDiscount={handleApplyDiscount}
          isApplyingDiscount={isApplyingDiscount}
          discountPercentage={discountPercentage}
          discountAmount={discountAmount}
          finalTotal={finalTotal}
        />
      </div>
    </div>
  );
};