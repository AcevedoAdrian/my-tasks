import { z } from "zod";

import { TAG_COLORS } from "./palette";

export const tagSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  // A color the palette no longer has must not hide every tag.
  color: z.enum(TAG_COLORS).catch("blue"),
  pendingCount: z.int().nonnegative(),
});

export type Tag = z.infer<typeof tagSchema>;
