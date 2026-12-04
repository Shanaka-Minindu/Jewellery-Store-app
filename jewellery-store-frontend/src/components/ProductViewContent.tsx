"use client";

import React, { useEffect, useMemo, useState } from "react";
import { productService } from "@/services/productService";
import {
  DetailedProductView,
  ProductColorVariant,
  ProductCustomizations,
  ProductPriceBreakdown,
  ProductSizeVariant,
} from "@/types/product";
import { useCartStore } from "@/store/useCartStore";
import { useRouter, useSearchParams } from "next/navigation";

import Image from "next/image";
import {
  Star,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  Zap,
  X,
  Maximize2,
  Plus,
  Minus,
  Truck,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { AdminProductDeleteAndEdit } from "@/components/ui/admin/adminProductDeleteAndEdit";
import {
  buildPackageOptionsList,
  FlattenedPackageOption,
  PackageOptionSelector,
} from "@/components/product/PackageOptionSelector";
import { useAuthStore } from "@/store/useAuthStore";

interface ProductViewContentProps {
  params: Promise<{ productId: string }>;
}

export const CHECKOUT_STORAGE_KEY = "meynora_checkout_data";

const formatRs = (amount: number) =>
  `Rs ${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const getSizeFinalPrice = (sv: ProductSizeVariant): number => {
  if (sv.salePrice !== null && sv.salePrice !== undefined && Number(sv.salePrice) > 0) {
    return Number(sv.salePrice);
  }
  if (sv.discount !== null && sv.discount !== undefined && Number(sv.discount) > 0) {
    return Number(sv.sellingPrice) * (1 - Number(sv.discount) / 100);
  }
  return Number(sv.sellingPrice);
};

const pickCheapestSize = (sizes: ProductSizeVariant[]): ProductSizeVariant | null => {
  if (!sizes || sizes.length === 0) return null;
  return sizes.reduce((prev, curr) =>
    getSizeFinalPrice(curr) < getSizeFinalPrice(prev) ? curr : prev
  );
};

const ALLOWED_ROLES = new Set(['ADMIN', 'SUPER_ADMIN']);

export default function ProductViewContent({ params }: ProductViewContentProps) {
  const [productId, setProductId] = useState<string | null>(null);
  const [product, setProduct] = useState<DetailedProductView | null>(null);
  const [selectedColorVariant, setSelectedColorVariant] = useState<ProductColorVariant | null>(
    null
  );
  const [selectedSizeVariant, setSelectedSizeVariant] = useState<ProductSizeVariant | null>(null);
  const [selectedPackageKey, setSelectedPackageKey] = useState<string>("default");
  const [selectedImageIdx, setSelectedImageIdx] = useState<number>(0);
  const [showAllImages, setShowAllImages] = useState<boolean>(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);
  const [isDescOpen, setIsDescOpen] = useState<boolean>(true);
  const [quantity, setQuantity] = useState<number>(1);

  // Customization inputs state
  const [frontMessage, setFrontMessage] = useState<string>("");
  const [backMessage, setBackMessage] = useState<string>("");
  const [additionalNotes, setAdditionalNotes] = useState<string>("");
  const [uploadedImageBase64, setUploadedImageBase64] = useState<string>("");
  const [uploadedImageName, setUploadedImageName] = useState<string>("");

  const { addToCart } = useCartStore();
  const router = useRouter();
  const searchParams = useSearchParams();

    const { token, role, hasHydrated } = useAuthStore();
  
    const isAuthorized = Boolean(token && role && ALLOWED_ROLES.has(role));

  useEffect(() => {
    params.then((p) => setProductId(p.productId));
  }, [params]);

  useEffect(() => {
    if (!productId) return;
    const fetchProduct = async () => {
      try {
        const data = await productService.getDetailedProductById(productId);
        setProduct(data);

        const queryColorId = Number(searchParams.get("colorVariantId"));
        const querySizeId = Number(searchParams.get("sizeVariantId"));
        const queryPackageOptionId = Number(searchParams.get("packageOptionId"));

        if (data.variants && data.variants.length > 0) {
          const matchedColor =
            (queryColorId && data.variants.find((cv) => cv.id === queryColorId)) ||
            (querySizeId &&
              data.variants.find((cv) => cv.sizeVariants?.some((sv) => sv.id === querySizeId)));

          let bestColor = matchedColor || data.variants[0];
          let bestSize =
            (querySizeId && bestColor.sizeVariants?.find((sv) => sv.id === querySizeId)) ||
            pickCheapestSize(bestColor.sizeVariants || []);

          if (!matchedColor && !querySizeId) {
            for (const cv of data.variants) {
              const candidateSize = pickCheapestSize(cv.sizeVariants || []);
              if (
                candidateSize &&
                (!bestSize || getSizeFinalPrice(candidateSize) < getSizeFinalPrice(bestSize))
              ) {
                bestColor = cv;
                bestSize = candidateSize;
              }
            }
          }

          setSelectedColorVariant(bestColor);
          setSelectedSizeVariant(bestSize);
          setSelectedImageIdx(0);
          setQuantity(1);
        }

        const builtOptions = buildPackageOptionsList(data.packageCategories);
        const matchedPkg =
          queryPackageOptionId &&
          builtOptions.find((opt) => !opt.isDefault && opt.packageOptionId === queryPackageOptionId);

        setSelectedPackageKey(matchedPkg ? matchedPkg.key : "default");
      } catch (err) {
        console.error("Failed to load product details", err);
        toast.error("Failed to load product details.");
      }
    };
    fetchProduct();
  }, [productId, searchParams]);

  const packageOptions = useMemo(
    () => buildPackageOptionsList(product?.packageCategories),
    [product?.packageCategories]
  );

  const activePackage: FlattenedPackageOption = useMemo(
    () => packageOptions.find((o) => o.key === selectedPackageKey) || packageOptions[0],
    [packageOptions, selectedPackageKey]
  );

  if (!product || !selectedColorVariant) {
    return (
      <div className="py-20 text-center text-gray-500 font-medium">
        Loading product details...
      </div>
    );
  }

  const totalReviews = product.reviews?.length || 0;
  const averageRating =
    totalReviews > 0
      ? product.reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews
      : 0;

  const activeSize = selectedSizeVariant;
  const maxStock = activeSize ? activeSize.quantity ?? 0 : 0;

  const sellingPrice = activeSize ? Number(activeSize.sellingPrice || 0) : 0;
  const salePriceValue =
    activeSize?.salePrice !== null && activeSize?.salePrice !== undefined
      ? Number(activeSize.salePrice)
      : 0;
  const discountValue =
    activeSize?.discount !== null && activeSize?.discount !== undefined
      ? Number(activeSize.discount)
      : 0;

  const hasSale = salePriceValue > 0;
  const hasDiscount = discountValue > 0;

  const basePrice = activeSize ? getSizeFinalPrice(activeSize) : 0;
  const packageExtraPrice = Number(activePackage?.packagePrice || 0);

  const allowFront = Boolean(product.allowFrontMessage);
  const allowBack = Boolean(product.allowBackMessage);
  const allowNotes = Boolean(product.allowAdditionalNotes);
  const allowImgUpload = Boolean(product.allowImageUpload);

  const hasEnteredMessage =
    (allowFront && frontMessage.trim().length > 0) ||
    (allowBack && backMessage.trim().length > 0);

  const customMessageExtraPrice =
    hasEnteredMessage && product.customMessagePrice ? Number(product.customMessagePrice) : 0;

  const unitFinalPrice = basePrice + packageExtraPrice + customMessageExtraPrice;
  const lineTotalPrice = unitFinalPrice * quantity;

  const priceBreakdown: ProductPriceBreakdown = {
    sellingPrice,
    basePrice,
    discountPercent: discountValue,
    salePrice: salePriceValue,
    packageExtraPrice,
    customMessageExtraPrice,
    unitFinalPrice,
  };

  const customizations: ProductCustomizations = {
    frontMessage: allowFront ? frontMessage.trim() : undefined,
    backMessage: allowBack ? backMessage.trim() : undefined,
    additionalNotes: allowNotes ? additionalNotes.trim() : undefined,
    uploadedImageBase64: allowImgUpload ? uploadedImageBase64 || undefined : undefined,
    uploadedImageName: allowImgUpload ? uploadedImageName || undefined : undefined,
  };

  const images = selectedColorVariant.images || [];
  const visibleImages = showAllImages ? images : images.slice(0, 5);
  const availableSizes = selectedColorVariant.sizeVariants || [];

  const handleSelectColor = (colorVariant: ProductColorVariant) => {
    setSelectedColorVariant(colorVariant);
    const defaultSize =
      colorVariant.sizeVariants?.find((s) => s.isPrimary) ||
      pickCheapestSize(colorVariant.sizeVariants || []) ||
      null;
    setSelectedSizeVariant(defaultSize);
    setSelectedImageIdx(0);
    setShowAllImages(false);
    setQuantity(1);
  };

  const handleSelectSize = (sizeVariant: ProductSizeVariant) => {
    setSelectedSizeVariant(sizeVariant);
    setQuantity(1);
  };

  const handleCustomImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      toast.error("Please select an image smaller than 3MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setUploadedImageBase64(reader.result);
        setUploadedImageName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const persistCheckoutSnapshot = (mode: "cart" | "buy_now") => {
    if (!activeSize) return;
    const { key: _key, ...cleanPackageInfo } = activePackage;

    const checkoutRecord = {
      mode,
      savedAt: new Date().toISOString(),
      item: {
        productId: product.id,
        productTitle: product.title,
        gender: product.productFor,
        variantId: activeSize.id,
        colorVariantId: selectedColorVariant.id,
        colorName: selectedColorVariant.color.colorName,
        colorCode: selectedColorVariant.color.colorCode,
        size: activeSize.size || "",
        quantity,
        lineTotalPrice,
        image: images[0]?.imageUrl || "",
        maxStock,
        packageOption: cleanPackageInfo,
        customizations,
        priceBreakdown,
      },
    };

    try {
      localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(checkoutRecord));
    } catch (storageErr) {
      console.error("Failed to persist checkout data to localStorage", storageErr);
    }
  };

  const handleAddToCart = () => {
    if (!activeSize || maxStock <= 0) {
      toast.error("Selected size/variant is out of stock.");
      return;
    }

    const { key: _key, ...cleanPackageInfo } = activePackage;

    addToCart({
      productId: product.id,
      productTitle: product.title,
      gender: product.productFor,
      variantId: activeSize.id,
      colorVariantId: selectedColorVariant.id,
      colorName: selectedColorVariant.color.colorName,
      colorCode: selectedColorVariant.color.colorCode,
      size: activeSize.size || "",
      price: unitFinalPrice,
      basePrice,
      quantity,
      image: images[0]?.imageUrl || "",
      maxStock,
      packageOption: cleanPackageInfo,
      customizations,
      priceBreakdown,
    });

    persistCheckoutSnapshot("cart");
    toast.success("Added to cart successfully!");
  };

  const handleBuyNow = () => {
    if (!activeSize || maxStock <= 0) {
      toast.error("Selected size/variant is out of stock.");
      return;
    }

    persistCheckoutSnapshot("buy_now");

    const pkgParam =
      !activePackage.isDefault && activePackage.packageOptionId
        ? `&packageOptionId=${activePackage.packageOptionId}`
        : "";
    router.push(
      `/buy?productId=${product.id}&variantId=${activeSize.id}&qty=${quantity}${pkgParam}`
    );
  };

  async function deletePro(id: number) {
    try {
      await productService.deleteProduct(id);
      toast.success("Product Deleted Successfully");
      router.push("/admin/products");
    } catch {
      toast.error("Product deleting error.");
    }
  }

  console.log(product)

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-2 gap-12">
      {isAuthorized &&<AdminProductDeleteAndEdit productDetails={product} onProductDeleted={deletePro} />}

      {/* Left Column: Color-Level Image Gallery */}
      <div className="space-y-4 w-full">
        <div
          onClick={() => images.length > 0 && setIsLightboxOpen(true)}
          className="relative w-full h-[720px] bg-gray-100 rounded-2xl overflow-hidden cursor-pointer group shadow-sm"
        >
          <Image
            src={images[selectedImageIdx]?.imageUrl || images[0]?.imageUrl || "/placeholder.png"}
            alt={product.title}
            fill
            unoptimized
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
            <Maximize2 className="w-5 h-5" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {visibleImages.map((img, idx) => (
            <div
              key={img.id ?? idx}
              onClick={() => setSelectedImageIdx(idx)}
              className={`relative h-[280px] rounded-xl overflow-hidden bg-gray-100 cursor-pointer border-2 transition-all ${
                selectedImageIdx === idx
                  ? "border-black"
                  : "border-transparent opacity-80 hover:opacity-100"
              }`}
            >
              <Image
                src={img.imageUrl}
                alt="thumbnail"
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {images.length > 5 && (
          <button
            type="button"
            onClick={() => setShowAllImages(!showAllImages)}
            className="text-xs font-semibold text-gray-900 underline cursor-pointer pt-1 block text-center w-full"
          >
            {showAllImages ? "Show Less" : `Show All Images (${images.length})`}
          </button>
        )}
      </div>

      {/* Right Column: Product Details, Color, Size, Package, Customizations & Actions */}
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-gray-900 uppercase">
            {product.title}
          </h1>

          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center text-black">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.round(averageRating) ? "fill-current" : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-gray-600 font-medium">
              {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
            </span>
          </div>
        </div>

        {!product.hidePrice && activeSize && (
          <div className="space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-bold text-gray-900">{formatRs(unitFinalPrice)}</span>
              {(hasSale || hasDiscount) && (
                <span className="text-sm text-gray-400 line-through">
                  {formatRs(sellingPrice)}
                </span>
              )}
              {hasDiscount && !hasSale && (
                <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-md font-bold">
                  {discountValue}% OFF
                </span>
              )}
              {hasSale && (
                <span className="text-xs bg-red-600 text-white px-2 py-0.5 rounded-md font-bold uppercase">
                  Sale
                </span>
              )}
            </div>
            {(packageExtraPrice > 0 || customMessageExtraPrice > 0) && (
              <p className="text-xs text-gray-500">
                Base: {formatRs(basePrice)}
                {packageExtraPrice > 0 ? ` + Package: ${formatRs(packageExtraPrice)}` : ""}
                {customMessageExtraPrice > 0
                  ? ` + Custom Message: ${formatRs(customMessageExtraPrice)}`
                  : ""}
              </p>
            )}
          </div>
        )}

        {/* Color Swatches */}
        <div className="space-y-3 pt-2 border-t border-gray-200">
          <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
            Color:{" "}
            <span className="font-normal text-gray-900">
              {selectedColorVariant.color.colorName}
            </span>
          </label>
          <div className="flex flex-wrap gap-3">
            {product.variants.map((cv) => {
              const isSelected = selectedColorVariant.id === cv.id;
              const sizes = cv.sizeVariants || [];
              const isColorOutOfStock =
                sizes.length > 0 && sizes.every((sv) => (sv.quantity ?? 0) <= 0);

              return (
                <button
                  type="button"
                  key={cv.id}
                  onClick={() => handleSelectColor(cv)}
                  className={`relative flex items-center gap-2 px-3.5 py-2 border rounded-xl transition-all cursor-pointer ${
                    isSelected
                      ? "border-black ring-1 ring-black bg-gray-50"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  } ${isColorOutOfStock ? "opacity-50" : ""}`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-gray-300 shadow-xs"
                    style={{ backgroundColor: cv.color.colorCode }}
                  />
                  <span className="text-sm font-medium text-gray-900">{cv.color.colorName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Size Variants for the Selected Color */}
        {availableSizes.length > 0 && (
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
              Size:{" "}
              {activeSize?.size && (
                <span className="font-normal text-gray-900">{activeSize.size}</span>
              )}
            </label>
            <div className="flex flex-wrap gap-2.5">
              {availableSizes.map((sv) => {
                const isSizeSelected = activeSize?.id === sv.id;
                const isSizeOutOfStock = (sv.quantity ?? 0) <= 0;

                return (
                  <button
                    type="button"
                    key={sv.id}
                    onClick={() => handleSelectSize(sv)}
                    className={`px-4 py-2 border rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isSizeSelected
                        ? "border-black bg-neutral-900 text-white"
                        : "border-gray-300 bg-white text-gray-900 hover:border-black"
                    } ${isSizeOutOfStock ? "opacity-45 line-through" : ""}`}
                  >
                    {sv.size || "Standard"}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Package Options (hidden automatically if product has no package options) */}
        <PackageOptionSelector
          options={packageOptions}
          selectedKey={activePackage.key}
          onSelect={(opt) => setSelectedPackageKey(opt.key)}
        />

        {/* Conditional Customer Customizations */}
        {(allowFront || allowBack || allowNotes || allowImgUpload) && (
          <div className="border border-gray-200 rounded-2xl p-4 space-y-4 bg-gray-50/50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-800">
                Personalization & Custom Options
              </span>
              {(allowFront || allowBack) &&
                product.customMessagePrice !== undefined &&
                Number(product.customMessagePrice) > 0 && (
                  <span className="text-xs font-semibold text-gray-700 bg-white border border-gray-200 px-2.5 py-1 rounded-full">
                    +{formatRs(Number(product.customMessagePrice))} message charge
                  </span>
                )}
            </div>

            {allowFront && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-800">
                  {product.frontMessageTitle || "Front Side Message"}
                </label>
                <input
                  type="text"
                  value={frontMessage}
                  onChange={(e) => setFrontMessage(e.target.value)}
                  placeholder="Enter front message..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            )}

            {allowBack && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-800">
                  {product.backMessageTitle || "Back Side Message"}
                </label>
                <input
                  type="text"
                  value={backMessage}
                  onChange={(e) => setBackMessage(e.target.value)}
                  placeholder="Enter back message..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            )}

            {allowNotes && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-800">
                  {product.additionalNotesTitle || "Additional Notes"}
                </label>
                <textarea
                  rows={2}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Enter any extra instructions..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            )}

            {allowImgUpload && (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-800">
                  {product.uploadImageTitle || "Upload Custom Image"}
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-dashed border-gray-300 hover:border-black rounded-xl text-xs font-medium text-gray-700 cursor-pointer transition-colors">
                    <Upload className="w-4 h-4" />
                    <span className="truncate">
                      {uploadedImageName || "Choose an image file..."}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCustomImageChange}
                      className="hidden"
                    />
                  </label>
                  {uploadedImageBase64 && (
                    <button
                      type="button"
                      onClick={() => {
                        setUploadedImageBase64("");
                        setUploadedImageName("");
                      }}
                      className="px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-xl border border-red-200 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {uploadedImageBase64 && (
                  <div className="pt-1 flex items-center gap-2.5">
                    <img
                      src={uploadedImageBase64}
                      alt={uploadedImageName || "Uploaded preview"}
                      className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                    />
                    <span className="text-xs text-gray-600 truncate">{uploadedImageName}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-2.5 text-xs text-gray-700 bg-gray-50 p-3 rounded-xl border border-gray-200">
          <Truck className="w-4 h-4 text-gray-900 shrink-0" />
          <span>FREE SHIPPING WHEN YOU BUY MORE THAN 1 PRODUCT</span>
        </div>

        {!product.hidePrice && (
          <div className="space-y-4 pt-2">
            <div className="flex gap-4 items-center">
              <div className="flex items-center border border-gray-300 rounded-xl px-3 py-3 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="text-gray-500 hover:text-black cursor-pointer px-1"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold text-gray-900">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(maxStock, quantity + 1))}
                  disabled={quantity >= maxStock}
                  className="text-gray-500 hover:text-black cursor-pointer px-1 disabled:opacity-30"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={maxStock <= 0}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-neutral-900 text-white font-medium rounded-xl hover:bg-neutral-800 transition-colors cursor-pointer disabled:opacity-50 shadow-sm text-sm"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Cart
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={maxStock <= 0}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-white border border-black text-black font-medium rounded-xl hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50 text-sm"
            >
              <Zap className="w-4 h-4" /> Buy Now
            </button>
          </div>
        )}

        {product.description && (
          <div className="border-t border-gray-200 pt-6 space-y-2">
            <button
              type="button"
              onClick={() => setIsDescOpen(!isDescOpen)}
              className="w-full flex justify-between items-center text-xs font-bold tracking-widest uppercase text-gray-700 cursor-pointer"
            >
              <span>Description</span>
              {isDescOpen ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {isDescOpen && (
              <div className="text-sm text-gray-600 leading-relaxed pt-2 whitespace-pre-line">
                {product.description}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {isLightboxOpen && images.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4 outline-none"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Escape") setIsLightboxOpen(false);
            if (e.key === "ArrowLeft") {
              setSelectedImageIdx((prev) => (prev > 0 ? prev - 1 : images.length - 1));
            }
            if (e.key === "ArrowRight") {
              setSelectedImageIdx((prev) => (prev < images.length - 1 ? prev + 1 : 0));
            }
          }}
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-6 right-6 text-white hover:text-gray-300 bg-white/10 p-2.5 rounded-full cursor-pointer z-10"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="absolute top-6 left-6 text-white/70 text-sm font-medium">
            {selectedImageIdx + 1} / {images.length}
          </div>

          <div className="relative w-full max-w-5xl h-[85vh] flex items-center justify-center">
            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImageIdx((prev) => (prev > 0 ? prev - 1 : images.length - 1));
                }}
                className="absolute left-4 z-10 bg-white/10 hover:bg-white/20 text-white p-3 rounded-full backdrop-blur-sm transition-all cursor-pointer"
                aria-label="Previous image"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}

            <div className="relative w-full h-full">
              <Image
                src={images[selectedImageIdx]?.imageUrl || ""}
                alt="fullscreen view"
                fill
                unoptimized
                className="object-contain"
                priority
              />
            </div>

            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImageIdx((prev) => (prev < images.length - 1 ? prev + 1 : 0));
                }}
                className="absolute right-4 z-10 bg-white/10 hover:bg-white/20 text-white p-3 rounded-full backdrop-blur-sm transition-all cursor-pointer"
                aria-label="Next image"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}