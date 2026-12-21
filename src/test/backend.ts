import { mockIPC } from "@tauri-apps/api/mocks";
import { z } from "zod";

import { DEFAULT_PROJECT_ID, type Project } from "../features/projects/types";
import type { Tag } from "../features/tags/types";
import { tagSchema } from "../features/tags/types";
import { type Task, taskSchema } from "../features/tasks/types";

export const WEB_ID = "7b1e3f2a-9c4d-4e8a-b1f6-2d5a8c9e0f13";

type StoredTask = Task & { deleted: boolean };

const color = tagSchema.shape.color;
const newTagSchema = z.object({ id: z.string(), name: z.string(), color });

const argsSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  color: color.optional(),
  view: z
    .object({ kind: z.string(), projectId: z.string().optional(), tagId: z.string().optional() })
    .optional(),
  completed: z.boolean().optional(),
  task: taskSchema
    .pick({
      id: true,
      projectId: true,
      title: true,
      description: true,
      actionNumber: true,
      tagIds: true,
    })
    .extend({ newTags: z.array(newTagSchema) })
    .optional(),
});

type Args = z.infer<typeof argsSchema>;

/** An in-memory stand-in for the Rust commands. */
export function fakeBackend() {
  const projects: Project[] = [
    { id: DEFAULT_PROJECT_ID, name: "Sin proyecto", pendingCount: 0 },
    { id: WEB_ID, name: "Web", pendingCount: 0 },
  ];
  const tasks: StoredTask[] = [];
  const tags: Omit<Tag, "pendingCount">[] = [];
  const failures = new Set<string>();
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

  /** Creates the new tags and returns the fields to store in the task. */
  function taskFields({ newTags, ...fields }: NonNullable<Args["task"]>) {
    tags.push(...newTags);
    return { ...fields, tagIds: [...fields.tagIds, ...newTags.map((tag) => tag.id)] };
  }

  const find = (id?: string) => tasks.find((task) => task.id === id);
  const active = () => tasks.filter((task) => !task.deleted);
  const tagged = (id: string) => active().filter((task) => task.tagIds.includes(id));

  const commands: Record<string, (args: Args) => unknown> = {
    list_projects: () =>
      projects.map((project) => ({
        ...project,
        pendingCount: active().filter((task) => task.projectId === project.id && !task.completedAt)
          .length,
      })),
    list_tasks: ({ view, completed }) =>
      active()
        .filter((task) => view?.kind !== "project" || task.projectId === view.projectId)
        .filter((task) => !view?.tagId || task.tagIds.includes(view.tagId))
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
    complete_task: ({ id }) => Object.assign(find(id) ?? {}, { completedAt: stamp() }),
    reopen_task: ({ id }) => Object.assign(find(id) ?? {}, { completedAt: null }),
    delete_task: ({ id }) => Object.assign(find(id) ?? {}, { deleted: true }),
    restore_task: ({ id }) => Object.assign(find(id) ?? {}, { deleted: false }),
  };

  mockIPC((command, args) => {
    if (failures.has(command)) throw { kind: "failed", detail: "disk full" };
    return commands[command]?.(argsSchema.parse(args ?? {})) ?? null;
  });

  return { tasks, add, tags, addTag, failures };
}
