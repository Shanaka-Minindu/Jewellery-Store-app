'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { PackageCategoryResDto } from '@/types/packageCategory';

interface PackageCategoryListSectionProps {
  categories: PackageCategoryResDto[];
  isLoading: boolean;
  onEditCategory: (category: PackageCategoryResDto) => void;
  onDeleteCategory: (id: number, title: string) => void;
  onQuickAddOption: (category: PackageCategoryResDto) => void;
}

const formatGenderLabel = (forUnder: PackageCategoryResDto['forUnder']) => {
  if (forUnder === 'MALE') return 'Male';
  if (forUnder === 'FEMALE') return 'Female';
  return 'Unisex';
};

export const PackageCategoryListSection: React.FC<PackageCategoryListSectionProps> = ({
  categories,
  isLoading,
  onEditCategory,
  onDeleteCategory,
  onQuickAddOption,
}) => {
  const [expandedIds, setExpandedIds] = useState<number[]>([]);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-gray-900">Categories</h2>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-14 rounded-2xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="p-8 text-center text-sm text-gray-400 border border-dashed border-gray-200 rounded-2xl bg-gray-50">
          No package categories created yet.
        </div>
      ) : (
        <div className="space-y-3">
          {categories.map((cat) => {
            const isExpanded = expandedIds.includes(cat.id);
            const imageCount = cat.options.filter((o) => Boolean(o.imageUrl)).length;

            return (
              <div key={cat.id} className="flex items-start gap-3">
                <div
                  className={`flex-1 border rounded-2xl bg-white transition-all overflow-hidden ${
                    isExpanded ? 'border-gray-300 shadow-2xs' : 'border-gray-200'
                  }`}
                >
                  <div
                    onClick={() => toggleExpand(cat.id)}
                    className="grid grid-cols-12 items-center px-5 py-3.5 text-sm cursor-pointer hover:bg-gray-50/70"
                  >
                    <span className="col-span-5 font-medium text-gray-900 truncate">
                      {cat.title}
                    </span>
                    <span className="col-span-2 text-center text-xs font-semibold text-gray-800">
                      {formatGenderLabel(cat.forUnder)}
                    </span>
                    <span className="col-span-2 text-center text-xs font-semibold text-gray-800">
                      {cat.productCount} Products
                    </span>
                    <span className="col-span-2 text-center text-xs font-semibold text-gray-800">
                      {imageCount} images
                    </span>
                    <span className="col-span-1 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditCategory(cat);
                        }}
                        className="p-1 text-gray-500 hover:text-black cursor-pointer"
                        title="Edit category"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-gray-700" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-700" />
                      )}
                    </span>
                  </div>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-2 border-t border-gray-100 space-y-5">
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                        {cat.options.map((opt, i) => (
                          <div key={opt.id ?? i} className="space-y-1.5">
                            <div className="aspect-square rounded-xl border border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center p-2">
                              {opt.imageUrl ? (
                                <img
                                  src={opt.imageUrl}
                                  alt={opt.name}
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <span className="text-[11px] text-gray-400">No image</span>
                              )}
                            </div>
                            <p className="text-xs text-center text-gray-700 truncate">
                              {opt.name || `Img ${i + 1}`}
                            </p>
                            <p className="text-[11px] text-center font-medium text-gray-500">
                              LKR {Number(opt.price || 0).toFixed(2)}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => onQuickAddOption(cat)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-black hover:bg-gray-800 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add new
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat.id, cat.title)}
                  className="mt-3.5 p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                  title="Delete category"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};