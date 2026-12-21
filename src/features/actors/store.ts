import { create } from "zustand";

import type { ActorRepository } from "../../data/repository";
import { actorRepository } from "../../data/tauri/actors";
import { type Failure, toFailure } from "../../lib/failure";
import type { Actor, ActorType } from "./types";

export interface ActorState {
  /** Alphabetically, like the types. */
  actors: Actor[];
  types: ActorType[];
  loaded: boolean;
  failure: Failure | null;
  load: () => Promise<void>;
  /** Throws if the name cannot be used, so the form can show why. */
  update: (id: string, changes: { name: string; typeId: string }) => Promise<void>;
  /** `retry` repeats whatever needed the count, if it cannot be read. */
  countTasks: (id: string, retry: () => void) => Promise<number | null>;
  remove: (id: string) => Promise<boolean>;
  /** Throws if the name cannot be used, so the form can show why. */
  renameType: (id: string, name: string) => Promise<void>;
  removeType: (id: string) => Promise<boolean>;
  dismissFailure: () => void;
}

function byName<T extends { name: string }>(items: T[]): T[] {
  return items.toSorted((a, b) => a.name.localeCompare(b.name, "es"));
}

export function createActorStore(repository: ActorRepository) {
  return create<ActorState>()((set, get) => {
    const fail = (message: string, error: unknown, retry: () => void) =>
      set({ failure: toFailure(message, error, retry) });

    /** Runs a deletion and reads again, saying so if it fails. */
    async function deleteAndLoad(
      message: string,
      run: () => Promise<void>,
      retry: () => void,
    ): Promise<boolean> {
      try {
        await run();
      } catch (error) {
        fail(message, error, retry);
        return false;
      }
      await get().load();
      return true;
    }

    return {
      actors: [],
      types: [],
      loaded: false,
      failure: null,

      async load() {
        try {
          const [actors, types] = await Promise.all([repository.list(), repository.listTypes()]);
          set({ actors: byName(actors), types: byName(types), loaded: true, failure: null });
        } catch (error) {
          fail("No se pudieron leer los actores.", error, () => void get().load());
        }
      },

      async update(id, changes) {
        await repository.update(id, changes);
        await get().load();
      },

      async countTasks(id, retry) {
        try {
          const count = await repository.countTasks(id);
          set({ failure: null });
          return count;
        } catch (error) {
          fail("No se pudo borrar el actor.", error, retry);
          return null;
        }
      },

      remove: (id) =>
        deleteAndLoad(
          "No se pudo borrar el actor.",
          () => repository.delete(id),
          () => void get().remove(id),
        ),

      async renameType(id, name) {
        await repository.renameType(id, name);
        await get().load();
      },

      removeType: (id) =>
        deleteAndLoad(
          "No se pudo borrar el tipo.",
          () => repository.deleteType(id),
          () => void get().removeType(id),
        ),

      dismissFailure: () => set({ failure: null }),
    };
  });
}

export const useActorStore = createActorStore(actorRepository);
