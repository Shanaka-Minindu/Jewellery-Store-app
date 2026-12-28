import axios from 'axios';
import { RevalidatedCartItemDto } from '@/types/checkout';
import { ProductCustomizations, ProductPriceBreakdown, SelectedPackageInfo } from '@/types/product';

interface ItemWithExtras {
  packageOption?: SelectedPackageInfo;
  customizations?: ProductCustomizations;
  priceBreakdown?: ProductPriceBreakdown;
}

/**
 * Packaging and personalization prices as the backend will charge them.
 * The prices saved in the bag are used only until the current ones have loaded.
 */
export function getExtraPrices(item: ItemWithExtras, fresh?: RevalidatedCartItemDto | null) {
  const savedPackage = Number(
    item.packageOption?.packagePrice ?? item.priceBreakdown?.packageExtraPrice ?? 0
  );
  const savedMessage = Number(item.priceBreakdown?.customMessageExtraPrice ?? 0);
  if (!fresh) return { packageExtra: savedPackage, messageExtra: savedMessage };

  const optionId = item.packageOption?.packageOptionId;
  const c = item.customizations;
  const isPersonalized = Boolean(
    c?.frontMessage?.trim() ||
      c?.backMessage?.trim() ||
      c?.uploadedImages?.length ||
      c?.uploadedImageBase64
  );

  return {
    packageExtra: optionId ? Number(fresh.packagePrices?.[optionId] ?? savedPackage) : 0,
    messageExtra: isPersonalized ? Number(fresh.customMessagePrice ?? savedMessage) : 0,
  };
}

export function getOrderErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.message || 'Could not place your order. Please try again.';
  }
  return err instanceof Error ? err.message : 'Failed to create order';
}
