import { z } from "zod";

/** Fixed ID of "Sin proyecto", inserted by the initial migration. */
export const DEFAULT_PROJECT_ID = "00000000-0000-4000-8000-000000000001";

export const projectSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  pendingCount: z.int().nonnegative(),
  completedCount: z.int().nonnegative(),
});

export type Project = z.infer<typeof projectSchema>;
