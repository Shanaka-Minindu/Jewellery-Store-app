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
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isExpanded = isHovered || isFocused || query.trim().length > 0;
  const showDropdown = (isFocused || isHovered) && query.trim().length > 0;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
        setIsHovered(false);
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

  const handleClear = () => {
    setQuery("");
    setResults([]);
    inputRef.current?.focus();
  };

  const handleResultClick = () => {
    setIsFocused(false);
    setIsHovered(false);
    setQuery("");
    onSelectProduct?.();
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        if (!isFocused && !query.trim()) {
          setIsHovered(false);
        }
      }}
      className="relative flex items-center"
    >
      <div
        className={`flex items-center rounded-full border transition-all duration-300 ease-out bg-gray-50/90 ${
          isExpanded
            ? "w-56 sm:w-80 px-3.5 py-2 border-gray-900 bg-white shadow-xs"
            : "w-10 h-10 justify-center border-gray-200 hover:border-gray-400"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setIsFocused(true);
            window.setTimeout(() => inputRef.current?.focus(), 0);
          }}
          aria-label="Search products"
          className="text-gray-800 hover:text-black flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Search className="w-4 h-4 stroke-[2]" />
        </button>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsFocused(true)}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by product title..."
          aria-label="Search products by title"
          className={`bg-transparent text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-all duration-300 ${
            isExpanded ? "w-full ml-2.5 opacity-100" : "w-0 ml-0 opacity-0 pointer-events-none"
          }`}
        />

        {isExpanded && query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="text-gray-400 hover:text-gray-800 ml-1 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Dropdown Matching Reference Design */}
      {showDropdown && (
        <div
          onMouseEnter={() => setIsHovered(true)}
          className="absolute right-0 top-full mt-2.5 w-[21rem] sm:w-[26rem] max-h-[26rem] overflow-y-auto rounded-2xl bg-white border border-gray-200 shadow-2xl p-3 z-50"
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