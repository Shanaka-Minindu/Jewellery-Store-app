"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CategoryResDto } from "@/types/category";
import { PackageCategoryResDto } from "@/types/packageCategory";
import { productService } from "@/services/productService";
import { colorService } from "@/services/colorService";
import { packageCategoryService } from "@/services/packageCategoryService";
import { toast } from "sonner";
import { Trash2, Upload, X, Plus, Package, MessageSquareText, Sparkles, Palette } from "lucide-react";
import { productFormSchema } from "@/schemas/productSchema";
import {
 ForUnder ,
  MasterColor,
  ProductColorReqDto,
  ProductFormValues,
  ProductReqDto,
  ProductSizeVariantReqDto,
} from "@/types/product";

interface AddProductProps {
  categories: CategoryResDto[];
  onSubmitAction: (data: ProductReqDto) => Promise<void>;
  isLoading: boolean;
}

interface SizeEntryDraft {
  id: string;
  size: string;
  itemCode: string;
  quantity: string | number;
  sellingPrice: string | number;
  cost: string | number;
  discount: string | number;
  salePrice: string | number;
  isPrimary: boolean;
}

interface ColorImageDraft {
  file: File;
  preview: string;
  isPrimary: boolean;
  uploadedUrl?: string;
}

interface SelectedColorVariant {
  colorId: number;
  colorName: string;
  colorCode: string;
  isPrimaryColor: boolean;
  files: ColorImageDraft[];
  sizes: SizeEntryDraft[];
}

const createEmptySizeEntry = (isPrimary = false): SizeEntryDraft => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  size: "",
  itemCode: "",
  quantity: "",
  sellingPrice: "",
  cost: "",
  discount: "",
  salePrice: "",
  isPrimary,
});

const createEmptyColorVariant = (
  masterColor: MasterColor,
  isPrimaryColor: boolean
): SelectedColorVariant => ({
  colorId: masterColor.id,
  colorName: masterColor.colorName,
  colorCode: masterColor.colorCode,
  isPrimaryColor,
  files: [],
  sizes: [createEmptySizeEntry(true)],
});

const matchesProductGender = (itemForUnder: ForUnder | string | undefined, selectedProductForUnder?: ForUnder) => {
  if (!selectedProductForUnder) return true;
  const g = itemForUnder?.toUpperCase();
  if (selectedProductForUnder === "MALE") return g === "MALE" || g === "UNISEX";
  if (selectedProductForUnder === "FEMALE") return g === "FEMALE" || g === "UNISEX";
  if (selectedProductForUnder === "GIFTS") return g === "GIFTS" 
  return g === "UNISEX";
};

