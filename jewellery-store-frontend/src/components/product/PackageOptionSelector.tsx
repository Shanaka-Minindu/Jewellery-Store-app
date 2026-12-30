"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { Tooltip } from "@base-ui/react/tooltip";
import { Check, ChevronLeft, ChevronRight, Package } from "lucide-react";
import { SelectedPackageInfo } from "@/types/product";
import { PackageCategoryResDto } from "@/types/packageCategory";

export interface FlattenedPackageOption extends SelectedPackageInfo {
  key: string;
}

export const buildPackageOptionsList = (
  packageCategories?: PackageCategoryResDto[]
): FlattenedPackageOption[] => {
  const defaultOpt: FlattenedPackageOption = {
    key: "default",
    isDefault: true,
    optionName: "Default",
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
        optionName: opt.name,
        packagePrice: Number(opt.price || 0),
        imageUrl: opt.imageUrl,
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

  const scroll = (direction: 1 | -1) =>
    scrollRef.current?.scrollBy({ left: direction * 240, behavior: "smooth" });

  return (
    <div className="space-y-2.5">
      <p className="text-xs font-bold uppercase tracking-wider text-gray-700">
        Package options:{" "}
        <span className="font-normal text-gray-900 normal-case">
          {selectedOption.optionName}
          {selectedOption.packageCategoryTitle ? ` (${selectedOption.packageCategoryTitle})` : ""}
        </span>
      </p>

      <div className="flex items-center gap-1">
        {options.length > 4 && <ScrollButton direction={-1} onScroll={scroll} />}

        {/* Without a delay, the large view follows the mouse from one option to the next */}
        <Tooltip.Provider delay={0} closeDelay={0}>
          <div
            ref={scrollRef}
            role="group"
            aria-label="Package options"
            className="flex min-w-0 items-start gap-3 overflow-x-auto no-scrollbar snap-x p-1.5"
          >
            {options.map((opt) => (
              <PackageOptionCard
                key={opt.key}
                option={opt}
                isSelected={opt.key === selectedOption.key}
                onSelect={() => onSelect(opt)}
              />
            ))}
          </div>
        </Tooltip.Provider>

        {options.length > 4 && <ScrollButton direction={1} onScroll={scroll} />}
      </div>
    </div>
  );
};

const formatPackagePrice = (price?: number) =>
  Number(price || 0) > 0
    ? `+ Rs ${Number(price).toLocaleString("en-US", { maximumFractionDigits: 2 })}`
    : "Free";

const PackagePicture: React.FC<{ option: FlattenedPackageOption; iconClassName: string }> = ({
  option,
  iconClassName,
}) =>
  option.imageUrl ? (
    <Image src={option.imageUrl} alt="" fill unoptimized className="object-cover" />
  ) : (
    <Package className={`${iconClassName} stroke-[1.5] text-gray-500`} />
  );

interface PackageOptionCardProps {
  option: FlattenedPackageOption;
  isSelected: boolean;
  onSelect: () => void;
}

// Touch screens can't hover, so they get larger cards instead of the pop-up view
const PackageOptionCard: React.FC<PackageOptionCardProps> = ({ option, isSelected, onSelect }) => {
  const price = formatPackagePrice(option.packagePrice);

  return (
    <Tooltip.Root disableHoverablePopup>
      <Tooltip.Trigger
        render={<button type="button" aria-pressed={isSelected} onClick={onSelect} />}
        closeOnClick={false}
        className="group w-36 pointer-fine:w-24 shrink-0 snap-start cursor-pointer text-left outline-none"
      >
        <span
          className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border-2 bg-gray-50 transition-transform duration-200 pointer-fine:group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-black group-focus-visible:ring-offset-2 ${
            isSelected ? "border-black" : "border-gray-200 group-hover:border-gray-400"
          }`}
        >
          <PackagePicture option={option} iconClassName="h-9 w-9" />
          {isSelected && (
            <span className="absolute bottom-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black text-white">
              <Check className="h-3 w-3 stroke-[3]" />
            </span>
          )}
        </span>
        <span
          className={`mt-2 line-clamp-2 text-sm pointer-fine:text-xs leading-snug text-gray-900 ${
            isSelected ? "font-semibold" : ""
          }`}
        >
          {option.optionName}
        </span>
        <span className="mt-0.5 block text-sm pointer-fine:text-xs text-gray-600 tabular-nums">
          {price}
        </span>
      </Tooltip.Trigger>

      <Tooltip.Portal>
        <Tooltip.Positioner side="top" sideOffset={10} collisionPadding={12} className="z-50">
          <Tooltip.Popup className="w-64 origin-(--transform-origin) overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl transition duration-150 data-ending-style:opacity-0 data-instant:duration-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            <div className="relative flex aspect-square w-full items-center justify-center bg-gray-50">
              <PackagePicture option={option} iconClassName="h-20 w-20" />
            </div>
            <div className="flex items-start justify-between gap-3 p-3.5">
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-snug text-gray-900 break-words">
                  {option.optionName}
                </p>
                {option.packageCategoryTitle && (
                  <p className="text-xs text-gray-500">{option.packageCategoryTitle}</p>
                )}
              </div>
              <p className="shrink-0 text-sm font-medium text-gray-900 tabular-nums">{price}</p>
            </div>
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
};

interface ScrollButtonProps {
  direction: 1 | -1;
  onScroll: (direction: 1 | -1) => void;
}

const ScrollButton: React.FC<ScrollButtonProps> = ({ direction, onScroll }) => {
  const Icon = direction === 1 ? ChevronRight : ChevronLeft;
  return (
    <button
      type="button"
      onClick={() => onScroll(direction)}
      aria-label={direction === 1 ? "Next package options" : "Previous package options"}
      className="hidden pointer-fine:block shrink-0 rounded-full p-1.5 text-gray-700 hover:bg-gray-100 cursor-pointer"
    >
      <Icon className="h-5 w-5" />
    </button>
  );
};
