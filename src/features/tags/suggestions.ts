import type { TagAssignment } from "../../data/repository";
import { cleanName, toNameKey } from "../../lib/names";
import { leastUsedColor, type TagColor } from "./palette";
import type { Tag } from "./types";

export type Option = { label: string; color: TagColor; assignment: TagAssignment };

/** How a tag of the form looks, whether it exists or not. */
export function describeAssignment(assignment: TagAssignment, tags: Tag[]) {
  if ("name" in assignment) return { name: cleanName(assignment.name), color: assignment.color };
  return tags.find((tag) => tag.id === assignment.id);
}

/**
 * The tags that can still be chosen and match what was written, the exact one first.
 * `create` is the tag to make when no tag has that name.
 */
export function suggestTags(query: string, tags: Tag[], selected: TagAssignment[]) {
  const key = toNameKey(query);
  const chosen = selected.flatMap((assignment) => ("id" in assignment ? [assignment.id] : []));
  const written = selected.flatMap((assignment) => ("name" in assignment ? [assignment] : []));
  const isExact = (name: string) => toNameKey(name) === key;

  const matches: Option[] = tags
    .filter((tag) => !chosen.includes(tag.id) && toNameKey(tag.name).includes(key))
    .toSorted((a, b) => Number(isExact(b.name)) - Number(isExact(a.name)))
    .map((tag) => ({ label: tag.name, color: tag.color, assignment: { id: tag.id } }));

  const taken = [...tags, ...written].some((tag) => isExact(tag.name));
  if (key === "" || taken) return { matches, create: null };

  const name = cleanName(query);
  const used = [...tags, ...written].map((tag) => tag.color);
  const color = leastUsedColor(used);
  return { matches, create: { label: name, color, assignment: { name, color } } };
}
