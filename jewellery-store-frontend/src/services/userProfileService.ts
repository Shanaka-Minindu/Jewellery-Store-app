import apiClient from "@/lib/axios";
import {
  DeliveryInfoData,
  UpdateUserProfilePayload,
  UserOrderHistoryItem,
  UserProfileData,
} from "@/types/userProfile";

export const userProfileService = {
  getProfile: async (): Promise<UserProfileData> => {
    const res = await apiClient.get<UserProfileData>("/user/profile");
    return res.data;
  },

  updateProfile: async (payload: UpdateUserProfilePayload): Promise<UserProfileData> => {
    const res = await apiClient.put<UserProfileData>("/user/profile", payload);
    return res.data;
  },

  getDeliveryInfo: async (): Promise<DeliveryInfoData | null> => {
    const res = await apiClient.get<DeliveryInfoData | null>("/user/delivery-info");
    return res.data;
  },

  saveDeliveryInfo: async (payload: DeliveryInfoData): Promise<DeliveryInfoData> => {
    const res = await apiClient.put<DeliveryInfoData>("/user/delivery-info", payload);
    return res.data;
  },

  getOrderHistory: async (): Promise<UserOrderHistoryItem[]> => {
    const res = await apiClient.get<UserOrderHistoryItem[]>("/user/orders");
    return res.data;
  },
};