export const AddProduct: React.FC<AddProductProps> = ({
  categories,
  onSubmitAction,
  isLoading,
}) => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema) as any,
    defaultValues: {
      isNewArrival: false,
      hidePrice: false,
      isHidden: false,
      allowFrontMessage: false,
      allowBackMessage: false,
      allowAdditionalNotes: false,
      allowImageUpload: false,
      allowedCustomImageCount: 0,
      frontMessageTitle: "",
      backMessageTitle: "",
      uploadImageTitle: "",
      additionalNotesTitle: "",
      aboutPackaging: "",
      customMessagePrice: "",
    },
  });

  const selectedProductForUnder = watch("productFor") as ForUnder | undefined;
  const allowFrontMessage = watch("allowFrontMessage");
  const allowBackMessage = watch("allowBackMessage");
  const allowImageUpload = watch("allowImageUpload");
  const allowedCustomImageCount = watch("allowedCustomImageCount");
  const allowAdditionalNotes = watch("allowAdditionalNotes");
  const hasAnyCustomMessage = Boolean(
    allowFrontMessage || allowBackMessage || allowAdditionalNotes || allowImageUpload
  );

  const [packageCategories, setPackageCategories] = useState<PackageCategoryResDto[]>([]);
  const [selectedPackageCategoryIds, setSelectedPackageCategoryIds] = useState<number[]>([]);

  const [masterColors, setMasterColors] = useState<MasterColor[]>([]);
  const [selectedColors, setSelectedColors] = useState<SelectedColorVariant[]>([]);
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Modal State for adding a new global color
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newColorName, setNewColorName] = useState("");
  const [newColorCode, setNewColorCode] = useState("#000000");
  const [isCreatingColor, setIsCreatingColor] = useState(false);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string>("");
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string>("");

  const safePackageCategories = Array.isArray(packageCategories) ? packageCategories : [];
  useEffect(() => {
    if (!allowImageUpload) {
      setValue("allowedCustomImageCount", 0);
    } else {
      const current = Number(allowedCustomImageCount ?? 0);
      if (!current || current < 1) {
        setValue("allowedCustomImageCount", 1);
      }
    }
  }, [allowImageUpload, allowedCustomImageCount, setValue]);


  const filteredPackageCategories = useMemo(
    () =>
      safePackageCategories.filter((pkg) =>
        matchesProductGender(pkg.forUnder, selectedProductForUnder)
      ),
    [safePackageCategories, selectedProductForUnder]
  );

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      toast.error("Please select a valid video file (e.g., MP4, WebM).");
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      toast.error("Video file must be 50MB or smaller.");
      return;
    }

    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
    }

    setVideoFile(file);
    setVideoPreviewUrl(URL.createObjectURL(file));
    setUploadedVideoUrl("");
  };

  const handleClearVideo = () => {
    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    setVideoFile(null);
    setVideoPreviewUrl("");
    setUploadedVideoUrl("");
    setValue("videoUrl", "");
  };

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [colorsData, pkgData] = await Promise.all([
          colorService.getColors(),
          packageCategoryService.getAll(),
        ]);
        setMasterColors(colorsData);
        setPackageCategories(pkgData);
      } catch (error) {
        console.error("Failed to load colors or package categories", error);
        toast.error("Failed to load colors or package categories.");
      }
    };
    loadInitialData();
  }, []);

  const filteredCategories = useMemo(
    () => categories.filter((cat) => matchesProductGender(cat.forUnder, selectedProductForUnder)),
    [categories, selectedProductForUnder]
  );

  useEffect(() => {
    if (!selectedProductForUnder) return;
    setValue("categoryId", "" as any);
    setSelectedPackageCategoryIds((prev) =>
      prev.filter((id) => filteredPackageCategories.some((pkg) => pkg.id === id))
    );
  }, [selectedProductForUnder, setValue, filteredPackageCategories]);

  useEffect(() => {
    if (!hasAnyCustomMessage) {
      setValue("customMessagePrice", 0);
    }
  }, [hasAnyCustomMessage, setValue]);

  const handleTogglePackageCategory = (pkgId: number) => {
    setSelectedPackageCategoryIds((prev) =>
      prev.includes(pkgId) ? prev.filter((id) => id !== pkgId) : [...prev, pkgId]
    );
  };

  const handleSelectColor = (masterColor: MasterColor) => {
    if (selectedColors.some((c) => c.colorId === masterColor.id)) {
      toast.error("This color is already added to the product.");
      return;
    }

    const isFirst = selectedColors.length === 0;
    const nextList = [...selectedColors, createEmptyColorVariant(masterColor, isFirst)];
    setSelectedColors(nextList);
    setActiveTabIdx(nextList.length - 1);
  };

  const handleRemoveColor = (index: number) => {
    const updated = selectedColors.filter((_, i) => i !== index);
    if (updated.length > 0 && !updated.some((c) => c.isPrimaryColor)) {
      updated[0].isPrimaryColor = true;
    }
    setSelectedColors(updated);
    if (activeTabIdx >= updated.length && updated.length > 0) {
      setActiveTabIdx(updated.length - 1);
    } else if (updated.length === 0) {
      setActiveTabIdx(0);
    }
  };

  const handleSetPrimaryColor = (checked: boolean) => {
    if (!checked) return;
    setSelectedColors((prev) =>
      prev.map((c, idx) => ({
        ...c,
        isPrimaryColor: idx === activeTabIdx,
      }))
    );
  };

  const handleAddSizeRow = () => {
    setSelectedColors((prev) =>
      prev.map((col, idx) => {
        if (idx !== activeTabIdx) return col;
        const hasPrimary = col.sizes.some((s) => s.isPrimary);
        return {
          ...col,
          sizes: [...col.sizes, createEmptySizeEntry(!hasPrimary)],
        };
      })
    );
  };

  const handleRemoveSizeRow = (sizeIdx: number) => {
    setSelectedColors((prev) =>
      prev.map((col, idx) => {
        if (idx !== activeTabIdx) return col;
        if (col.sizes.length <= 1) {
          toast.error("At least one size entry is required per color.");
          return col;
        }
        const filtered = col.sizes.filter((_, i) => i !== sizeIdx);
        if (!filtered.some((s) => s.isPrimary) && filtered.length > 0) {
          filtered[0].isPrimary = true;
        }
        return { ...col, sizes: filtered };
      })
    );
  };

  const handleSizeFieldChange = (
    sizeIdx: number,
    field: keyof SizeEntryDraft,
    value: string | boolean
  ) => {
    setSelectedColors((prev) =>
      prev.map((col, idx) => {
        if (idx !== activeTabIdx) return col;
        const updatedSizes = col.sizes.map((s, i) => {
          if (field === "isPrimary" && value === true) {
            return { ...s, isPrimary: i === sizeIdx };
          }
          if (i === sizeIdx) {
            return { ...s, [field]: value };
          }
          return s;
        });
        return { ...col, sizes: updatedSizes };
      })
    );
  };

  const handleSaveNewColor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColorName.trim()) {
      toast.error("Please enter a color name.");
      return;
    }

    setIsCreatingColor(true);
    try {
      const createdColor = await colorService.addColor({
        colorName: newColorName.trim(),
        colorCode: newColorCode,
      });

      setMasterColors((prev) => [...prev, createdColor]);
      const isFirst = selectedColors.length === 0;
      const nextList = [
        ...selectedColors,
        createEmptyColorVariant(createdColor, isFirst),
      ];
      setSelectedColors(nextList);
      setActiveTabIdx(nextList.length - 1);

      toast.success("New color added successfully!");
      setIsModalOpen(false);
      setNewColorName("");
      setNewColorCode("#000000");
    } catch (error: any) {
      console.error("Failed to add color", error);
      toast.error(error.response?.data?.message || "Failed to create color.");
    } finally {
      setIsCreatingColor(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const selectedFiles = Array.from(e.target.files);

    setSelectedColors((prev) =>
      prev.map((col, idx) => {
        if (idx !== activeTabIdx) return col;
        const newFileEntries: ColorImageDraft[] = selectedFiles.map((file, fIdx) => ({
          file,
          preview: URL.createObjectURL(file),
          isPrimary: col.files.length === 0 && fIdx === 0,
        }));
        return { ...col, files: [...col.files, ...newFileEntries] };
      })
    );
  };

  const handleRemoveFile = (fileIdx: number) => {
    setSelectedColors((prev) =>
      prev.map((col, idx) => {
        if (idx !== activeTabIdx) return col;
        const remaining = col.files.filter((_, i) => i !== fileIdx);
        if (remaining.length > 0 && !remaining.some((f) => f.isPrimary)) {
          remaining[0].isPrimary = true;
        }
        return { ...col, files: remaining };
      })
    );
  };

  const handleSetPrimaryImage = (fileIdx: number) => {
    setSelectedColors((prev) =>
      prev.map((col, idx) => {
        if (idx !== activeTabIdx) return col;
        return {
          ...col,
          files: col.files.map((f, i) => ({
            ...f,
            isPrimary: i === fileIdx,
          })),
        };
      })
    );
  };

  const onFormSubmit = async (formValues: ProductFormValues) => {
    if (selectedColors.length === 0) {
      toast.error("Please select at least one color variant with images and sizes.");
      return;
    }

    for (const [cIdx, colorGroup] of selectedColors.entries()) {
      if (colorGroup.files.length === 0) {
        toast.error(`Please upload at least one image for color: ${colorGroup.colorName}`);
        setActiveTabIdx(cIdx);
        return;
      }

      if (!colorGroup.sizes || colorGroup.sizes.length === 0) {
        toast.error(`Please add at least one size for color: ${colorGroup.colorName}`);
        setActiveTabIdx(cIdx);
        return;
      }

      for (const sizeEntry of colorGroup.sizes) {
        if (!sizeEntry.itemCode.trim()) {
          toast.error(`Item Code is required for ${colorGroup.colorName} (${sizeEntry.size || "size"}).`);
          setActiveTabIdx(cIdx);
          return;
        }
        if (sizeEntry.quantity === "" || Number(sizeEntry.quantity) < 0) {
          toast.error(`Valid quantity is required for ${colorGroup.colorName} (${sizeEntry.size || "size"}).`);
          setActiveTabIdx(cIdx);
          return;
        }
        if (sizeEntry.sellingPrice === "" || Number(sizeEntry.sellingPrice) <= 0) {
          toast.error(`Valid selling price is required for ${colorGroup.colorName} (${sizeEntry.size || "size"}).`);
          setActiveTabIdx(cIdx);
          return;
        }
      }
    }

    const frontAllowed = Boolean(formValues.allowFrontMessage);
    const backAllowed = Boolean(formValues.allowBackMessage);
    const imageUploadAllow = Boolean(formValues.allowImageUpload);
    const additionalNotesAllow = Boolean(formValues.allowAdditionalNotes);
    const anyPersonalization = frontAllowed || backAllowed || imageUploadAllow || additionalNotesAllow;

    if (frontAllowed && !formValues.frontMessageTitle?.trim()) {
      toast.error("Please enter a Front Side Message Title.");
      return;
    }
    if (backAllowed && !formValues.backMessageTitle?.trim()) {
      toast.error("Please enter a Back Side Message Title.");
      return;
    }
    if (additionalNotesAllow && !formValues.additionalNotesTitle?.trim()) {
      toast.error("Please enter an Additional Note Title.");
      return;
    }
    if (imageUploadAllow && !formValues.uploadImageTitle?.trim()) {
      toast.error("Please enter an Upload Image Title.");
      return;
    }
    if (anyPersonalization && !formValues.aboutPackaging?.trim()) {
      toast.error("Please add About Packaging details to explain the personalization feature.");
      return;
    }

    const parsedMessagePrice = anyPersonalization
      ? Math.max(0, Number(formValues.customMessagePrice || 0))
      : 0;

    setIsUploading(true);
    const toastId = toast.loading("Uploading color images to S3 and saving product...");

    try {
      const formattedColors: ProductColorReqDto[] = [];

      for (const colorGroup of selectedColors) {
        const uploadedImages = [];
        for (const fileObj of colorGroup.files) {
          let fileUrl = fileObj.uploadedUrl;
          if (!fileUrl) {
            fileUrl = await productService.uploadFileToS3(fileObj.file);
          }
          uploadedImages.push({
            imageUrl: fileUrl,
            isPrimary: Boolean(fileObj.isPrimary),
          });
        }

        const formattedSizes: ProductSizeVariantReqDto[] = colorGroup.sizes.map((s) => ({
          size: s.size.trim() || undefined,
          itemCode: s.itemCode.trim(),
          quantity: Number(s.quantity),
          sellingPrice: Number(s.sellingPrice),
          cost: s.cost !== "" ? Number(s.cost) : undefined,
          discount: s.discount !== "" ? Number(s.discount) : undefined,
          salePrice: s.salePrice !== "" ? Number(s.salePrice) : undefined,
          isPrimary: Boolean(s.isPrimary),
        }));

        formattedColors.push({
          colorId: colorGroup.colorId,
          isPrimary: colorGroup.isPrimaryColor,
          images: uploadedImages,
          sizes: formattedSizes,
        });
      }

      let finalVideoUrl = uploadedVideoUrl || formValues.videoUrl?.trim() || undefined;
      if (videoFile) {
        finalVideoUrl = await productService.uploadFileToS3(videoFile);
        setUploadedVideoUrl(finalVideoUrl);
      }

      const customImageCount = imageUploadAllow
  ? Math.max(1, Math.min(20, Math.floor(Number(formValues.allowedCustomImageCount || 1))))
  : 0;

  if (imageUploadAllow && customImageCount < 1) {
    toast.error("Please enter a valid allowed image count (at least 1).", { id: toastId });
    return;
  }

  const payload = {
    title: formValues.title.trim(),
    description: formValues.description?.trim() || undefined,
    videoUrl: finalVideoUrl,
    productFor: formValues.productFor,
    productUnderFor: formValues.productFor,
    isNewArrival: Boolean(formValues.isNewArrival),
    hidePrice: Boolean(formValues.hidePrice),
    isHidden: Boolean(formValues.isHidden),
    allowFrontMessage: frontAllowed,
    allowBackMessage: backAllowed,
    allowImageUpload: imageUploadAllow,
    allowedCustomImageCount: customImageCount,
    allowAdditionalNotes: additionalNotesAllow,
    frontMessageTitle: frontAllowed ? formValues.frontMessageTitle?.trim() : undefined,
    backMessageTitle: backAllowed ? formValues.backMessageTitle?.trim() : undefined,
    uploadImageTitle: imageUploadAllow ? formValues.uploadImageTitle?.trim() : undefined,
    additionalNotesTitle: additionalNotesAllow ? formValues.additionalNotesTitle?.trim() : undefined,
    aboutPackaging: anyPersonalization ? formValues.aboutPackaging?.trim() : undefined,
    customMessagePrice: parsedMessagePrice,
    categoryId: Number(formValues.categoryId),
    packageCategoryIds: selectedPackageCategoryIds,
    colors: formattedColors,
  } as ProductReqDto;
      await onSubmitAction(payload);
      toast.success("Product created successfully!", { id: toastId });
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to create product.", { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  const activeColor = selectedColors[activeTabIdx];

  return (
    <div className="w-full max-w-5xl mx-auto bg-white border border-indigo-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8 relative">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border border-indigo-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Add New Product</h2>
            <p className="text-xs text-gray-600">
              Configure product details, personalization options, color variants, and pricing.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-7">
        {/* Basic Details Card */}
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/30 p-5 sm:p-6 space-y-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-700">
            1. Basic Product Information
          </h3>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Product Title :
            </label>
            <input
              type="text"
              {...register("title")}
              className="w-full px-4 py-3 bg-white border border-indigo-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter product title..."
            />
            {errors.title && <p className="text-xs text-rose-600 mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">
              Product Description :
            </label>
            <textarea
              {...register("description")}
              rows={3}
              className="w-full px-4 py-3 bg-white border border-indigo-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter description..."
            />
          </div>

          {/* Product For & Gender-Filtered Product Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                Product For :
              </label>
              <select
                {...register("productFor")}
                defaultValue=""
                className="w-full px-4 py-3 bg-white border border-indigo-200 rounded-xl text-gray-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="" disabled>
                  Select target gender...
                </option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="UNISEX">Unisex</option>
                <option value="GIFTS">Gifts</option>
              </select>
              {errors.productFor && (
                <p className="text-xs text-rose-600 mt-1">{errors.productFor.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                Product Category :
              </label>
              <select
                {...register("categoryId")}
                defaultValue=""
                disabled={!selectedProductForUnder}
                className="w-full px-4 py-3 bg-white border border-indigo-200 rounded-xl text-gray-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100 disabled:text-gray-400"
              >
                <option value="" disabled>
                  {selectedProductForUnder ? "Select category..." : "Select Product For first..."}
                </option>
                {filteredCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.title} ({cat.forUnder})
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="text-xs text-rose-600 mt-1">{errors.categoryId.message}</p>
              )}
            </div>
          </div>

          {/* Visibility & Display Flags */}
          <div className="flex flex-wrap gap-4 pt-1">
            <label className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white border border-indigo-100 text-sm font-medium text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                {...register("isNewArrival")}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
              <span>New Arrival</span>
            </label>

            <label className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white border border-amber-100 text-sm font-medium text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                {...register("hidePrice")}
                className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
              />
              <span>Hide Price</span>
            </label>

            <label className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white border border-rose-100 text-sm font-medium text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                {...register("isHidden")}
                className="w-4 h-4 accent-rose-600 rounded cursor-pointer"
              />
              <span>Hide Product (Storefront)</span>
            </label>
          </div>
        </div>

        {/* Allowed Package Categories */}
        <div className="border border-purple-200/80 rounded-2xl p-5 sm:p-6 space-y-3 bg-gradient-to-br from-purple-50/50 to-white">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-purple-700" />
              <h3 className="text-base font-bold text-gray-900">
                2. Allowed Package Categories :
              </h3>
            </div>
            {selectedProductForUnder && (
              <span className="rounded-full bg-purple-100 px-3 py-0.5 text-xs font-semibold text-purple-800">
                {selectedProductForUnder === "UNISEX" ? "UNISEX" : `${selectedProductForUnder} & UNISEX`} collections
              </span>
            )}
          </div>

          {!selectedProductForUnder ? (
            <p className="text-xs text-gray-500 py-2">
              Select a target gender (&ldquo;Product For&rdquo;) above to view matching package categories.
            </p>
          ) : filteredPackageCategories.length === 0 ? (
            <p className="text-xs text-gray-500 py-2">
              No package categories available for this gender.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
              {filteredPackageCategories.map((pkg) => {
                const checked = selectedPackageCategoryIds.includes(pkg.id);
                return (
                  <label
                    key={pkg.id}
                    className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                      checked
                        ? "border-purple-600 bg-purple-50/80 shadow-xs"
                        : "border-gray-200 bg-white hover:border-purple-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleTogglePackageCategory(pkg.id)}
                        className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                      />
                      <div className="truncate">
                        <p className="text-sm font-semibold text-gray-900 truncate">{pkg.title}</p>
                        <p className="text-[11px] text-purple-700/80">
                          {pkg.forUnder} · {pkg.options?.length ?? 0} options
                        </p>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Packaging Custom Message Options & About Packaging */}
        <div className="border border-amber-200/90 rounded-2xl p-5 sm:p-6 space-y-4 bg-gradient-to-br from-amber-50/60 via-orange-50/30 to-white">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <MessageSquareText className="w-4 h-4 text-amber-700" />
              <h3 className="text-base font-bold text-gray-900">
                3. Packaging Custom Message Options :
              </h3>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-800">
              Personalization &amp; Packaging Guide
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {/* Front Side Message */}
            <div className="border border-amber-200/80 rounded-xl p-4 bg-white/90 space-y-3">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-amber-100 bg-amber-50/50 cursor-pointer">
                <input
                  type="checkbox"
                  {...register("allowFrontMessage")}
                  className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900">Front Side Message</p>
                  <p className="text-[11px] text-gray-500">Allow customer message on front</p>
                </div>
              </label>

              {allowFrontMessage && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-amber-800 mb-1.5">
                    Front Side Message Title :
                  </label>
                  <input
                    type="text"
                    {...register("frontMessageTitle")}
                    className="w-full px-4 py-2.5 text-sm bg-white border border-amber-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    placeholder="Enter Front Side Message Title (e.g., Front Engraving)"
                  />
                  {errors.frontMessageTitle && (
                    <p className="text-xs text-rose-600 mt-1">{errors.frontMessageTitle.message}</p>
                  )}
                </div>
              )}
            </div>

            {/* Back Side Message */}
            <div className="border border-orange-200/80 rounded-xl p-4 bg-white/90 space-y-3">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-orange-100 bg-orange-50/50 cursor-pointer">
                <input
                  type="checkbox"
                  {...register("allowBackMessage")}
                  className="w-4 h-4 accent-orange-600 rounded cursor-pointer"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900">Back Side Message</p>
                  <p className="text-[11px] text-gray-500">Allow customer message on back</p>
                </div>
              </label>

              {allowBackMessage && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-orange-800 mb-1.5">
                    Back Side Message Title :
                  </label>
                  <input
                    type="text"
                    {...register("backMessageTitle")}
                    className="w-full px-4 py-2.5 text-sm bg-white border border-orange-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Enter Back Side Message Title (e.g., Back Engraving)"
                  />
                  {errors.backMessageTitle && (
                    <p className="text-xs text-rose-600 mt-1">{errors.backMessageTitle.message}</p>
                  )}
                </div>
              )}
            </div>

            {/* Additional Notes for Designer */}
            <div className="border border-rose-200/80 rounded-xl p-4 bg-white/90 space-y-3">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-rose-100 bg-rose-50/50 cursor-pointer">
                <input
                  type="checkbox"
                  {...register("allowAdditionalNotes")}
                  className="w-4 h-4 accent-rose-600 rounded cursor-pointer"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900">Additional Notes for Designer</p>
                  <p className="text-[11px] text-gray-500">Allow additional note</p>
                </div>
              </label>

              {allowAdditionalNotes && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-rose-800 mb-1.5">
                    Additional Note Title :
                  </label>
                  <input
                    type="text"
                    {...register("additionalNotesTitle")}
                    className="w-full px-4 py-2.5 text-sm bg-white border border-rose-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    placeholder="Enter Additional Note Title (e.g., Special Instructions)"
                  />
                  {errors.additionalNotesTitle && (
                    <p className="text-xs text-rose-600 mt-1">
                      {errors.additionalNotesTitle.message}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Image Upload */}
            <div className="border border-pink-200/80 rounded-xl p-4 bg-white/90 space-y-3">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-pink-100 bg-pink-50/50 cursor-pointer">
                <input
                  type="checkbox"
                  {...register("allowImageUpload")}
                  className="w-4 h-4 accent-pink-600 rounded cursor-pointer"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900">Image Upload</p>
                  <p className="text-[11px] text-gray-500">Allow image upload</p>
                </div>
              </label>

              {allowImageUpload && (
  <div className="space-y-3">
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wide text-pink-800 mb-1.5">
        Upload Image Title :
      </label>
      <input
        type="text"
        {...register("uploadImageTitle")}
        className="w-full px-4 py-2.5 text-sm bg-white border border-pink-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500"
        placeholder="Enter Upload Image Title (e.g., Reference Photo)"
      />
      {errors.uploadImageTitle && (
        <p className="text-xs text-rose-600 mt-1">{errors.uploadImageTitle.message}</p>
      )}
    </div>

    <div>
      <label className="block text-xs font-semibold uppercase tracking-wide text-pink-800 mb-1.5">
        Allowed Custom Image Count :
      </label>
      <input
        type="number"
        min={1}
        max={20}
        step={1}
        {...register("allowedCustomImageCount")}
        className="w-full px-4 py-2.5 text-sm bg-white border border-pink-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500"
        placeholder="1"
      />
      <p className="text-[11px] text-gray-500 mt-1">
        Customers must upload this exact number of images for this product (default: 1).
      </p>
      {(errors as any).allowedCustomImageCount && (
        <p className="text-xs text-rose-600 mt-1">
          {(errors as any).allowedCustomImageCount.message}
        </p>
      )}
    </div>
  </div>
)}
            </div>

            {/* About Packaging Description (Active when any personalization option is enabled) */}
            {hasAnyCustomMessage && (
              <div className="border border-amber-300 rounded-xl p-4 bg-amber-50/70 space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wide text-amber-900">
                  About Packaging (Personalization Guide for Customers) :
                </label>
                <p className="text-[11px] text-amber-800/80">
                  Explain how custom messages, engravings, or photo uploads work on packaging so customers know what to expect.
                </p>
                <textarea
                  rows={3}
                  {...register("aboutPackaging")}
                  placeholder="e.g., Your custom message is printed on a luxury gift card or engraved cleanly inside the keepsake box..."
                  className="w-full px-4 py-2.5 text-sm bg-white border border-amber-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {(errors as any).aboutPackaging && (
                  <p className="text-xs text-rose-600">
                    {(errors as any).aboutPackaging.message}
                  </p>
                )}
              </div>
            )}

            {/* Custom Message Extra Price */}
            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                Custom Message Extra Price (Rs) :
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                disabled={!hasAnyCustomMessage}
                {...register("customMessagePrice")}
                placeholder="0.00"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-amber-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-gray-100 disabled:text-gray-400"
              />
            </div>
          </div>
        </div>

        {/* Select Items Color Section */}
        <div className="border border-emerald-200/90 rounded-2xl p-5 sm:p-6 space-y-4 bg-gradient-to-br from-emerald-50/40 to-white">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-emerald-700" />
              <h3 className="text-lg font-bold text-gray-900">4. Select Items Color :</h3>
            </div>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add new
            </button>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {(Array.isArray(masterColors) ? masterColors : []).map((col) => {
              const isSelected = selectedColors.some((sc) => sc.colorId === col.id);
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => handleSelectColor(col)}
                  className={`flex items-center gap-2 px-3 py-2 border rounded-xl transition-all cursor-pointer ${
                    isSelected
                      ? "border-emerald-600 bg-emerald-100/70 opacity-75"
                      : "border-gray-300 bg-white hover:border-emerald-400"
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-gray-300 shadow-xs"
                    style={{ backgroundColor: col.colorCode }}
                  />
                  <span className="font-medium text-sm text-gray-900">{col.colorName}</span>
                </button>
              );
            })}
          </div>

          <div className="border-t border-emerald-100 pt-4 mt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800 mb-2">
              Selected Color Variants:
            </p>
            <div className="flex flex-wrap gap-3">
              {selectedColors.map((col, idx) => (
                <div
                  key={col.colorId}
                  className="flex items-center gap-2 px-3 py-1.5 border border-emerald-200 rounded-xl bg-white"
                >
                  <span
                    className="w-4 h-4 rounded-full border border-gray-300 shadow-xs"
                    style={{ backgroundColor: col.colorCode }}
                  />
                  <span className="font-medium text-sm text-gray-900">{col.colorName}</span>
                  {col.isPrimaryColor && (
                    <span className="text-[10px] bg-emerald-600 text-white font-semibold px-1.5 py-0.5 rounded">
                      Primary
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveColor(idx)}
                    className="text-gray-400 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Color Tab: Color Images + Multiple Sizes + Video */}
        {selectedColors.length === 0 ? (
          <div className="border border-dashed border-emerald-300 rounded-2xl p-8 text-center text-gray-500 bg-emerald-50/30">
            Please select at least one color above to add color images and size variants.
          </div>
        ) : (
          <div className="space-y-6 border border-emerald-200/80 rounded-2xl p-5 sm:p-6 bg-white">
            <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
              {selectedColors.map((col, idx) => (
                <button
                  key={col.colorId}
                  type="button"
                  onClick={() => setActiveTabIdx(idx)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    activeTabIdx === idx
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-700 hover:bg-emerald-50"
                  }`}
                >
                  {col.colorName} ({col.sizes.length} sizes · {col.files.length} imgs)
                </button>
              ))}
            </div>

            {activeColor && (
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={activeColor.isPrimaryColor}
                    onChange={(e) => handleSetPrimaryColor(e.target.checked)}
                    className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                    id={`primary-color-${activeTabIdx}`}
                  />
                  <label
                    htmlFor={`primary-color-${activeTabIdx}`}
                    className="text-sm font-semibold text-gray-800 cursor-pointer"
                  >
                    Set {activeColor.colorName} as Primary Color Variant
                  </label>
                </div>

                {/* Multiple Sizes Under This Color */}
                <div className="border border-indigo-100 rounded-2xl p-5 space-y-4 bg-indigo-50/25">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h4 className="text-base font-bold text-gray-900">
                        {activeColor.colorName} — Sizes &amp; Pricing
                      </h4>
                      <p className="text-xs text-gray-500">
                        Add multiple sizes (e.g., 6, 7, 8 or S, M, L) with individual SKU, stock, and price.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddSizeRow}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Add Size
                    </button>
                  </div>

                  <div className="space-y-4">
                    {activeColor.sizes.map((sizeRow, sIdx) => (
                      <div
                        key={sizeRow.id}
                        className="p-4 bg-white border border-indigo-100 rounded-2xl space-y-4 shadow-2xs"
                      >
                        <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                          <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                            Size #{sIdx + 1}
                          </span>
                          <div className="flex items-center gap-4">
                            <label className="flex items-center gap-1.5 text-xs font-medium text-gray-700 cursor-pointer">
                              <input
                                type="radio"
                                name={`primary-size-${activeTabIdx}`}
                                checked={sizeRow.isPrimary}
                                onChange={() =>
                                  handleSizeFieldChange(sIdx, "isPrimary", true)
                                }
                                className="accent-indigo-600 cursor-pointer"
                              />
                              Default Size
                            </label>
                            {activeColor.sizes.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveSizeRow(sIdx)}
                                className="text-rose-500 hover:text-rose-700 cursor-pointer"
                                title="Remove size"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Size :
                            </label>
                            <input
                              type="text"
                              value={sizeRow.size}
                              onChange={(e) =>
                                handleSizeFieldChange(sIdx, "size", e.target.value)
                              }
                              placeholder="e.g. 6, 7, 8 or Medium"
                              className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl text-gray-900"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Item Code :
                            </label>
                            <input
                              type="text"
                              value={sizeRow.itemCode}
                              onChange={(e) =>
                                handleSizeFieldChange(sIdx, "itemCode", e.target.value)
                              }
                              placeholder="#RNG-GLD-7"
                              className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl text-gray-900"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Quantity :
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={sizeRow.quantity}
                              onChange={(e) =>
                                handleSizeFieldChange(sIdx, "quantity", e.target.value)
                              }
                              placeholder="e.g. 20"
                              className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl text-gray-900"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Selling Price :
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={sizeRow.sellingPrice}
                              onChange={(e) =>
                                handleSizeFieldChange(sIdx, "sellingPrice", e.target.value)
                              }
                              placeholder="0.00"
                              className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl text-gray-900"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Sale Price :
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={sizeRow.salePrice}
                              onChange={(e) =>
                                handleSizeFieldChange(sIdx, "salePrice", e.target.value)
                              }
                              placeholder="0.00"
                              className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl text-gray-900"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Discount (%) :
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={sizeRow.discount}
                              onChange={(e) =>
                                handleSizeFieldChange(sIdx, "discount", e.target.value)
                              }
                              placeholder="0.00"
                              className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl text-gray-900"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Cost :
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={sizeRow.cost}
                              onChange={(e) =>
                                handleSizeFieldChange(sIdx, "cost", e.target.value)
                              }
                              placeholder="0.00"
                              className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl text-gray-900"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Color-Level Images Dropzone */}
                <div className="border border-sky-200/80 rounded-2xl p-6 space-y-6 bg-sky-50/20">
                  <div className="text-center">
                    <p className="font-bold text-gray-900">
                      {activeColor.colorName} Color Product Images
                    </p>
                    <p className="text-xs text-gray-500">
                      Images are saved per color (shared across all sizes of {activeColor.colorName}). Accepted: .png, .jpeg, .jpg
                    </p>
                  </div>

                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-sky-300 rounded-2xl p-8 bg-sky-50/70 hover:bg-sky-100/60 transition-all cursor-pointer">
                    <Upload className="w-8 h-8 text-sky-600 mb-2" />
                    <span className="text-sm font-semibold text-sky-700">
                      Click To Upload{" "}
                      <span className="font-normal text-gray-600">or drag and drop</span>
                    </span>
                    <span className="text-xs text-gray-500 mt-1">Maximum file size: 5MB</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </label>

                  <div className="space-y-3">
                    {activeColor.files.map((fileObj, fIdx) => (
                      <div
                        key={fIdx}
                        className="flex items-center justify-between p-3 border border-sky-100 rounded-xl bg-white shadow-2xs"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={fileObj.preview}
                            alt="preview"
                            className="w-12 h-12 object-cover rounded-lg border"
                          />
                          <div>
                            <p className="text-sm font-medium text-gray-900 truncate max-w-xs">
                              {fileObj.file.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {(fileObj.file.size / 1024).toFixed(1)} KB
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                            <input
                              type="radio"
                              name={`primary-img-${activeTabIdx}`}
                              checked={fileObj.isPrimary}
                              onChange={() => handleSetPrimaryImage(fIdx)}
                              className="accent-sky-600 cursor-pointer"
                            />
                            Main Color Image
                          </label>
                          <button
                            type="button"
                            onClick={() => handleRemoveFile(fIdx)}
                            className="text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Product Video */}
                  <div className="border border-sky-200/80 rounded-2xl p-6 space-y-3 bg-white/90">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <h3 className="text-base font-bold text-gray-900">Product Video :</h3>
                        <p className="text-xs text-gray-500">
                          Optional promotional video (9:16 vertical recommended). Uploaded to S3 on submit.
                        </p>
                      </div>
                      {videoFile && (
                        <button
                          type="button"
                          onClick={handleClearVideo}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Remove Video
                        </button>
                      )}
                    </div>
                    <label className="flex flex-col items-center justify-center gap-2 px-4 py-6 bg-sky-50/40 border border-dashed border-sky-300 hover:border-sky-500 rounded-xl text-xs text-gray-700 cursor-pointer transition-colors">
                      <Upload className="w-4 h-4 text-sky-600" />
                      <span className="font-medium text-gray-900">
                        {videoFile
                          ? videoFile.name
                          : "Click to select a video file (MP4, WebM, MOV)"}
                      </span>
                      <span className="text-[11px] text-gray-500">Max size: 50MB</span>
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleVideoSelect}
                        className="hidden"
                      />
                    </label>

                    {videoPreviewUrl && (
                      <div className="pt-2 flex justify-center">
                        <video
                          src={videoPreviewUrl}
                          controls
                          playsInline
                          preload="metadata"
                          className="aspect-[9/16] max-h-80 rounded-xl bg-black border border-gray-200 shadow-xs"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Submit Button */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isLoading || isUploading}
            className="px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            {isLoading || isUploading ? "Creating Product..." : "Create Product"}
          </button>
        </div>
      </form>

      {/* Popup Modal for Adding New Master Color */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md space-y-6 shadow-xl border border-indigo-100">
            <div className="flex justify-between items-center border-b border-gray-200 pb-4">
              <h3 className="text-lg font-bold text-gray-900">Add New Master Color</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewColor} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Color Name :
                </label>
                <input
                  type="text"
                  value={newColorName}
                  onChange={(e) => setNewColorName(e.target.value)}
                  placeholder="e.g. Rose Gold"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hex Code :</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={newColorCode}
                    onChange={(e) => setNewColorCode(e.target.value)}
                    className="w-12 h-10 rounded border border-gray-300 cursor-pointer p-1 bg-white"
                  />
                  <input
                    type="text"
                    value={newColorCode}
                    onChange={(e) => setNewColorCode(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl uppercase"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingColor}
                  className="px-5 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 cursor-pointer disabled:opacity-50"
                >
                  {isCreatingColor ? "Saving..." : "Save Color"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};