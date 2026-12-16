import { z } from "zod";

export const productFormSchema = z
  .object({
    title: z.string().min(1, "Product title is required"),
    description: z.string().optional(),
    productFor: z.enum(["MALE", "FEMALE", "UNISEX","GIFTS"], {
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
    allowedCustomImageCount: z
      .union([z.number(), z.string()])
      .optional()
      .transform((val) => {
        if (val === "" || val === undefined || val === null) return 1;
        const num = Number(val);
        return Number.isNaN(num) ? 1 : Math.floor(num);
      }),
    frontMessageTitle: z.string().optional(),
    backMessageTitle: z.string().optional(),
    uploadImageTitle: z.string().optional(),
    aboutPackaging: z.string().optional(),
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
    if (data.allowImageUpload) {
      const count = Number(data.allowedCustomImageCount ?? 1);
      if (Number.isNaN(count) || count < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["allowedCustomImageCount"],
          message: "Allowed image count must be at least 1 when image upload is enabled",
        });
      } else if (count > 20) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["allowedCustomImageCount"],
          message: "Allowed image count must be 20 or fewer",
        });
      }
    }

    const hasPersonalization =
      data.allowFrontMessage ||
      data.allowBackMessage ||
      data.allowImageUpload ||
      data.allowAdditionalNotes;

    if (hasPersonalization && !data.aboutPackaging?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["aboutPackaging"],
        message: "About packaging description is required when any personalization option is enabled",
      });
    }
    if (data.allowBackMessage && !data.backMessageTitle?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["backMessageTitle"],
        message: "Back message title is required when back message is enabled",
      });
    }

    if (data.allowImageUpload) {
      const count = Number(data.allowedCustomImageCount ?? 1);
      if (Number.isNaN(count) || count < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["allowedCustomImageCount"],
          message: "Allowed custom image count must be at least 1 when image upload is enabled",
        });
      } else if (count > 20) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["allowedCustomImageCount"],
          message: "Allowed custom image count must be 20 or fewer",
        });
      }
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