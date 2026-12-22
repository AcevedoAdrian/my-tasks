import { mockIPC } from "@tauri-apps/api/mocks";
import { z } from "zod";

import type { Actor, ActorType } from "../features/actors/types";
import { DEFAULT_PROJECT_ID, type Project } from "../features/projects/types";
import type { Tag } from "../features/tags/types";
import { tagSchema } from "../features/tags/types";
import { type Task, taskSchema } from "../features/tasks/types";

export const WEB_ID = "7b1e3f2a-9c4d-4e8a-b1f6-2d5a8c9e0f13";

export const DIRECTION_ID = "00000000-0000-4000-8000-000000000002";
export const AREA_ID = "00000000-0000-4000-8000-000000000003";

type StoredTask = Task & { deleted: boolean };

const color = tagSchema.shape.color;
const newTagSchema = z.object({ id: z.string(), name: z.string(), color });

const newActorSchema = z.object({
  id: z.string(),
  name: z.string(),
  actorType: z.union([
    z.object({ existing: z.string() }),
    z.object({ new: z.object({ id: z.string(), name: z.string() }) }),
  ]),
});

const argsSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  typeId: z.string().optional(),
  color: color.optional(),
  view: z
    .object({
      kind: z.string(),
      projectId: z.string().optional(),
      tagId: z.string().optional(),
      actorId: z.string().optional(),
    })
    .optional(),
  completed: z.boolean().optional(),
  destination: z.string().optional(),
  source: z.string().optional(),
  task: taskSchema
    .pick({
      id: true,
      projectId: true,
      title: true,
      description: true,
      actionNumber: true,
      tagIds: true,
      actorIds: true,
    })
    .extend({ newTags: z.array(newTagSchema), newActors: z.array(newActorSchema) })
    .optional(),
});

type Args = z.infer<typeof argsSchema>;

