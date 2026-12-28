"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Eye,
  Film,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Save,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { productService } from "@/services/productService";
import {
  CarouselItem,
  CarouselItemPayload,
  CarouselMediaType,
  CarouselTextAlign,
} from "@/types/carousel";
import {
  CAROUSEL_FONT_OPTIONS,
  CAROUSEL_SIZE_OPTIONS,
  getCarouselAlignClasses,
  getCarouselFontClass,
  getSubHeadingSizeClass,
  getTitleSizeClass,
  getTopTextSizeClass,
} from "@/lib/carouselStyles";

interface CarouselItemFormProps {
  editingItem: CarouselItem | null;
  defaultSortOrder?: number;
  onSubmit: (payload: CarouselItemPayload) => Promise<void>;
  onCancelEdit: () => void;
}

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 60 * 1024 * 1024;

const QUICK_COLOR_SWATCHES = ["#FFFFFF", "#F8F5EE", "#E5C98B", "#111111", "#2C2C2C"];

export const CarouselItemForm: React.FC<CarouselItemFormProps> = ({
  editingItem,
  defaultSortOrder = 0,
  onSubmit,
  onCancelEdit,
}) => {
  const [topText, setTopText] = useState("");
  const [mainTitle, setMainTitle] = useState("");
  const [subHeading, setSubHeading] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [redirectPath, setRedirectPath] = useState("");
  const [mediaType, setMediaType] = useState<CarouselMediaType>("IMAGE");
  const [mediaUrl, setMediaUrl] = useState("");
  const [textAlign, setTextAlign] = useState<CarouselTextAlign>("LEFT");

  // Font Styles
  const [topTextFontStyle, setTopTextFontStyle] = useState("sans");
  const [titleFontStyle, setTitleFontStyle] = useState("serif");
  const [subHeadingFontStyle, setSubHeadingFontStyle] = useState("serif");

  // Font Sizes
  const [topTextFontSize, setTopTextFontSize] = useState("MD");
  const [titleFontSize, setTitleFontSize] = useState("LG");
  const [subHeadingFontSize, setSubHeadingFontSize] = useState("MD");

  // Font & Button Colors
  const [topTextColor, setTopTextColor] = useState("#FFFFFF");
  const [titleColor, setTitleColor] = useState("#FFFFFF");
  const [subHeadingColor, setSubHeadingColor] = useState("#F3F4F6");
  const [buttonBgColor, setButtonBgColor] = useState("#111111");
  const [buttonTextColor, setButtonTextColor] = useState("#FFFFFF");

  const [sortOrder, setSortOrder] = useState<number>(defaultSortOrder);
  const [isActive, setIsActive] = useState<boolean>(true);

  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingItem) {
      setTopText(editingItem.topText || "");
      setMainTitle(editingItem.mainTitle || "");
      setSubHeading(editingItem.subHeading || "");
      setButtonText(editingItem.buttonText || "");
      setRedirectPath(editingItem.redirectPath || "");
      setMediaType(editingItem.mediaType || "IMAGE");
      setMediaUrl(editingItem.mediaUrl || "");
      setTextAlign(editingItem.textAlign || "LEFT");

      setTopTextFontStyle(editingItem.topTextFontStyle || "sans");
      setTitleFontStyle(editingItem.titleFontStyle || "serif");
      setSubHeadingFontStyle(editingItem.subHeadingFontStyle || "serif");

      setTopTextFontSize(editingItem.topTextFontSize || "MD");
      setTitleFontSize(editingItem.titleFontSize || "LG");
      setSubHeadingFontSize(editingItem.subHeadingFontSize || "MD");

      setTopTextColor(editingItem.topTextColor || "#FFFFFF");
      setTitleColor(editingItem.titleColor || "#FFFFFF");
      setSubHeadingColor(editingItem.subHeadingColor || "#F3F4F6");
      setButtonBgColor(editingItem.buttonBgColor || "#111111");
      setButtonTextColor(editingItem.buttonTextColor || "#FFFFFF");

      setSortOrder(Number(editingItem.sortOrder ?? 0));
      setIsActive(Boolean(editingItem.isActive));
    } else {
      setTopText("");
      setMainTitle("");
      setSubHeading("");
      setButtonText("");
      setRedirectPath("");
      setMediaType("IMAGE");
      setMediaUrl("");
      setTextAlign("LEFT");

      setTopTextFontStyle("sans");
      setTitleFontStyle("serif");
      setSubHeadingFontStyle("serif");

      setTopTextFontSize("MD");
      setTitleFontSize("LG");
      setSubHeadingFontSize("MD");

      setTopTextColor("#FFFFFF");
      setTitleColor("#FFFFFF");
      setSubHeadingColor("#F3F4F6");
      setButtonBgColor("#111111");
      setButtonTextColor("#FFFFFF");

      setSortOrder(defaultSortOrder);
      setIsActive(true);
    }
  }, [editingItem, defaultSortOrder]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideoFile = file.type.startsWith("video/");
    const isImageFile = file.type.startsWith("image/");

    if (!isImageFile && !isVideoFile) {
      toast.error("Please select a valid image or video file.");
      e.target.value = "";
      return;
    }

    const maxBytes = isVideoFile ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      toast.error(
        `File exceeds maximum size (${isVideoFile ? "60MB for videos" : "10MB for images"}).`
      );
      e.target.value = "";
      return;
    }

    setIsUploadingMedia(true);
    try {
      const uploadedUrl = await productService.uploadFileToS3(file);
      setMediaType(isVideoFile ? "VIDEO" : "IMAGE");
      setMediaUrl(uploadedUrl);
      toast.success(`${isVideoFile ? "Video" : "Image"} uploaded to S3`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to upload media file";
      toast.error(msg);
    } finally {
      setIsUploadingMedia(false);
      e.target.value = "";
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!mainTitle.trim()) {
      toast.error("Main title is required.");
      return;
    }
    if (!mediaUrl.trim()) {
      toast.error("Please upload an image/video or provide a media URL.");
      return;
    }

    setIsSaving(true);
    try {
      await onSubmit({
        topText: topText.trim() || undefined,
        mainTitle: mainTitle.trim(),
        subHeading: subHeading.trim() || undefined,
        buttonText: buttonText.trim() || undefined,
        redirectPath: redirectPath.trim() || undefined,
        mediaType,
        mediaUrl: mediaUrl.trim(),
        textAlign,
        topTextFontStyle,
        titleFontStyle,
        subHeadingFontStyle,
        topTextFontSize,
        titleFontSize,
        subHeadingFontSize,
        topTextColor,
        titleColor,
        subHeadingColor,
        buttonBgColor,
        buttonTextColor,
        sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
        isActive,
      });

      if (!editingItem) {
        setTopText("");
        setMainTitle("");
        setSubHeading("");
        setButtonText("");
        setRedirectPath("");
        setMediaUrl("");
        setSortOrder(defaultSortOrder + 1);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const alignClasses = getCarouselAlignClasses(textAlign);

  const renderColorInput = (
    id: string,
    value: string,
    onChange: (val: string) => void
  ) => (
    <div className="flex items-center gap-2">
      <input
        id={id}
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-9 h-9 rounded-lg border border-gray-300 bg-white p-0.5 cursor-pointer shrink-0"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={20}
        className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-2.5 py-2 text-xs font-mono text-gray-900 outline-none"
      />
      <div className="hidden xl:flex items-center gap-1 shrink-0">
        {QUICK_COLOR_SWATCHES.map((swatch) => (
          <button
            key={swatch}
            type="button"
            onClick={() => onChange(swatch)}
            title={swatch}
            style={{ backgroundColor: swatch }}
            className="w-4 h-4 rounded-full border border-black/20 cursor-pointer"
          />
        ))}
      </div>
    </div>
  );

  return (
    <div className="rounded-3xl bg-white border border-gray-200/90 shadow-2xs p-6 sm:p-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">
            {editingItem ? `Edit Slide #${editingItem.id}` : "Add New Carousel Slide"}
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Customize top eyebrow text, main title, subheading, typography sizes &amp; colors, alignment, and media.
          </p>
        </div>

        {editingItem && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Cancel Edit</span>
          </button>
        )}
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Text Content */}
          <div className="lg:col-span-7 space-y-4">
            {/* Top Text (Optional) */}
            <div>
              <label
                htmlFor="carouselTopText"
                className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
              >
                Top Text <span className="text-gray-400 font-normal normal-case">(Optional eyebrow text)</span>
              </label>
              <textarea
                id="carouselTopText"
                rows={2}
                value={topText}
                onChange={(e) => setTopText(e.target.value)}
                placeholder={"ELEVATE YOUR STYLE WITH JEWELLERY\nFIT FOR YOUR UNIQUE TASTE"}
                maxLength={220}
                className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-4 py-2 text-sm text-gray-900 outline-none transition-colors"
              />
            </div>

            {/* Main Title */}
            <div>
              <label
                htmlFor="carouselMainTitle"
                className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
              >
                Main Title <span className="text-rose-600">*</span>
              </label>
              <input
                id="carouselMainTitle"
                type="text"
                value={mainTitle}
                onChange={(e) => setMainTitle(e.target.value)}
                placeholder="e.g., RUBY & RUE"
                maxLength={160}
                className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition-colors"
                required
              />
            </div>

            {/* Subheading */}
            <div>
              <label
                htmlFor="carouselSubHeading"
                className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
              >
                Subheading <span className="text-gray-400 font-normal normal-case">(Optional)</span>
              </label>
              <textarea
                id="carouselSubHeading"
                rows={3}
                value={subHeading}
                onChange={(e) => setSubHeading(e.target.value)}
                placeholder={"Elevate Your Look With Real Elegant High Quality Jewellery\nShop From The Beautiful Meynora Collection."}
                maxLength={500}
                className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-4 py-2 text-sm text-gray-900 outline-none transition-colors"
              />
            </div>

            {/* Button Text, Redirect Path & Text Alignment */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="carouselButtonText"
                  className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  Button Text
                </label>
                <input
                  id="carouselButtonText"
                  type="text"
                  value={buttonText}
                  onChange={(e) => setButtonText(e.target.value)}
                  placeholder="e.g., VIEW OUR COLLECTION"
                  maxLength={60}
                  className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="carouselRedirectPath"
                  className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  Redirect Path
                </label>
                <input
                  id="carouselRedirectPath"
                  type="text"
                  value={redirectPath}
                  onChange={(e) => setRedirectPath(e.target.value)}
                  placeholder="e.g., /store"
                  maxLength={500}
                  className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="carouselTextAlign"
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  {textAlign === "RIGHT" ? (
                    <AlignRight className="w-3.5 h-3.5 text-gray-600" />
                  ) : textAlign === "CENTER" ? (
                    <AlignCenter className="w-3.5 h-3.5 text-gray-600" />
                  ) : (
                    <AlignLeft className="w-3.5 h-3.5 text-gray-600" />
                  )}
                  <span>Alignment</span>
                </label>
                <select
                  id="carouselTextAlign"
                  value={textAlign}
                  onChange={(e) => setTextAlign(e.target.value as CarouselTextAlign)}
                  className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-3.5 py-2.5 text-sm font-medium text-gray-900 outline-none cursor-pointer"
                >
                  <option value="LEFT">Left Align</option>
                  <option value="CENTER">Center Align</option>
                  <option value="RIGHT">Right Align</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Column: Media & Button Colors */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Media Type
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setMediaType("IMAGE")}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-3 text-xs font-semibold transition-all cursor-pointer ${
                    mediaType === "IMAGE"
                      ? "bg-gray-900 text-white border-gray-900 shadow-2xs"
                      : "bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Image</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMediaType("VIDEO")}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 px-3 text-xs font-semibold transition-all cursor-pointer ${
                    mediaType === "VIDEO"
                      ? "bg-gray-900 text-white border-gray-900 shadow-2xs"
                      : "bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  <Film className="w-4 h-4" />
                  <span>Video</span>
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="carouselMediaUrl"
                  className="text-xs font-bold uppercase tracking-wider text-gray-700"
                >
                  Media URL <span className="text-rose-600">*</span>
                </label>

                <button
                  type="button"
                  disabled={isUploadingMedia}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-900 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isUploadingMedia ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>{isUploadingMedia ? "Uploading..." : "Upload to S3"}</span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </div>

              <input
                id="carouselMediaUrl"
                type="url"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder="https://... (or upload image/video to S3)"
                className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition-colors"
                required
              />
            </div>

            {/* Button Background & Text Colors */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label
                  htmlFor="buttonBgColor"
                  className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  Button Color
                </label>
                {renderColorInput("buttonBgColor", buttonBgColor, setButtonBgColor)}
              </div>

              <div>
                <label
                  htmlFor="buttonTextColor"
                  className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  Button Text Color
                </label>
                {renderColorInput("buttonTextColor", buttonTextColor, setButtonTextColor)}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <label
                  htmlFor="carouselSortOrder"
                  className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
                >
                  Sort Order
                </label>
                <input
                  id="carouselSortOrder"
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="w-full rounded-xl bg-gray-50 border border-gray-300 focus:border-gray-900 focus:bg-white px-4 py-2.5 text-sm text-gray-900 outline-none tabular-nums"
                />
              </div>

              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-2.5 rounded-xl bg-gray-50 border border-gray-300 px-3.5 py-2.5 text-xs font-semibold text-gray-800 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 accent-gray-900 cursor-pointer"
                  />
                  <span>Active on Home</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Typography Matrix: Font Style, Font Size, Font Color per Text Layer */}
        <div className="rounded-2xl bg-gray-50/80 border border-gray-200/80 p-4 sm:p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
            Typography &amp; Color Customization
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Top Text Controls */}
            <div className="rounded-2xl bg-white border border-gray-200/80 p-4 space-y-3">
              <p className="text-xs font-bold text-gray-900">1. Top Text</p>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Font Style
                  </label>
                  <select
                    value={topTextFontStyle}
                    onChange={(e) => setTopTextFontStyle(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 border border-gray-300 px-2.5 py-2 text-xs font-medium text-gray-900 outline-none cursor-pointer"
                  >
                    {CAROUSEL_FONT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Font Size
                  </label>
                  <select
                    value={topTextFontSize}
                    onChange={(e) => setTopTextFontSize(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 border border-gray-300 px-2.5 py-2 text-xs font-medium text-gray-900 outline-none cursor-pointer"
                  >
                    {CAROUSEL_SIZE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="topTextColor"
                  className="block text-[11px] font-semibold text-gray-500 mb-1"
                >
                  Font Color
                </label>
                {renderColorInput("topTextColor", topTextColor, setTopTextColor)}
              </div>
            </div>

            {/* Main Title Controls */}
            <div className="rounded-2xl bg-white border border-gray-200/80 p-4 space-y-3">
              <p className="text-xs font-bold text-gray-900">2. Main Title</p>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Font Style
                  </label>
                  <select
                    value={titleFontStyle}
                    onChange={(e) => setTitleFontStyle(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 border border-gray-300 px-2.5 py-2 text-xs font-medium text-gray-900 outline-none cursor-pointer"
                  >
                    {CAROUSEL_FONT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Font Size
                  </label>
                  <select
                    value={titleFontSize}
                    onChange={(e) => setTitleFontSize(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 border border-gray-300 px-2.5 py-2 text-xs font-medium text-gray-900 outline-none cursor-pointer"
                  >
                    {CAROUSEL_SIZE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="titleColor"
                  className="block text-[11px] font-semibold text-gray-500 mb-1"
                >
                  Font Color
                </label>
                {renderColorInput("titleColor", titleColor, setTitleColor)}
              </div>
            </div>

            {/* Subheading Controls */}
            <div className="rounded-2xl bg-white border border-gray-200/80 p-4 space-y-3">
              <p className="text-xs font-bold text-gray-900">3. Subheading</p>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Font Style
                  </label>
                  <select
                    value={subHeadingFontStyle}
                    onChange={(e) => setSubHeadingFontStyle(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 border border-gray-300 px-2.5 py-2 text-xs font-medium text-gray-900 outline-none cursor-pointer"
                  >
                    {CAROUSEL_FONT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                    Font Size
                  </label>
                  <select
                    value={subHeadingFontSize}
                    onChange={(e) => setSubHeadingFontSize(e.target.value)}
                    className="w-full rounded-xl bg-gray-50 border border-gray-300 px-2.5 py-2 text-xs font-medium text-gray-900 outline-none cursor-pointer"
                  >
                    {CAROUSEL_SIZE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="subHeadingColor"
                  className="block text-[11px] font-semibold text-gray-500 mb-1"
                >
                  Font Color
                </label>
                {renderColorInput(
                  "subHeadingColor",
                  subHeadingColor,
                  setSubHeadingColor
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Live Slide Preview */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-500">
            <Eye className="w-3.5 h-3.5" />
            <span>Live Full-Screen Preview ({textAlign})</span>
          </div>

          <div className="@container relative aspect-video w-full rounded-2xl overflow-hidden bg-neutral-900 border border-gray-200 flex items-center px-6 sm:px-14">
            {mediaUrl ? (
              mediaType === "VIDEO" ? (
                <video
                  src={mediaUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <img
                  src={mediaUrl}
                  alt={mainTitle || "Carousel preview"}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-stone-800 via-neutral-800 to-stone-900" />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/25 to-black/15" />

            <div className={`relative z-10 w-full flex flex-col gap-3 ${alignClasses.container}`}>
              {topText.trim() && (
                <p
                  style={{ color: topTextColor }}
                  className={`uppercase whitespace-pre-line leading-relaxed drop-shadow-xs ${getCarouselFontClass(
                    topTextFontStyle
                  )} ${getTopTextSizeClass(topTextFontSize)} ${alignClasses.text}`}
                >
                  {topText.trim()}
                </p>
              )}

              <h3
                style={{ color: titleColor }}
                className={`leading-[1.08] drop-shadow-sm ${getCarouselFontClass(
                  titleFontStyle
                )} ${getTitleSizeClass(titleFontSize)} ${alignClasses.text}`}
              >
                {mainTitle.trim() || "RUBY & RUE"}
              </h3>

              {subHeading.trim() && (
                <p
                  style={{ color: subHeadingColor }}
                  className={`whitespace-pre-line leading-relaxed drop-shadow-xs ${getCarouselFontClass(
                    subHeadingFontStyle
                  )} ${getSubHeadingSizeClass(subHeadingFontSize)} ${alignClasses.text}`}
                >
                  {subHeading.trim()}
                </p>
              )}

              {buttonText.trim() && (
                <div className={`pt-2 flex ${alignClasses.buttons}`}>
                  <span
                    style={{
                      backgroundColor: buttonBgColor,
                      color: buttonTextColor,
                    }}
                    className="inline-flex items-center gap-2.5 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-widest shadow-md"
                  >
                    <span>{buttonText.trim()}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-85" />
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit Footer */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving || isUploadingMedia}
            className="inline-flex items-center gap-2 rounded-xl bg-gray-900 hover:bg-black disabled:opacity-50 text-white font-semibold text-sm px-6 py-3 transition-colors cursor-pointer"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>
              {isSaving
                ? "Saving..."
                : editingItem
                  ? "Update Carousel Slide"
                  : "Save Carousel Slide"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};