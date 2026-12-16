export interface AdminDashboardSummary {
    newOrdersCount: number;
    packedOrdersCount: number;
    stockAlarmCount: number;
  }
  
  export interface StockAlarmItem {
    sizeVariantId: number;
    colorVariantId?: number | null;
    productId?: number | null;
    productTitle: string;
    productImage?: string | null;
    colorName: string;
    colorCode?: string | null;
    size?: string | null;
    itemCode: string;
    availableQuantity: number;
    sellingPrice: number;
    effectivePrice: number;
    outOfStock: boolean;
  }
  
  export interface PaginatedResponse<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    number: number; // current 0-based page index
    size: number;
    first: boolean;
    last: boolean;
  }