"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ImageOff, Loader2, Search, X } from "lucide-react";
import apiClient from "@/lib/axios";

export interface SearchedProduct {
  id: number;
  title: string;
  productFor?: string;
  imageUrl?: string | null;
  price?: number | null;
  hidePrice?: boolean;
}

interface ProductSearchProps {
  onSelectProduct?: () => void;
}

const formatRsPrice = (price?: number | null) =>
  `Rs ${Number(price ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function renderHighlightedTitle(title: string, query: string) {
  const trimmed = query.trim();
  if (!trimmed) return <span>{title}</span>;

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "ig");
  const parts = title.split(regex);

  return (
    <span>
      {parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={idx}
            className="bg-gray-100 text-gray-950 font-bold rounded-[2px] px-0.5 not-italic"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </span>
  );
}

export const ProductSearch: React.FC<ProductSearchProps> = ({ onSelectProduct }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchedProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);

  const showDropdown = isExpanded && query.trim().length > 0;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsExpanded(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    const timer = window.setTimeout(async () => {
        try {
            const res = await apiClient.get("/products/search", {
              params: { q: trimmed },
            });
            const rawList = Array.isArray(res.data)
              ? res.data
              : Array.isArray(res.data?.content)
                ? res.data.content
                : Array.isArray(res.data?.products)
                  ? res.data.products
                  : [];
    
            const titleMatches = rawList.filter(
              (item: SearchedProduct) =>
                typeof item?.title === "string" &&
                item.title.toLowerCase().includes(trimmed.toLowerCase())
            );
    
            if (!cancelled) {
              setResults(titleMatches);
            }
          } catch {
            if (!cancelled) {
              setResults([]);
            }
          } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const sortedResults = useMemo(() => results.slice(0, 8), [results]);

  const handleOpen = () => {
    setIsExpanded(true);
    inputRef.current?.focus();
  };

  const handleClose = () => {
    setQuery("");
    setIsExpanded(false);
    openButtonRef.current?.focus();
  };

  const handleResultClick = () => {
    setIsExpanded(false);
    setQuery("");
    onSelectProduct?.();
  };

  return (
    <div
      ref={containerRef}
      onBlur={(e) => {
        // relatedTarget is null when the click lands on something that cannot take focus
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) {
          setIsExpanded(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && isExpanded) handleClose();
      }}
      // Below lg the open search covers the whole bar, so it is positioned against the bar
      className="flex items-center min-w-10 h-10 lg:relative"
    >
      <div
        className={`flex items-center rounded-full border ${
          isExpanded
            ? "max-lg:absolute max-lg:inset-x-4 max-lg:z-10 h-11 lg:h-10 lg:w-64 xl:w-80 pl-3.5 pr-1 border-gray-900 bg-white shadow-xs"
            : "w-10 h-10 justify-center border-gray-200 hover:border-gray-400 hover:bg-gray-50 transition-colors"
        }`}
      >
        <button
          ref={openButtonRef}
          type="button"
          onClick={handleOpen}
          aria-label="Search products"
          aria-expanded={isExpanded}
          className={`text-gray-800 hover:text-black flex items-center justify-center shrink-0 cursor-pointer ${
            isExpanded ? "" : "w-full h-full rounded-full"
          }`}
        >
          <Search className="w-4 h-4 stroke-[2]" />
        </button>

        <input
          ref={inputRef}
          type="text"
          value={query}
          tabIndex={isExpanded ? 0 : -1}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products"
          aria-label="Search products by title"
          className={`bg-transparent text-base lg:text-sm text-gray-900 placeholder:text-gray-500 outline-none ${
            isExpanded ? "w-full min-w-0 ml-2.5" : "w-0 opacity-0 pointer-events-none"
          }`}
        />

        {isExpanded && (
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close search"
            className="w-9 h-9 flex items-center justify-center rounded-full text-gray-500 hover:text-gray-900 hover:bg-gray-100 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Dropdown Matching Reference Design */}
      {showDropdown && (
        <div
          className="absolute inset-x-4 top-full mt-2.5 lg:left-auto lg:right-0 lg:w-[26rem] max-h-[26rem] overflow-y-auto rounded-2xl bg-white border border-gray-200 shadow-2xl p-3 z-50"
        >
          {isLoading ? (
            <div className="py-8 flex items-center justify-center gap-2 text-xs text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Searching products...</span>
            </div>
          ) : sortedResults.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-500">
              No products found matching &ldquo;{query.trim()}&rdquo;.
            </div>
          ) : (
            <div className="space-y-1">
              {sortedResults.map((product) => (
                <Link
                  key={product.id}
                  href={`/store/search/${product.id}`}
                  onClick={handleResultClick}
                  className="flex items-center gap-4 rounded-xl p-2.5 hover:bg-gray-50 transition-colors group"
                >
                  <div className="w-14 h-16 sm:w-16 sm:h-20 rounded-xl overflow-hidden bg-gray-100 border border-gray-200/70 shrink-0 flex items-center justify-center">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    ) : (
                      <ImageOff className="w-4 h-4 text-gray-400" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-sm font-medium text-gray-900 leading-snug line-clamp-2">
                      {renderHighlightedTitle(product.title, query)}
                    </p>
                    {!product.hidePrice && (
                      <p className="text-sm font-medium text-gray-700 tabular-nums">
                        {formatRsPrice(product.price)}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};