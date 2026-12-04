"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import { DeliveryInfoData } from "@/types/userProfile";

const deliveryAddressSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(100),
  lastName: z.string().trim().min(1, "Last name is required").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^07\d{8}$/, "Phone number must start with 07 and be 10 digits"),
  address: z.string().trim().min(1, "Address is required"),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().min(1, "City is required").max(100),
  postalCode: z.string().trim().max(20).optional(),
});

export type DeliveryAddressFormValues = z.infer<typeof deliveryAddressSchema>;

interface DeliveryAddressModalProps {
  isOpen: boolean;
  initialData: DeliveryInfoData | null;
  defaultFirstName?: string;
  defaultLastName?: string;
  defaultPhone?: string;
  onClose: () => void;
  onSave: (data: DeliveryAddressFormValues) => Promise<void>;
}

export const DeliveryAddressModal: React.FC<DeliveryAddressModalProps> = ({
  isOpen,
  initialData,
  defaultFirstName = "",
  defaultLastName = "",
  defaultPhone = "",
  onClose,
  onSave,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DeliveryAddressFormValues>({
    resolver: zodResolver(deliveryAddressSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phone: "",
      address: "",
      addressLine2: "",
      city: "",
      postalCode: "",
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    reset({
      firstName: initialData?.firstName ?? defaultFirstName,
      lastName: initialData?.lastName ?? defaultLastName,
      phone: initialData?.phone ?? defaultPhone,
      address: initialData?.address ?? "",
      addressLine2: initialData?.addressLine2 ?? "",
      city: initialData?.city ?? "",
      postalCode: initialData?.postalCode ?? "",
    });
  }, [isOpen, initialData, defaultFirstName, defaultLastName, defaultPhone, reset]);

  if (!isOpen) return null;

  const submitHandler = async (values: DeliveryAddressFormValues) => {
    await onSave(values);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 py-6"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 sm:p-7 shadow-xl border border-gray-200">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close delivery address modal"
          className="absolute right-5 top-5 text-gray-500 hover:text-gray-900 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-lg font-semibold text-gray-900 mb-5">
          {initialData ? "Edit Delivery Address" : "Add Delivery Address"}
        </h3>

        <form onSubmit={handleSubmit(submitHandler)} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                First Name *
              </label>
              <input
                type="text"
                {...register("firstName")}
                className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-gray-900"
              />
              {errors.firstName && (
                <p className="text-xs text-red-600 mt-1">{errors.firstName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Last Name *
              </label>
              <input
                type="text"
                {...register("lastName")}
                className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-gray-900"
              />
              {errors.lastName && (
                <p className="text-xs text-red-600 mt-1">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Phone Number (07XXXXXXXX) *
            </label>
            <input
              type="tel"
              maxLength={10}
              {...register("phone")}
              placeholder="07XXXXXXXX"
              className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-gray-900"
            />
            {errors.phone && (
              <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Address *
            </label>
            <input
              type="text"
              {...register("address")}
              placeholder="Street address, house number"
              className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-gray-900"
            />
            {errors.address && (
              <p className="text-xs text-red-600 mt-1">{errors.address.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Address Line 2 (Optional)
            </label>
            <input
              type="text"
              {...register("addressLine2")}
              placeholder="Apartment, landmark, etc."
              className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-gray-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                City *
              </label>
              <input
                type="text"
                {...register("city")}
                className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-gray-900"
              />
              {errors.city && (
                <p className="text-xs text-red-600 mt-1">{errors.city.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Postal Code (Optional)
              </label>
              <input
                type="text"
                {...register("postalCode")}
                className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-gray-900"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-gray-900 hover:bg-black rounded-lg disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? "Saving..." : "Save Address"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};