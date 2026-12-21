import type { Task } from "./types";

const format = new Intl.DateTimeFormat("es-AR", { dateStyle: "short", timeStyle: "short" });

/** When the task was created and, if it was, completed. */
export function describeDates({ createdAt, completedAt }: Task): string {
  const created = `Creada el ${format.format(new Date(createdAt))}`;
  if (!completedAt) return created;
  return `${created} · Completada el ${format.format(new Date(completedAt))}`;
}
