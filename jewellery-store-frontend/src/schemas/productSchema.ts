import { z } from "zod";

export const productFormSchema = z
  .object({
    title: z.string().min(1, "Product title is required"),
    description: z.string().optional(),
    productFor: z.enum(["MALE", "FEMALE", "UNISEX"], {
      message: "Please select a target gender",
    }),
    categoryId: z.coerce.number().min(1, "Category is required"),
    isNewArrival: z.boolean().default(false),
    hidePrice: z.boolean().default(false),
    isHidden: z.boolean().default(false),
    allowFrontMessage: z.boolean().default(false),
    allowBackMessage: z.boolean().default(false),
    allowAdditionalNotes: z.boolean().default(false),
    allowImageUpload: z.boolean().default(false),
    frontMessageTitle: z.string().optional(),
    backMessageTitle: z.string().optional(),
    uploadImageTitle: z.string().optional(),
    additionalNotesTitle: z.string().optional(),
    customMessagePrice: z
      .union([z.number(), z.string()])
      .optional()
      .transform((val) => {
        if (val === "" || val === undefined || val === null) return 0;
        const num = Number(val);
        return Number.isNaN(num) ? 0 : Math.max(0, num);
      }),
  })
  .superRefine((data, ctx) => {
    if (data.allowFrontMessage && !data.frontMessageTitle?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["frontMessageTitle"],
        message: "Front message title is required when front message is enabled",
      });
    }

    if (data.allowBackMessage && !data.backMessageTitle?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["backMessageTitle"],
        message: "Back message title is required when back message is enabled",
      });
    }

    if (data.allowImageUpload && !data.uploadImageTitle?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["uploadImageTitle"],
        message: "Upload image title is required when image upload is enabled",
      });
    }

    if (data.allowAdditionalNotes && !data.additionalNotesTitle?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["additionalNotesTitle"],
        message: "Additional notes title is required when additional notes are enabled",
      });
    }
  });

export type ProductFormSchemaValues = z.infer<typeof productFormSchema>;