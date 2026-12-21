/** Said before deleting something that only comes off the tasks that have it. */
export function removalWarning(count: number, what: string): string {
  if (count === 0) return `Ninguna tarea tiene ${what}.`;
  return `Se va a quitar de ${count} ${count === 1 ? "tarea" : "tareas"}.`;
}
