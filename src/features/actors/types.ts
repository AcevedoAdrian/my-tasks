import { z } from "zod";

export const actorTypeSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
});

export const actorSchema = z.object({
  id: z.uuid(),
  typeId: z.uuid(),
  name: z.string().min(1),
  pendingCount: z.int().nonnegative(),
});

export type ActorType = z.infer<typeof actorTypeSchema>;
export type Actor = z.infer<typeof actorSchema>;
