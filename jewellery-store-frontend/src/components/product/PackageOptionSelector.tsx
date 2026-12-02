"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { ChevronRight, Image as ImageIcon } from "lucide-react";
import { SelectedPackageInfo } from "@/types/product";
import { PackageCategoryResDto, PackageOptionItem } from "@/types/packageCategory";

export interface FlattenedPackageOption extends SelectedPackageInfo {
  key: string;
}

export const buildPackageOptionsList = (
  packageCategories?: PackageCategoryResDto[]
): FlattenedPackageOption[] => {
  const defaultOpt: FlattenedPackageOption = {
    key: "default",
    isDefault: true,
    packageName: "Default",
    packagePrice: 0,
  };

  if (!packageCategories || packageCategories.length === 0) {
    return [defaultOpt];
  }

  const customOpts: FlattenedPackageOption[] = [];
  for (const cat of packageCategories) {
    for (const opt of cat.options || []) {
      customOpts.push({
        key: `${cat.id}-${opt.id ?? opt.name}`,
        isDefault: false,
        packageCategoryId: cat.id,
        packageCategoryTitle: cat.title,
        packageOptionId: opt.id,
        packageName: opt.name,
        packagePrice: Number(opt.price || 0),
        packageImage: opt.imageUrl,
      });
    }
  }

  return customOpts.length > 0 ? [defaultOpt, ...customOpts] : [defaultOpt];
};

interface PackageOptionSelectorProps {
  options: FlattenedPackageOption[];
  selectedKey: string;
  onSelect: (option: FlattenedPackageOption) => void;
}

export const PackageOptionSelector: React.FC<PackageOptionSelectorProps> = ({
  options,
  selectedKey,
  onSelect,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Only render UI if there are actual package options beyond Default
  const hasCustomOptions = options.some((o) => !o.isDefault);
  if (!hasCustomOptions) return null;

  const selectedOption = options.find((o) => o.key === selectedKey) || options[0];

  const handleScrollRight = () => {
    scrollRef.current?.scrollBy({ left: 220, behavior: "smooth" });
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
          Package options:{" "}
          <span className="font-normal text-gray-900 normal-case">
            {selectedOption.packageName}
            {selectedOption.packageCategoryTitle
              ? ` (${selectedOption.packageCategoryTitle})`
              : ""}
          </span>
        </label>
      </div>

      <div className="relative flex items-center gap-2 pl-1">
        <div
          ref={scrollRef}
          className="flex items-start gap-3 overflow-x-auto no-scrollbar py-1 pl-1"
        >
          {options.map((opt) => {
            const isSelected = opt.key === selectedOption.key;
            const isFree = Number(opt.packagePrice || 0) <= 0;

            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onSelect(opt)}
                className="group flex flex-col items-center shrink-0 w-20 cursor-pointer focus:outline-none"
              >
                <div
                  className={`relative w-20  h-20 rounded-xl border-2 overflow-hidden transition-all flex flex-col items-center justify-center ${
                    isSelected
                      ? "border-black ring-1 ring-black bg-white"
                      : "border-gray-200 bg-gray-50 hover:border-gray-400"
                  }`}
                >
                  {/* Price or FREE badge */}
                  <span
                    className={`absolute top-1.5 right-1.5 z-10 text-[9px] font-bold px-1.5 py-0.5 rounded-md shadow-2xs ${
                      isFree
                        ? "bg-emerald-600 text-white"
                        : "bg-black/80 text-white"
                    }`}
                  >
                    {isFree
                      ? "FREE"
                      : `+Rs ${Number(opt.packagePrice).toLocaleString("en-US", {
                          maximumFractionDigits: 0,
                        })}`}
                  </span>

                  {opt.isDefault ? (
                    <div className="flex flex-col items-center justify-center text-gray-800 px-1 pt-2">
                      <ImageIcon className="w-7 h-7 stroke-[1.75]" />
                      <span className="text-[8px] font-extrabold tracking-tight uppercase mt-1 leading-tight text-center">
                        DEFAULT Package
                      </span>
                    </div>
                  ) : opt.packageImage ? (
                    <div className="relative w-full h-full">
                      <Image
                        src={opt.packageImage}
                        alt={opt.packageName}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-500 px-1 pt-2">
                      <ImageIcon className="w-6 h-6" />
                      <span className="text-[9px] font-medium mt-1 truncate max-w-full">
                        {opt.packageName}
                      </span>
                    </div>
                  )}
                </div>

                <span
                  className={`mt-1.5 text-[11px] truncate max-w-full ${
                    isSelected ? "font-semibold text-gray-900" : "font-normal text-gray-500"
                  }`}
                >
                  {opt.packageName}
                </span>
              </button>
            );
          })}
        </div>

        {options.length > 4 && (
          <button
            type="button"
            onClick={handleScrollRight}
            aria-label="Scroll package options"
            className="shrink-0 p-1.5 rounded-full hover:bg-gray-100 text-gray-700 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};