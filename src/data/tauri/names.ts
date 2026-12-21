import { cleanName, toNameKey } from "../../lib/names";

/** What a command needs to save a name. */
export function named(name: string) {
  return { name: cleanName(name), nameKey: toNameKey(name) };
}
