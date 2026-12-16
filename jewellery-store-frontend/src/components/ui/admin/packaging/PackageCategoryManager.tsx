'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { packageCategoryService } from '@/services/packageCategoryService';
import { productService } from '@/services/productService';
import {
  PackageCategoryReqDto,
  PackageCategoryResDto,
  ForUnderPackage,
} from '@/types/packageCategory';
import { PackageCategoryFormCard } from './PackageCategoryFormCard';
import { PackageCategoryListSection } from './PackageCategoryListSection';
import { OptionDraft } from './PackageOptionEditorCard';

const makeOptionDraft = (partial?: Partial<OptionDraft>): OptionDraft => ({
  localKey: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  name: '',
  price: '',
  ...partial,
});

export const PackageCategoryManager: React.FC = () => {
  const [categories, setCategories] = useState<PackageCategoryResDto[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(true);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [forUnderPackage, setForUnderPackage] = useState<ForUnderPackage | ''>('');
  const [options, setOptions] = useState<OptionDraft[]>([makeOptionDraft()]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadCategories = useCallback(async () => {
    setIsLoadingList(true);
    try {
      const data = await packageCategoryService.getAll();
      setCategories(data);
    } catch (error) {
      console.error('Failed to load package categories', error);
      toast.error('Failed to load package categories.');
    } finally {
      setIsLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setForUnderPackage('');
    setOptions([makeOptionDraft()]);
  };

  const handleAddOption = () => {
    setOptions((prev) => [...prev, makeOptionDraft()]);
  };

  const handleOptionChange = (localKey: string, updated: Partial<OptionDraft>) => {
    setOptions((prev) =>
      prev.map((opt) => (opt.localKey === localKey ? { ...opt, ...updated } : opt))
    );
  };

  const handleRemoveOption = (localKey: string) => {
    setOptions((prev) => (prev.length > 1 ? prev.filter((o) => o.localKey !== localKey) : prev));
  };

  const handleEditCategory = (cat: PackageCategoryResDto) => {
    setEditingId(cat.id);
    setTitle(cat.title);
    setForUnderPackage(cat.forUnder);
    setOptions(
      cat.options.length > 0
        ? cat.options.map((opt) =>
            makeOptionDraft({
              id: opt.id,
              name: opt.name,
              price: opt.price != null ? String(opt.price) : '',
              imageUrl: opt.imageUrl ?? undefined,
            })
          )
        : [makeOptionDraft()]
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickAddOption = (cat: PackageCategoryResDto) => {
    setEditingId(cat.id);
    setTitle(cat.title);
    setForUnderPackage(cat.forUnder);
    setOptions([
      ...cat.options.map((opt) =>
        makeOptionDraft({
          id: opt.id,
          name: opt.name,
          price: opt.price != null ? String(opt.price) : '',
          imageUrl: opt.imageUrl ?? undefined,
        })
      ),
      makeOptionDraft(),
    ]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteCategory = async (id: number, catTitle: string) => {
    if (!window.confirm(`Delete package category "${catTitle}"?`)) return;
    try {
      await packageCategoryService.delete(id);
      toast.success('Package category deleted.');
      if (editingId === id) {
        resetForm();
      }
      await loadCategories();
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Failed to delete package category.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Please enter a category title.');
      return;
    }
    if (!forUnderPackage) {
      toast.error('Please select a target audience.');
      return;
    }

    for (let i = 0; i < options.length; i++) {
      const opt = options[i];
      if (!opt.name.trim()) {
        toast.error(`Please enter a name for Package option ${String(i + 1).padStart(2, '0')}.`);
        return;
      }
      if (opt.price !== '' && Number(opt.price) < 0) {
        toast.error(`Price cannot be negative for Package option ${String(i + 1).padStart(2, '0')}.`);
        return;
      }
    }

    setIsSubmitting(true);
    const toastId = toast.loading(
      editingId ? 'Updating package category...' : 'Creating package category...'
    );

    try {
      const formattedOptions = [];
      for (const opt of options) {
        let finalImageUrl: string | undefined = opt.imageUrl ?? undefined;
        if (opt.file) {
          finalImageUrl = await productService.uploadFileToS3(opt.file);
        }
        formattedOptions.push({
          id: opt.id,
          name: opt.name.trim(),
          imageUrl: finalImageUrl,
          price: opt.price !== '' ? Number(opt.price) : 0,
        });
      }

      const payload: PackageCategoryReqDto = {
        title: title.trim(),
        forUnder: forUnderPackage,
        options: formattedOptions,
      };

      if (editingId) {
        await packageCategoryService.update(editingId, payload);
        toast.success('Package category updated!', { id: toastId });
      } else {
        await packageCategoryService.create(payload);
        toast.success('Package category created!', { id: toastId });
      }

      resetForm();
      await loadCategories();
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Failed to save package category.', {
        id: toastId,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-8 space-y-10">
      <PackageCategoryFormCard
        title={title}
        forUnder={forUnderPackage}
        options={options}
        isEditing={editingId !== null}
        isSubmitting={isSubmitting}
        onTitleChange={setTitle}
        onForUnderPackageChange={setForUnderPackage}
        onAddOption={handleAddOption}
        onOptionChange={handleOptionChange}
        onRemoveOption={handleRemoveOption}
        onCancelEdit={resetForm}
        onSubmit={handleSubmit}
      />

      <PackageCategoryListSection
        categories={categories}
        isLoading={isLoadingList}
        onEditCategory={handleEditCategory}
        onDeleteCategory={handleDeleteCategory}
        onQuickAddOption={handleQuickAddOption}
      />
    </div>
  );
};