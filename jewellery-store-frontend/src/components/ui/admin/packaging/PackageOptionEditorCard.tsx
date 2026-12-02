'use client';

import React from 'react';
import { Trash2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

export interface OptionDraft {
  localKey: string;
  id?: number;
  name: string;
  price: string;
  imageUrl?: string;
  file?: File;
  preview?: string;
}

interface PackageOptionEditorCardProps {
  index: number;
  option: OptionDraft;
  canRemove: boolean;
  onChange: (localKey: string, updated: Partial<OptionDraft>) => void;
  onRemove: (localKey: string) => void;
}

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export const PackageOptionEditorCard: React.FC<PackageOptionEditorCardProps> = ({
  index,
  option,
  canRemove,
  onChange,
  onRemove,
}) => {
  const displayPreview = option.preview || option.imageUrl;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_SIZE_BYTES) {
      toast.error('Maximum file size is 5MB.');
      return;
    }

    onChange(option.localKey, {
      file,
      preview: URL.createObjectURL(file),
    });
  };

  const handleClearImage = () => {
    onChange(option.localKey, {
      file: undefined,
      preview: undefined,
      imageUrl: undefined,
    });
  };

  const optionLabel = String(index + 1).padStart(2, '0');

  return (
    <div className="border border-gray-200 rounded-2xl p-5 bg-white space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold underline underline-offset-4 text-gray-900">
          Package option {optionLabel}
        </span>
        {canRemove && (
          <button
            type="button"
            onClick={() => onRemove(option.localKey)}
            className="text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
            title="Remove package option"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-6 space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">Name :</label>
            <input
              type="text"
              value={option.name}
              onChange={(e) => onChange(option.localKey, { name: e.target.value })}
              placeholder="e.g. Velvet Gift Box"
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">Price (LKR) :</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={option.price}
              onChange={(e) => onChange(option.localKey, { price: e.target.value })}
              placeholder="0.00"
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="md:col-span-6">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-gray-700">Package Image :</span>
            {displayPreview && (
              <button
                type="button"
                onClick={handleClearImage}
                className="text-xs text-red-500 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Remove image
              </button>
            )}
          </div>

          {displayPreview ? (
            <div className="relative h-28 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 flex items-center justify-center">
              <img
                src={displayPreview}
                alt={option.name || `Option ${optionLabel}`}
                className="h-full w-full object-contain p-2"
              />
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center h-28 border border-dashed border-sky-200 bg-sky-50/50 hover:bg-sky-50 rounded-xl cursor-pointer transition-colors px-3 text-center">
              <Upload className="w-5 h-5 text-sky-500 mb-1" />
              <span className="text-xs font-medium text-sky-600">
                Click To Upload{' '}
                <span className="text-gray-500 font-normal">or drag and drop</span>
              </span>
              <span className="text-[11px] text-gray-400 mt-0.5">
                Maximum file size for this demo: 5MB
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>
    </div>
  );
};