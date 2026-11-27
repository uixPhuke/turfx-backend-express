import { z } from "zod";
/** Public venue metadata only. Never mix pricing/permissions into this JSON. */
export const resourceDetails = z.strictObject({
  description: z.string().trim().max(2000).optional(),
  surface: z
    .enum([
      "SYNTHETIC_GRASS",
      "NATURAL_GRASS",
      "HARD_COURT",
      "WOOD",
      "SAND",
      "OTHER",
    ])
    .optional(),
  dimensions: z
    .strictObject({
      length: z.number().finite().positive().max(10000),
      width: z.number().finite().positive().max(10000),
      unit: z.enum(["m", "ft"]),
    })
    .optional(),
});

/** Older JSON may contain internal keys; expose only the documented public fields. */
export function publicResourceDetails(value: unknown) {
  const parsed = resourceDetails.strip().safeParse(value);
  return parsed.success ? parsed.data : {};
}
