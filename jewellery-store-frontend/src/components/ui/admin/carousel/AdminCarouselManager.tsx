"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { carouselService } from "@/services/carouselService";
import { CarouselItem, CarouselItemPayload } from "@/types/carousel";
import { CarouselItemForm } from "./CarouselItemForm";

export const AdminCarouselManager: React.FC = () => {
  const [items, setItems] = useState<CarouselItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<CarouselItem | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadItems = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await carouselService.getAdminCarouselItems();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load carousel items";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleSave = async (payload: CarouselItemPayload) => {
    try {
      if (editingItem) {
        const updated = await carouselService.updateCarouselItem(editingItem.id, payload);
        setItems((prev) =>
          prev
            .map((it) => (it.id === editingItem.id ? updated : it))
            .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
        );
        setEditingItem(null);
        toast.success("Carousel slide updated");
      } else {
        const created = await carouselService.createCarouselItem(payload);
        setItems((prev) =>
          [...prev, created].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
        );
        toast.success("Carousel slide added");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save carousel slide";
      toast.error(msg);
      throw err;
    }
  };

  const handleToggleActive = async (item: CarouselItem) => {
    setBusyId(item.id);
    try {
      const updated = await carouselService.updateCarouselItem(item.id, {
        topText: item.topText || undefined,
        mainTitle: item.mainTitle,
        subHeading: item.subHeading || undefined,
        buttonText: item.buttonText || undefined,
        redirectPath: item.redirectPath || undefined,
        mediaType: item.mediaType,
        mediaUrl: item.mediaUrl,
        textAlign: item.textAlign,
        topTextFontStyle: item.topTextFontStyle,
        titleFontStyle: item.titleFontStyle,
        subHeadingFontStyle: item.subHeadingFontStyle,
        topTextFontSize: item.topTextFontSize,
        titleFontSize: item.titleFontSize,
        subHeadingFontSize: item.subHeadingFontSize,
        topTextColor: item.topTextColor,
        titleColor: item.titleColor,
        subHeadingColor: item.subHeadingColor,
        buttonBgColor: item.buttonBgColor,
        buttonTextColor: item.buttonTextColor,
        sortOrder: item.sortOrder,
        isActive: !item.isActive,
      });
      setItems((prev) => prev.map((it) => (it.id === item.id ? updated : it)));
      toast.success(
        updated.isActive ? "Slide activated on home page" : "Slide hidden from home page"
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to toggle slide status";
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: CarouselItem) => {
    const file = item.mediaType === "VIDEO" ? "video" : "image";
    if (!window.confirm(`Delete the slide "${item.mainTitle}" and its ${file}? This can't be undone.`)) {
      return;
    }
    setBusyId(item.id);
    try {
      await carouselService.deleteCarouselItem(item.id);
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      if (editingItem?.id === item.id) {
        setEditingItem(null);
      }
      toast.success("Carousel slide deleted");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to delete carousel slide";
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  };

  const nextSortOrder =
    items.length > 0 ? Math.max(...items.map((i) => Number(i.sortOrder || 0))) + 1 : 0;

  return (
    <div className="min-h-screen bg-gray-50/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Main Carousel Manager
            </h1>
            <p className="text-xs sm:text-sm text-gray-500">
              Add, edit, align, and order slides shown in the storefront hero carousel.
            </p>
          </div>

          <button
            type="button"
            onClick={loadItems}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-800 shadow-2xs transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Add / Edit Slide Form */}
        <CarouselItemForm
          editingItem={editingItem}
          defaultSortOrder={nextSortOrder}
          onSubmit={handleSave}
          onCancelEdit={() => setEditingItem(null)}
        />

        {/* Existing Slides List */}
        <section className="rounded-3xl bg-white border border-gray-200/90 shadow-2xs p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-gray-900">
              Configured Slides ({items.length})
            </h2>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 2 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-24 rounded-2xl bg-gray-100 animate-pulse border border-gray-200/70"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl bg-gray-50 border border-gray-200/80 p-8 text-center text-sm text-gray-500">
              No carousel slides yet. Create your first slide above.
            </div>
          ) : (
            <div className="space-y-3.5">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-gray-50/70 hover:bg-gray-50 border border-gray-200/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-24 h-16 rounded-xl overflow-hidden bg-neutral-900 border border-gray-200 shrink-0 flex items-center justify-center">
                      {item.mediaType === "VIDEO" ? (
                        <video
                          src={item.mediaUrl}
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={item.mediaUrl}
                          alt={item.mainTitle}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-gray-500 tabular-nums">
                          #{item.sortOrder}
                        </span>
                        <h3 className="text-sm font-bold text-gray-900 truncate">
                          {item.mainTitle}
                        </h3>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            item.isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-gray-200 text-gray-600"
                          }`}
                        >
                          {item.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>

                      {item.subHeading && (
                        <p className="text-xs text-gray-600 truncate">{item.subHeading}</p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                        <span className="inline-flex items-center gap-1 bg-white border border-gray-200 rounded-md px-2 py-0.5 font-medium text-gray-700">
                          {item.mediaType === "VIDEO" ? (
                            <Film className="w-3 h-3" />
                          ) : (
                            <ImageIcon className="w-3 h-3" />
                          )}
                          {item.mediaType}
                        </span>
                        <span>Align: {item.textAlign}</span>
                        <span>•</span>
                        <span>Title: {item.titleFontStyle}</span>
                        <span>•</span>
                        <span>Sub: {item.subHeadingFontStyle}</span>
                        {item.buttonText && (
                          <>
                            <span>•</span>
                            <span>
                              CTA: &ldquo;{item.buttonText}&rdquo; → {item.redirectPath || "/"}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleToggleActive(item)}
                      title={item.isActive ? "Hide slide" : "Show slide"}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {item.isActive ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span className="hidden md:inline">Hide</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span className="hidden md:inline">Show</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => {
                        setEditingItem(item);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-900 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDelete(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};