import { z } from "zod";

export const tagSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  color: z.string().min(1),
  pendingCount: z.int().nonnegative(),
});

export type Tag = z.infer<typeof tagSchema>;
