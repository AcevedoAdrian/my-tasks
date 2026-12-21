import { create } from "zustand";

import {
  DatabaseUnavailableError,
  type ProjectRepository,
  type TaskCount,
} from "../../data/repository";
import { projectRepository } from "../../data/tauri/projects";
import { type Failure, toFailure } from "../../lib/failure";
import { useActorStore } from "../actors/store";
import { useTagStore } from "../tags/store";
import { DEFAULT_PROJECT_ID, type Project } from "./types";

export interface ProjectState {
  projects: Project[];
  loaded: boolean;
  unavailable: DatabaseUnavailableError | null;
  failure: Failure | null;
  load: () => Promise<void>;
  /** Throws if the name cannot be used, so the form can show why. */
  add: (name: string) => Promise<Project>;
  /** Throws if the name cannot be used, so the form can show why. */
  rename: (id: string, name: string) => Promise<void>;
  /** `retry` repeats whatever needed the count, if it cannot be read. */
  countTasks: (id: string, retry: () => void) => Promise<TaskCount | null>;
  remove: (id: string, tasks: "move" | "delete") => Promise<boolean>;
  dismissFailure: () => void;
}

const defaultFirst = (project: Project) => Number(project.id === DEFAULT_PROJECT_ID);

/** "Sin proyecto" first, then alphabetically. */
function sorted(projects: Project[]): Project[] {
  return projects.toSorted(
    (a, b) => defaultFirst(b) - defaultFirst(a) || a.name.localeCompare(b.name, "es"),
  );
}

/** `onDelete` is called after a project is deleted, to refresh what counts its tasks. */
export function createProjectStore(repository: ProjectRepository, onDelete: () => Promise<void>) {
  return create<ProjectState>()((set, get) => {
    const fail = (message: string, error: unknown, retry: () => void) =>
      set({ failure: toFailure(message, error, retry) });

    return {
      projects: [],
      loaded: false,
      unavailable: null,
      failure: null,

      async load() {
        try {
          const projects = sorted(await repository.list());
          set({ projects, loaded: true, failure: null });
        } catch (error) {
          if (error instanceof DatabaseUnavailableError) {
            set({ unavailable: error });
          } else {
            fail("No se pudieron leer los proyectos.", error, () => void get().load());
          }
        }
      },

      async add(name) {
        const project = await repository.create(name);
        await get().load();
        return project;
      },

      async rename(id, name) {
        await repository.rename(id, name);
        await get().load();
      },

      async countTasks(id, retry) {
        try {
          const count = await repository.countTasks(id);
          set({ failure: null });
          return count;
        } catch (error) {
          fail("No se pudo borrar el proyecto.", error, retry);
          return null;
        }
      },

      async remove(id, tasks) {
        try {
          await repository.delete(id, tasks);
        } catch (error) {
          fail("No se pudo borrar el proyecto.", error, () => void get().remove(id, tasks));
          return false;
        }
        await Promise.all([get().load(), onDelete()]);
        return true;
      },

      dismissFailure: () => set({ failure: null }),
    };
  });
}

export const useProjectStore = createProjectStore(projectRepository, async () => {
  await Promise.all([useTagStore.getState().load(), useActorStore.getState().load()]);
});
