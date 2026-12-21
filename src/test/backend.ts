import { mockIPC } from "@tauri-apps/api/mocks";
import { z } from "zod";

import { DEFAULT_PROJECT_ID, type Project } from "../features/projects/types";
import { type Task, taskSchema } from "../features/tasks/types";

export const WEB_ID = "7b1e3f2a-9c4d-4e8a-b1f6-2d5a8c9e0f13";

type StoredTask = Task & { deleted: boolean };

const argsSchema = z.object({
  id: z.string().optional(),
  view: z.object({ kind: z.string(), projectId: z.string().optional() }).optional(),
  completed: z.boolean().optional(),
  task: taskSchema
    .pick({ id: true, projectId: true, title: true, description: true, actionNumber: true })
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

  const find = (id?: string) => tasks.find((task) => task.id === id);
  const active = () => tasks.filter((task) => !task.deleted);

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
        .filter((task) => (task.completedAt !== null) === completed)
        .toReversed(),
    create_task: ({ task }) => {
      if (task) add(task.title, task);
    },
    update_task: ({ task }) => Object.assign(find(task?.id) ?? {}, task),
    complete_task: ({ id }) => Object.assign(find(id) ?? {}, { completedAt: stamp() }),
    reopen_task: ({ id }) => Object.assign(find(id) ?? {}, { completedAt: null }),
    delete_task: ({ id }) => Object.assign(find(id) ?? {}, { deleted: true }),
    restore_task: ({ id }) => Object.assign(find(id) ?? {}, { deleted: false }),
  };

  mockIPC((command, args) => {
    if (failures.has(command)) throw { kind: "failed", detail: "disk full" };
    return commands[command]?.(argsSchema.parse(args ?? {})) ?? null;
  });

  return { tasks, add, failures };
}
