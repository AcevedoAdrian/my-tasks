import { create } from "zustand";

import type { TaskDraft, TaskRepository, TaskView } from "../../data/repository";
import { taskRepository } from "../../data/tauri/tasks";
import { type Failure, toFailure } from "../../lib/failure";
import { useActorStore } from "../actors/store";
import { useProjectStore } from "../projects/store";
import { useTagStore } from "../tags/store";
import type { Task } from "./types";

export const UNDO_TIMEOUT_MS = 5000;

/** A task just completed or deleted: it stays on screen for a while, to undo it. */
export interface Recent {
  task: Task;
  action: "completed" | "deleted";
}

export interface TaskState {
  view: TaskView | null;
  pending: Task[];
  completed: Task[];
  loaded: boolean;
  /**
   * Whether any tasks were read since the app opened. Until then the list shows a skeleton;
   * afterwards a view loads too fast for one, and it would only flicker.
   */
  everLoaded: boolean;
  recent: Record<string, Recent>;
  failure: Failure | null;
  show: (view: TaskView) => Promise<void>;
  load: () => Promise<void>;
  /** Throws if it cannot be saved, so the editor keeps what was written. */
  save: (draft: TaskDraft) => Promise<void>;
  complete: (task: Task) => Promise<void>;
  reopen: (task: Task) => Promise<void>;
  remove: (task: Task) => Promise<void>;
  undo: (id: string) => Promise<void>;
  dismissFailure: () => void;
}

/** `onChange` is called after every change, to refresh the counters. */
export function createTaskStore(repository: TaskRepository, onChange: () => Promise<void>) {
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  return create<TaskState>()((set, get) => {
    const fail = (message: string, error: unknown, retry: () => void) =>
      set({ failure: toFailure(message, error, retry) });

    const attempt = async (message: string, run: () => Promise<void>, retry: () => void) => {
      try {
        await run();
        set({ failure: null });
        return true;
      } catch (error) {
        fail(message, error, retry);
        return false;
      }
    };

    const forget = (id: string) => {
      clearTimeout(timers.get(id));
      timers.delete(id);
      set((state) => {
        const { [id]: _forgotten, ...recent } = state.recent;
        return { recent };
      });
    };

    const remember = (entry: Recent) => {
      const { id } = entry.task;
      clearTimeout(timers.get(id));
      timers.set(
        id,
        setTimeout(() => forget(id), UNDO_TIMEOUT_MS),
      );
      set((state) => ({ recent: { ...state.recent, [id]: entry } }));
    };

    const refresh = async () => {
      await get().load();
      await onChange();
    };

    return {
      view: null,
      pending: [],
      completed: [],
      loaded: false,
      everLoaded: false,
      recent: {},
      failure: null,

      async show(view) {
        set({ view, pending: [], completed: [], loaded: false, failure: null });
        await get().load();
      },

      async load() {
        const { view } = get();
        if (!view) return;
        try {
          const [pending, completed] = await Promise.all([
            repository.listPending(view),
            repository.listCompleted(view),
          ]);
          // Another view may have been opened while reading.
          if (get().view === view) set({ pending, completed, loaded: true, everLoaded: true });
        } catch (error) {
          fail("No se pudieron leer las tareas.", error, () => void get().load());
        }
      },

      async save(draft) {
        await repository.save(draft);
        await refresh();
      },

      async complete(task) {
        const done = await attempt(
          "No se pudo completar la tarea.",
          () => repository.complete(task.id),
          () => void get().complete(task),
        );
        if (!done) return;
        const completedAt = new Date().toISOString();
        remember({ task: { ...task, completedAt }, action: "completed" });
        await refresh();
      },

      async reopen(task) {
        const done = await attempt(
          "No se pudo volver a pendientes.",
          () => repository.reopen(task.id),
          () => void get().reopen(task),
        );
        if (!done) return;
        forget(task.id);
        await refresh();
      },

      async remove(task) {
        const done = await attempt(
          "No se pudo borrar la tarea.",
          () => repository.delete(task.id),
          () => void get().remove(task),
        );
        if (!done) return;
        remember({ task, action: "deleted" });
        await refresh();
      },

      async undo(id) {
        const entry = get().recent[id];
        if (!entry) return;
        const done = await attempt(
          "No se pudo deshacer.",
          () => (entry.action === "completed" ? repository.reopen(id) : repository.restore(id)),
          () => void get().undo(id),
        );
        if (!done) return;
        forget(id);
        await refresh();
      },

      dismissFailure: () => set({ failure: null }),
    };
  });
}

export const useTaskStore = createTaskStore(taskRepository, async () => {
  await Promise.all([
    useProjectStore.getState().load(),
    useTagStore.getState().load(),
    useActorStore.getState().load(),
  ]);
});
