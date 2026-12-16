'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import { ForUnderPackage } from '@/types/packageCategory';
import { OptionDraft, PackageOptionEditorCard } from './PackageOptionEditorCard';

interface PackageCategoryFormCardProps {
  title: string;
  forUnder: ForUnderPackage | '';
  options: OptionDraft[];
  isEditing: boolean;
  isSubmitting: boolean;
  onTitleChange: (val: string) => void;
  onForUnderPackageChange: (val: ForUnderPackage) => void;
  onAddOption: () => void;
  onOptionChange: (localKey: string, updated: Partial<OptionDraft>) => void;
  onRemoveOption: (localKey: string) => void;
  onCancelEdit: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const PackageCategoryFormCard: React.FC<PackageCategoryFormCardProps> = ({
  title,
  forUnder,
  options,
  isEditing,
  isSubmitting,
  onTitleChange,
  onForUnderPackageChange,
  onAddOption,
  onOptionChange,
  onRemoveOption,
  onCancelEdit,
  onSubmit,
}) => {
  return (
    <form
      onSubmit={onSubmit}
      className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">
          {isEditing ? 'Update Package Category' : 'Create Package Category'}
        </h2>
        {isEditing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-xs font-medium text-gray-600 hover:text-black underline cursor-pointer"
          >
            Cancel Edit
          </button>
        )}
      </div>

      <div className="space-y-4 max-w-xl">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">
            Category Title :
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="e.g. Cartoon collection"
            className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-xl outline-none focus:border-black"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">Package For :</label>
          <select
            value={forUnder}
            onChange={(e) => onForUnderPackageChange(e.target.value as ForUnderPackage )}
            className="w-full px-4 py-2.5 text-sm bg-white border border-gray-300 rounded-xl outline-none focus:border-black cursor-pointer"
          >
            <option value="" disabled>
              Select Package For...
            </option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="UNISEX">Unisex</option>
            <option value="GIFTS">Gifts</option>
          </select>
        </div>
      </div>

      <div className="border border-gray-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">Package Options</h3>
          <button
            type="button"
            onClick={onAddOption}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-black hover:bg-gray-800 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add new
          </button>
        </div>

        <div className="space-y-4">
          {options.map((opt, idx) => (
            <PackageOptionEditorCard
              key={opt.localKey}
              index={idx}
              option={opt}
              canRemove={options.length > 1}
              onChange={onOptionChange}
              onRemove={onRemoveOption}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 bg-black hover:bg-gray-800 text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting
            ? 'Saving...'
            : isEditing
              ? 'Update Category'
              : 'Create Category'}
        </button>
      </div>
    </form>
  );
};