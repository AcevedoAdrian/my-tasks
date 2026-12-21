import type { ActorAssignment } from "../../data/repository";
import { cleanName, toNameKey } from "../../lib/names";
import type { Actor, ActorType } from "./types";

/** The type of an actor of the form: one that exists, or one to create with it. */
export type TypeChoice = { typeId: string } | { typeName: string };

export type ActorOption = { label: string; assignment: { id: string } };

const actorLabel = (typeName: string, name: string) => `${typeName} · ${name}`;

/** Identifies a type, so that a written name matches the type that already has it. */
function typeKey(choice: TypeChoice, types: ActorType[]): string {
  if ("typeId" in choice) return choice.typeId;
  const key = toNameKey(choice.typeName);
  return types.find((type) => toNameKey(type.name) === key)?.id ?? `new:${key}`;
}

/** Identifies an actor of the form, whether it exists or not. */
export function assignmentKey(assignment: ActorAssignment, types: ActorType[] = []): string {
  if ("id" in assignment) return assignment.id;
  return `new:${typeKey(assignment, types)}:${toNameKey(assignment.name)}`;
}

/** How an actor of the form is shown: "Dirección · Sistemas". */
export function describeActor(
  assignment: ActorAssignment,
  actors: Actor[],
  types: ActorType[],
): string | undefined {
  const source =
    "id" in assignment ? actors.find((actor) => actor.id === assignment.id) : assignment;
  if (!source) return undefined;
  const typeName =
    "typeId" in source
      ? types.find((type) => type.id === source.typeId)?.name
      : cleanName(source.typeName);
  return typeName && actorLabel(typeName, cleanName(source.name));
}

/** The actors that can still be chosen and match what was written, the exact one first. */
export function suggestActors(
  query: string,
  actors: Actor[],
  types: ActorType[],
  selected: ActorAssignment[],
): ActorOption[] {
  const key = toNameKey(query);
  const chosen = new Set(selected.map((assignment) => assignmentKey(assignment, types)));
  const isExact = (actor: Actor) => toNameKey(actor.name) === key;

  return actors
    .filter((actor) => !chosen.has(actor.id) && toNameKey(actor.name).includes(key))
    .toSorted((a, b) => Number(isExact(b)) - Number(isExact(a)))
    .flatMap((actor) => {
      const label = describeActor({ id: actor.id }, actors, types);
      return label ? [{ label, assignment: { id: actor.id } }] : [];
    });
}

/** Whether there is already an actor, saved or in the form, with that type and name. */
export function isTaken(
  name: string,
  choice: TypeChoice,
  actors: Actor[],
  types: ActorType[],
  selected: ActorAssignment[],
): boolean {
  const wanted = assignmentKey({ name, ...choice }, types);
  const saved = actors.map((actor) => ({ name: actor.name, typeId: actor.typeId }));
  return [...saved, ...selected].some((other) => assignmentKey(other, types) === wanted);
}
