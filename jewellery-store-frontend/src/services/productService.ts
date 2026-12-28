import apiClient from "@/lib/axios";
import {
  AllProductResDto, ProductPageResDto,
  AllProductsReqWithFiltersDto,
  DetailedProductView,
  ProductReqDto,
} from "@/types/product";
import { UpdateProductReqDto } from "@/types/updateProduct";
import axios from "axios";

export const productService = {
  getPresignedUrl: async (fileName: string, fileType: string): Promise<string> => {
    const response = await apiClient.get<{ uploadUrl: string }>('/admin/product/presigned-url', {
      params: { fileName, fileType },
    });
    return response.data.uploadUrl;
  },

  uploadFileToS3: async (file: File): Promise<string> => {
    const contentType = file.type || 'application/octet-stream';
    const uploadUrl = await productService.getPresignedUrl(file.name, contentType);

    await axios.put(uploadUrl, file, {
      headers: {
        'Content-Type': contentType,
      },
      withCredentials: false,
    });

    return uploadUrl.split('?')[0];
  },
  getCustomizationPresignedUrl: async (fileName: string, fileType: string): Promise<string> => {
    const response = await apiClient.get<{ uploadUrl: string }>("/checkout/presigned-url", {
      params: { fileName, fileType },
    });
    return response.data.uploadUrl;
  },
  
  uploadCustomizationImageToS3: async (file: File): Promise<string> => {
    const contentType = file.type || "image/png";
    const uploadUrl = await productService.getCustomizationPresignedUrl(file.name, contentType);
  
    await axios.put(uploadUrl, file, {
      headers: {
        "Content-Type": contentType,
      },
      withCredentials: false,
    });
  
    return uploadUrl.split("?")[0];
  },

  createProduct: async (data: ProductReqDto): Promise<{ id: number; message: string }> => {
    const response = await apiClient.post("admin/product", data);
    return response.data;
  },
  getAllProductsForAdmin: async (filters: AllProductsReqWithFiltersDto): Promise<AllProductResDto[]> => {
    const response = await apiClient.post<AllProductResDto[]>("/admin/products", filters);
    return response.data;
  },

  getAllProducts: async (filters: AllProductsReqWithFiltersDto): Promise<ProductPageResDto> => {
    const response = await apiClient.post<ProductPageResDto>("/products", filters);
    return response.data;
  },

  getDetailedProductByIdInAdmin: async (productId: string): Promise<DetailedProductView> => {
    const response = await apiClient.get<DetailedProductView>(`/admin/products/${productId}`);
    return response.data;
  },

  getDetailedProductById: async (productId: string): Promise<DetailedProductView> => {
    const response = await apiClient.get<DetailedProductView>(`/products/${productId}`);
    return response.data;
  },

  updateProduct: async (
    productId: number,
    payload: UpdateProductReqDto
  ): Promise<DetailedProductView> => {
    const response = await apiClient.put<DetailedProductView>(`/admin/products/${productId}`, payload);
    return response.data;
  },

  deleteProduct: async (productId: number): Promise<void> => {
    await apiClient.delete<void>(`/admin/products/${productId}`);
  },

  getRandom10Products: async (
    forUnder: "MALE" | "FEMALE" | "UNISEX" | "GIFTS",
    categoryId?: number | null,
    excludeProductId?: number | null
  ): Promise<AllProductResDto[]> => {
    const params: { forUnder: string; categoryId?: number; excludeProductId?: number } = {
      forUnder,
    };
    if (categoryId !== undefined && categoryId !== null && !Number.isNaN(categoryId)) {
      params.categoryId = categoryId;
    }
    if (
      excludeProductId !== undefined &&
      excludeProductId !== null &&
      !Number.isNaN(excludeProductId)
    ) {
      params.excludeProductId = excludeProductId;
    }

    const response = await apiClient.get<
      | AllProductResDto[]
      | { content?: AllProductResDto[]; data?: AllProductResDto[]; products?: AllProductResDto[] }
    >("/products/random", { params });

    const payload = response.data;
    if (Array.isArray(payload)) {
      return payload;
    }
    if (payload && typeof payload === "object") {
      if (Array.isArray(payload.data)) return payload.data;
      if (Array.isArray(payload.content)) return payload.content;
      if (Array.isArray(payload.products)) return payload.products;
    }

    return [];
  },
};