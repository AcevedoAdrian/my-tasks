import { z } from "zod";

export const MAX_ACTION_NUMBER = 9_999_999_999;
export const MIN_ACTION_YEAR = 2000;

export const actionNumberSchema = z.object({
  number: z.int().min(1).max(MAX_ACTION_NUMBER),
  year: z.int().min(MIN_ACTION_YEAR),
});

export const taskSchema = z.object({
  id: z.uuid(),
  projectId: z.uuid(),
  title: z.string().min(1),
  description: z.string().min(1).nullable(),
  actionNumber: actionNumberSchema.nullable(),
  tagIds: z.array(z.uuid()),
  actorIds: z.array(z.uuid()),
  completedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
});

export type ActionNumber = z.infer<typeof actionNumberSchema>;
export type Task = z.infer<typeof taskSchema>;
