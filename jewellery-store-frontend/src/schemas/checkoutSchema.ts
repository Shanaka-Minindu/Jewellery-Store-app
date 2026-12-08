import { z } from 'zod';

const sriLankanPhoneRegex = /^(07|01)\d{8}$/;

export const checkoutSchema = z.object({
  email: z.string().email('Please enter a valid email').optional().or(z.literal('')),
  countryRegion: z.string().min(1, 'Country/Region is required'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  address: z.string().min(1, 'Address is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  postalCode: z.string().optional(),
  phone: z
    .string()
    .trim()
    .regex(sriLankanPhoneRegex, 'Phone number must start with 07 or 01 and be 10 digits'),
  saveForNextTime: z.boolean().default(false),
  paymentType: z.enum(['ONLINE_GATEWAY', 'CASH_ON_DELIVERY']),
  useDifferentBillingAddress: z.boolean().default(false),
  billingAddress: z
    .object({
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      address: z.string().optional(),
      addressLine2: z.string().optional(),
      city: z.string().optional(),
      postalCode: z.string().optional(),
      phone: z.string().optional(),
    })
    .optional(),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;