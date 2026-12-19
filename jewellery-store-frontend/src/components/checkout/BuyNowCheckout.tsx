"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { checkoutService } from "@/services/checkoutService";
import {
  RevalidatedCartItemDto,
  ExtendedCheckoutDisplayItem,
  CheckoutOrderItemReqDto,
} from "@/types/checkout";
import { BuyNowItem, useBuyNowStore } from "@/store/useBuyNowStore";
import { BillingAddressSection } from "./BillingAddressSection";
import { OrderSummarySidebar } from "./OrderSummarySidebar";
import { CheckoutFormValues, checkoutSchema } from "@/schemas/checkoutSchema";
import { CHECKOUT_STORAGE_KEY } from "@/components/ProductViewContent";
import { productService } from "@/services/productService";

interface DiscountValidationResponse {
  percentage: number;
  expDate: string;
  valid: boolean;
}

interface BuyNowCheckoutProps {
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

export const BuyNowCheckout: React.FC<BuyNowCheckoutProps> = ({
  isAuthenticated = false,
  userEmail,
  onValidateDiscount,
}) => {
  const router = useRouter();
  const { buyNowItem, setBuyNowItem, clearBuyNowItem } = useBuyNowStore();

  const [revalidatedItem, setRevalidatedItem] = useState<RevalidatedCartItemDto | null>(null);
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

  // Hydrate buyNowItem from localStorage snapshot if store is empty on direct navigation
  useEffect(() => {
    if (buyNowItem) return;
    try {
      const raw = localStorage.getItem(CHECKOUT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.mode === "buy_now" && parsed?.item) {
        const snap = parsed.item;
        const qty = Math.max(1, Number(snap.quantity || 1));
        const unitPrice = Number(snap.price ?? snap.lineTotalPrice / qty ?? 0);
        const restored: BuyNowItem = {
          productId: Number(snap.productId || 0),
          productTitle: snap.productTitle || "Jewellery Item",
          forUnder: snap.gender,
          variantId: Number(snap.variantId || 0),
          colorVariantId: snap.colorVariantId,
          colorName: snap.colorName || "",
          colorCode: snap.colorCode || "#000000",
          size: snap.size || "",
          itemCode: snap.itemCode || "",
          quantity: qty,
          price: unitPrice,
          basePrice: Number(snap.basePrice ?? unitPrice),
          lineTotalPrice: Number(snap.lineTotalPrice ?? unitPrice * qty),
          image: snap.image || "/placeholder.png",
          maxStock: Number(snap.maxStock ?? qty),
          packageOption: snap.packageOption,
          customizations: snap.customizations,
          priceBreakdown: snap.priceBreakdown,
          savedAt: parsed.savedAt || new Date().toISOString(),
        };
        setBuyNowItem(restored);
      }
    } catch {
      // Ignore malformed storage snapshot
    }
  }, [buyNowItem, setBuyNowItem]);

  useEffect(() => {
    const runRevalidation = async () => {
      if (!buyNowItem?.variantId) {
        setIsRevalidating(false);
        return;
      }

      setIsRevalidating(true);
      try {
        const freshItems = await checkoutService.revalidateCart([buyNowItem.variantId]);
        const matched =
          freshItems.find((i) => i.variantId === buyNowItem.variantId) || freshItems[0] || null;
        setRevalidatedItem(matched);
      } catch (err) {
        console.error("Failed to revalidate buy-now item", err);
        toast.error("Could not verify latest item price and availability.");
      } finally {
        setIsRevalidating(false);
      }
    };

    runRevalidation();
  }, [buyNowItem]);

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
    if (!buyNowItem) return [];

    const fresh = revalidatedItem;
    const qty = Math.max(1, Number(buyNowItem.quantity || 1));

    const pkg = (buyNowItem.packageOption || {}) as Record<string, any>;
    const pkgExtra = Number(pkg.packagePrice ?? buyNowItem.priceBreakdown?.packageExtraPrice ?? 0);
    const msgExtra = Number(buyNowItem.priceBreakdown?.customMessageExtraPrice ?? 0);

    const salePrice =
      fresh?.salePrice !== undefined && fresh?.salePrice !== null
        ? Number(fresh.salePrice)
        : buyNowItem.priceBreakdown?.salePrice !== undefined &&
            buyNowItem.priceBreakdown?.salePrice !== null
          ? Number(buyNowItem.priceBreakdown.salePrice)
          : undefined;

    const discountPercent =
      fresh?.discount !== undefined && fresh?.discount !== null
        ? Number(fresh.discount)
        : buyNowItem.priceBreakdown?.discountPercent !== undefined &&
            buyNowItem.priceBreakdown?.discountPercent !== null
          ? Number(buyNowItem.priceBreakdown.discountPercent)
          : undefined;

    const sellingPrice = Number(
      fresh?.sellingPrice ??
        buyNowItem.priceBreakdown?.sellingPrice ??
        buyNowItem.basePrice ??
        buyNowItem.price ??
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
              buyNowItem.basePrice ?? buyNowItem.price
            );

    const baseOriginalPrice =
      sellingPrice > discountedBasePrice
        ? sellingPrice
        : Number(buyNowItem.priceBreakdown?.sellingPrice ?? sellingPrice);

    const unitPrice = discountedBasePrice + pkgExtra + msgExtra;
    const originalUnitPrice = baseOriginalPrice + pkgExtra + msgExtra;

    const availableQty = fresh
      ? Number(fresh.availableQuantity ?? 0)
      : Number(buyNowItem.maxStock ?? qty);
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

    const colorName = fresh?.colorName ?? buyNowItem.colorName ?? "";
    const sizeValue = fresh?.size ?? buyNowItem.size ?? "";
    const labelParts = [colorName, sizeValue ? `Size: ${sizeValue}` : ""].filter(Boolean);
    const resolvedItemCode = (fresh?.itemCode ?? buyNowItem.itemCode ?? "").trim();

    return [
      {
        productId: fresh?.productId ?? buyNowItem.productId ?? 0,
        variantId: buyNowItem.variantId,
        itemCode: resolvedItemCode || undefined,
        title: fresh?.productTitle ?? buyNowItem.productTitle ?? "Jewellery Item",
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
        imageUrl: fresh?.imageUrl ?? buyNowItem.image,
        available: isAvailable,
        stockMessage,
        packageOption: buyNowItem.packageOption,
        customizations: buyNowItem.customizations,
        priceBreakdown: buyNowItem.priceBreakdown,
        revalidated: fresh ?? undefined,
      },
    ];
  }, [buyNowItem, revalidatedItem]);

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
    const activeItem = displayItems[0];
    if (!activeItem) {
      toast.error("No Buy Now item selected");
      return;
    }

    if (!activeItem.available) {
      toast.error(
        `Cannot proceed: ${activeItem.title} is out of stock or exceeds available quantity.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const rawColor =
        activeItem.revalidated?.colorName ??
        activeItem.variantLabel.split(" · ")[0] ??
        "Standard";

      const itemCode = (activeItem.revalidated?.itemCode ?? activeItem.itemCode ?? "").trim();

      const pkg = (activeItem.packageOption || {}) as Record<string, any>;
      const pkgName = pkg.packageName ?? pkg.optionName ?? pkg.title ?? pkg.name;
      const pkgImage = pkg.packageImage ?? pkg.imageUrl ?? pkg.image;

      const pendingImages = Array.isArray(activeItem.customizations?.uploadedImages)
        ? activeItem.customizations.uploadedImages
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
            img.name || `custom-order-${activeItem.variantId}-${i}.png`
          );

          if (file.size > MAX_CUSTOM_IMAGE_BYTES) {
            throw new Error(
              `Custom image "${file.name}" for "${activeItem.title}" exceeds the 3MB size limit.`
            );
          }

          const s3Url = await productService.uploadCustomizationImageToS3(file);
          uploadedImageUrls.push(s3Url);
        }
      } else if (activeItem.customizations?.uploadedImageBase64) {
        const rawBase64 = activeItem.customizations.uploadedImageBase64;
        if (rawBase64.startsWith("http://") || rawBase64.startsWith("https://")) {
          uploadedImageUrls.push(rawBase64);
        } else {
          const file = dataUrlToFile(
            rawBase64,
            activeItem.customizations.uploadedImageName ||
              `custom-order-${activeItem.variantId}.png`
          );

          if (file.size > MAX_CUSTOM_IMAGE_BYTES) {
            throw new Error(`Custom image for "${activeItem.title}" exceeds the 3MB size limit.`);
          }

          const s3Url = await productService.uploadCustomizationImageToS3(file);
          uploadedImageUrls.push(s3Url);
        }
      }

      const mappedItems: CheckoutOrderItemReqDto[] = [
        {
          productId: activeItem.productId,
          variantId: activeItem.variantId,
          itemCode,
          variantColor: rawColor,
          variantSize: activeItem.size,
          quantity: activeItem.quantity,
          unitPrice: activeItem.unitPrice,
          basePrice: activeItem.discountedBasePrice,
          sellingPrice: activeItem.sellingPrice,
          salePrice: activeItem.salePrice,
          discountPercent: activeItem.discountPercent,
          packageOptionId: activeItem.packageOption?.packageOptionId ?? null,
          packageCategoryTitle: activeItem.packageOption?.packageCategoryTitle,
          packageName: pkgName,
          packageImage: pkgImage,
          packageExtraPrice: activeItem.packageExtraPrice,
          frontMessage: activeItem.customizations?.frontMessage,
          backMessage: activeItem.customizations?.backMessage,
          additionalNotes: activeItem.customizations?.additionalNotes,
          customMessageExtraPrice: activeItem.customMessageExtraPrice,
          uploadedImageUrl: uploadedImageUrls[0],
          uploadedImageUrls,
        },
      ];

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
      clearBuyNowItem?.();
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
                href="/sign-in?redirect=/buy"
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

            <label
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
            </label>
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
          {isSubmitting ? "Processing..." : isRevalidating ? "Checking item..." : "Pay now"}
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