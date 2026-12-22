import { invoke } from "@tauri-apps/api/core";
import { z } from "zod";

import { DatabaseUnavailableError, DuplicateNameError, InvalidBackupError } from "../repository";

const commandErrorSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("duplicateName") }),
  z.object({ kind: z.literal("databaseUnavailable"), path: z.string(), detail: z.string() }),
  z.object({ kind: z.literal("invalidBackup"), detail: z.string() }),
  z.object({ kind: z.literal("failed"), detail: z.string() }),
]);

function toError(thrown: unknown): Error {
  const { data } = commandErrorSchema.safeParse(thrown);
  switch (data?.kind) {
    case "duplicateName":
      return new DuplicateNameError();
    case "databaseUnavailable":
      return new DatabaseUnavailableError(data.path, data.detail);
    case "invalidBackup":
      return new InvalidBackupError(data.detail);
    case "failed":
      return new Error(data.detail);
    default:
      return new Error(String(thrown));
  }
}

/** Runs a Rust command and validates what it returns. */
export async function command<T>(
  name: string,
  schema: z.ZodType<T>,
  args?: Record<string, unknown>,
): Promise<T> {
  let response: unknown;
  try {
    response = await invoke(name, args);
  } catch (thrown) {
    throw toError(thrown);
  }
  return schema.parse(response);
}