/** An in-memory stand-in for the Rust commands. */
export function fakeBackend() {
  const projects: Pick<Project, "id" | "name">[] = [
    { id: DEFAULT_PROJECT_ID, name: "Sin proyecto" },
    { id: WEB_ID, name: "Web" },
  ];
  const tasks: StoredTask[] = [];
  const tags: Omit<Tag, "pendingCount">[] = [];
  const types: ActorType[] = [
    { id: AREA_ID, name: "Área" },
    { id: DIRECTION_ID, name: "Dirección" },
  ];
  const actors: Omit<Actor, "pendingCount">[] = [];
  const failures = new Set<string>();
  const backups = {
    /** What the file dialogs return: `null` is the user cancelling. */
    exportFile: null as string | null,
    restoreFile: null as string | null,
    /** The copy of the replaced data, as the restore reports it. */
    keptAt: "/datos/backups/mis-tareas-before-restore_2026-12-22.db" as string | null,
    automaticFailure: null as string | null,
    isInvalid: false,
    exported: [] as string[],
    restored: [] as string[],
  };
  let created = 0;

  const stamp = () => new Date(Date.UTC(2026, 0, 1, 0, 0, ++created)).toISOString();

  function add(title: string, changes: Partial<Task> = {}): StoredTask {
    const task: StoredTask = {
      id: crypto.randomUUID(),
      projectId: DEFAULT_PROJECT_ID,
      title,
      description: null,
      actionNumber: null,
      tagIds: [],
      actorIds: [],
      completedAt: null,
      createdAt: stamp(),
      deleted: false,
      ...changes,
    };
    tasks.push(task);
    return task;
  }

  function addTag(name: string, tagColor: Tag["color"] = "blue") {
    const tag = { id: crypto.randomUUID(), name, color: tagColor };
    tags.push(tag);
    return tag;
  }

  function addActor(name: string, typeId = DIRECTION_ID) {
    const actor = { id: crypto.randomUUID(), typeId, name };
    actors.push(actor);
    return actor;
  }

  /** Returns the ID of the type, creating it if it is a new one. */
  function typeOf({ actorType }: z.infer<typeof newActorSchema>): string {
    if ("existing" in actorType) return actorType.existing;
    const existing = types.find((type) => type.name === actorType.new.name);
    if (existing) return existing.id;
    types.push(actorType.new);
    return actorType.new.id;
  }

  /** Creates the new tags and actors and returns the fields to store in the task. */
  function taskFields({ newTags, newActors, ...fields }: NonNullable<Args["task"]>) {
    tags.push(...newTags);
    for (const actor of newActors) {
      actors.push({ id: actor.id, name: actor.name, typeId: typeOf(actor) });
    }
    return {
      ...fields,
      tagIds: [...fields.tagIds, ...newTags.map((tag) => tag.id)],
      actorIds: [...fields.actorIds, ...newActors.map((actor) => actor.id)],
    };
  }

  const find = (id?: string) => tasks.find((task) => task.id === id);
  const active = () => tasks.filter((task) => !task.deleted);
  const tagged = (id: string) => active().filter((task) => task.tagIds.includes(id));

  const involving = (id: string) => active().filter((task) => task.actorIds.includes(id));

  const commands: Record<string, (args: Args) => unknown> = {
    list_projects: () =>
      projects.map((project) => {
        const own = active().filter((task) => task.projectId === project.id);
        return {
          ...project,
          pendingCount: own.filter((task) => !task.completedAt).length,
          completedCount: own.filter((task) => task.completedAt).length,
        };
      }),
    list_tasks: ({ view, completed }) =>
      active()
        .filter((task) => view?.kind !== "project" || task.projectId === view.projectId)
        .filter((task) => !view?.tagId || task.tagIds.includes(view.tagId))
        .filter((task) => !view?.actorId || task.actorIds.includes(view.actorId))
        .filter((task) => (task.completedAt !== null) === completed)
        .toReversed(),
    create_task: ({ task }) => {
      if (task) add(task.title, taskFields(task));
    },
    update_task: ({ task }) => Object.assign(find(task?.id) ?? {}, task && taskFields(task)),
    list_tags: () =>
      tags.map((tag) => ({
        ...tag,
        pendingCount: tagged(tag.id).filter((task) => !task.completedAt).length,
      })),
    create_tag: ({ id = "", name = "", color: tagColor = "blue" }) => {
      tags.push({ id, name, color: tagColor });
    },
    update_tag: ({ id, name, color: tagColor }) =>
      Object.assign(tags.find((tag) => tag.id === id) ?? {}, { name, color: tagColor }),
    count_tag_tasks: ({ id = "" }) => tagged(id).length,
    delete_tag: ({ id }) => {
      tags.splice(
        tags.findIndex((tag) => tag.id === id),
        1,
      );
    },
    list_actors: () =>
      actors.map((actor) => ({
        ...actor,
        pendingCount: involving(actor.id).filter((task) => !task.completedAt).length,
      })),
    list_actor_types: () => types,
    update_actor: ({ id, name, typeId }) =>
      Object.assign(actors.find((actor) => actor.id === id) ?? {}, { name, typeId }),
    count_actor_tasks: ({ id = "" }) => involving(id).length,
    delete_actor: ({ id }) => {
      actors.splice(
        actors.findIndex((actor) => actor.id === id),
        1,
      );
    },
    rename_actor_type: ({ id, name }) =>
      Object.assign(types.find((type) => type.id === id) ?? {}, { name }),
    delete_actor_type: ({ id }) => {
      types.splice(
        types.findIndex((type) => type.id === id),
        1,
      );
    },
    choose_export_file: () => backups.exportFile,
    export_backup: ({ destination = "" }) => backups.exported.push(destination),
    choose_restore_file: () => backups.restoreFile,
    restore_backup: ({ source = "" }) => {
      if (backups.isInvalid)
        throw { kind: "invalidBackup", detail: "it is not a copy of this app" };
      backups.restored.push(source);
      return backups.keptAt;
    },
    automatic_backup_failure: () => backups.automaticFailure,
    complete_task: ({ id }) => Object.assign(find(id) ?? {}, { completedAt: stamp() }),
    reopen_task: ({ id }) => Object.assign(find(id) ?? {}, { completedAt: null }),
    delete_task: ({ id }) => Object.assign(find(id) ?? {}, { deleted: true }),
    restore_task: ({ id }) => Object.assign(find(id) ?? {}, { deleted: false }),
  };

  mockIPC((command, args) => {
    if (failures.has(command)) throw { kind: "failed", detail: "disk full" };
    return commands[command]?.(argsSchema.parse(args ?? {})) ?? null;
  });

  return { tasks, add, tags, addTag, actors, addActor, types, failures, backups };
}
