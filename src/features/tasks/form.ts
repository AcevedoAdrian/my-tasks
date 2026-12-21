import type { ActorAssignment, TagAssignment, TaskDraft } from "../../data/repository";
import { toNameKey } from "../../lib/names";
import { assignmentKey } from "../actors/suggestions";
import { MAX_ACTION_NUMBER, MIN_ACTION_YEAR, type Task } from "./types";

/** What the fields of the task editor hold, as written. */
export interface TaskForm {
  /** `null` for a new task. */
  id: string | null;
  projectId: string;
  title: string;
  description: string;
  actionNumber: string;
  actionYear: string;
  tags: TagAssignment[];
  actors: ActorAssignment[];
}

export interface FormErrors {
  title?: string;
  actionNumber?: string;
  actionYear?: string;
}

export type Validation = { draft: TaskDraft } | { errors: FormErrors };

export function newForm(
  projectId: string,
  currentYear: number,
  preset: { tags?: TagAssignment[]; actors?: ActorAssignment[] } = {},
): TaskForm {
  return {
    id: null,
    projectId,
    title: "",
    description: "",
    actionNumber: "",
    actionYear: String(currentYear),
    tags: preset.tags ?? [],
    actors: preset.actors ?? [],
  };
}

export function formFrom(task: Task, currentYear: number): TaskForm {
  return {
    id: task.id,
    projectId: task.projectId,
    title: task.title,
    description: task.description ?? "",
    actionNumber: task.actionNumber ? String(task.actionNumber.number) : "",
    actionYear: String(task.actionNumber?.year ?? currentYear),
    tags: task.tagIds.map((id) => ({ id })),
    actors: task.actorIds.map((id) => ({ id })),
  };
}

/** The same tags in another order are not a change. */
function tagKeys(tags: TagAssignment[]): string {
  return tags
    .map((tag) => ("id" in tag ? tag.id : `new:${toNameKey(tag.name)}`))
    .toSorted()
    .join();
}

function actorKeys(actors: ActorAssignment[]): string {
  return actors
    .map((actor) => assignmentKey(actor))
    .toSorted()
    .join();
}

export function isSameForm(a: TaskForm, b: TaskForm): boolean {
  return (
    a.id === b.id &&
    a.projectId === b.projectId &&
    a.title === b.title &&
    a.description === b.description &&
    a.actionNumber === b.actionNumber &&
    a.actionYear === b.actionYear &&
    tagKeys(a.tags) === tagKeys(b.tags) &&
    actorKeys(a.actors) === actorKeys(b.actors)
  );
}

function actionErrors(number: string, year: string, currentYear: number): FormErrors {
  const errors: FormErrors = {};
  if (!/^[1-9]\d*$/.test(number) || Number(number) > MAX_ACTION_NUMBER) {
    errors.actionNumber = "El número de A/S son solo dígitos, hasta 10, sin ceros adelante.";
  }
  if (year === "") {
    errors.actionYear = "Falta el año de la A/S.";
  } else if (
    !/^\d{4}$/.test(year) ||
    Number(year) < MIN_ACTION_YEAR ||
    Number(year) > currentYear
  ) {
    errors.actionYear = `El año tiene que estar entre ${MIN_ACTION_YEAR} y ${currentYear}.`;
  }
  return errors;
}

export function validate(form: TaskForm, currentYear: number): Validation {
  const title = form.title.trim();
  const number = form.actionNumber.trim();
  const year = form.actionYear.trim();
  // Without a number there is no A/S, whatever the year says.
  const errors = number === "" ? {} : actionErrors(number, year, currentYear);
  if (title === "") errors.title = "Escribí un título.";
  if (Object.keys(errors).length > 0) return { errors };

  return {
    draft: {
      id: form.id,
      projectId: form.projectId,
      title,
      description: form.description.trim() === "" ? null : form.description,
      actionNumber: number === "" ? null : { number: Number(number), year: Number(year) },
      tags: form.tags,
      actors: form.actors,
    },
  };
}
