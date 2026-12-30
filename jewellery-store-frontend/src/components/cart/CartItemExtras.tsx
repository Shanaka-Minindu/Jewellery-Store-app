import React from "react";
import Image from "next/image";
import { Package } from "lucide-react";
import { CartItem } from "@/types/product";

export const formatRs = (amount: number) =>
  `Rs ${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

/** Everything added to a product: paid or free packaging, and any personalization. */
export const getCartItemExtras = (item: CartItem) => {
  const chosen = item.packageOption;
  const packageOption = chosen && !chosen.isDefault && chosen.packageOptionId ? chosen : null;

  const custom = item.customizations;
  const notes = [
    { label: "Front message", text: custom?.frontMessage },
    { label: "Back message", text: custom?.backMessage },
    { label: "Notes", text: custom?.additionalNotes },
  ].filter((note): note is { label: string; text: string } => Boolean(note.text?.trim()));
  const pictures = custom?.uploadedImages?.length
    ? custom.uploadedImages.map((picture) => picture.dataUrl)
    : custom?.uploadedImageUrls ?? [];
  const isPersonalized = notes.length > 0 || pictures.length > 0;

  const packagePrice = packageOption ? Number(packageOption.packagePrice ?? 0) : 0;
  const personalizationPrice = Number(item.priceBreakdown?.customMessageExtraPrice ?? 0);

  return {
    packageOption,
    packagePrice,
    notes,
    pictures,
    isPersonalized,
    personalizationPrice,
    // Taken from the total, so the lines always add up to what is shown
    productPrice: item.price - packagePrice - personalizationPrice,
    hasExtras: Boolean(packageOption) || isPersonalized,
  };
};

const PriceLine: React.FC<{ label: string; price: number }> = ({ label, price }) => (
  <div className="flex justify-between gap-3">
    <dt className="min-w-0 truncate">{label}</dt>
    <dd className="shrink-0 tabular-nums">{price > 0 ? formatRs(price) : "Free"}</dd>
  </div>
);

/** Shown under a bag item only when it has packaging or personalization. */
export const CartItemExtras: React.FC<{ item: CartItem }> = ({ item }) => {
  const extras = getCartItemExtras(item);
  if (!extras.hasExtras) return null;

  const { packageOption, notes, pictures } = extras;

  return (
    <div className="mt-4 space-y-3 rounded-xl bg-gray-50 p-3 text-xs text-gray-600">
      {packageOption && (
        <div className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white">
            {packageOption.imageUrl ? (
              <Image
                src={packageOption.imageUrl}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <Package className="h-5 w-5 stroke-[1.5] text-gray-500" />
            )}
          </div>
          <div className="min-w-0">
            <p>Package</p>
            <p className="font-medium text-gray-900 break-words">{packageOption.optionName}</p>
          </div>
        </div>
      )}

      {extras.isPersonalized && (
        <div className="space-y-1.5">
          <p>Personalization</p>
          {notes.map((note) => (
            <p key={note.label} className="line-clamp-3 break-words" title={note.text}>
              {note.label}: <span className="font-medium text-gray-900">{note.text}</span>
            </p>
          ))}
          {pictures.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-0.5">
              {pictures.map((src, index) => (
                <div
                  key={index}
                  className="relative h-11 w-11 overflow-hidden rounded-lg border border-gray-200 bg-white"
                >
                  <Image
                    src={src}
                    alt={`Your picture ${index + 1}`}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <dl className="space-y-1 border-t border-gray-200 pt-2.5">
        <PriceLine label="Product" price={extras.productPrice} />
        {packageOption && <PriceLine label="Package" price={extras.packagePrice} />}
        {extras.isPersonalized && (
          <PriceLine label="Personalization" price={extras.personalizationPrice} />
        )}
        <div className="flex justify-between gap-3 pt-1 text-sm font-medium text-gray-900">
          <dt>
            Total
            {item.quantity > 1 && (
              <span className="block text-xs font-normal text-gray-600 tabular-nums">
                {formatRs(item.price)} × {item.quantity}
              </span>
            )}
          </dt>
          <dd className="shrink-0 tabular-nums">{formatRs(item.price * item.quantity)}</dd>
        </div>
      </dl>
    </div>
  );
};
