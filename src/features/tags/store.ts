import { create } from "zustand";

import type { TagRepository } from "../../data/repository";
import { tagRepository } from "../../data/tauri/tags";
import { type Failure, toFailure } from "../../lib/failure";
import type { TagColor } from "./palette";
import type { Tag } from "./types";

export interface TagState {
  /** Alphabetically. */
  tags: Tag[];
  loaded: boolean;
  failure: Failure | null;
  load: () => Promise<void>;
  /** Throws if the name cannot be used, so the form can show why. */
  add: (name: string, color: TagColor) => Promise<Tag>;
  /** Throws if the name cannot be used, so the form can show why. */
  update: (id: string, changes: { name: string; color: TagColor }) => Promise<void>;
  /** `retry` repeats whatever needed the count, if it cannot be read. */
  countTasks: (id: string, retry: () => void) => Promise<number | null>;
  remove: (id: string) => Promise<boolean>;
  dismissFailure: () => void;
}

export function createTagStore(repository: TagRepository) {
  return create<TagState>()((set, get) => {
    const fail = (message: string, error: unknown, retry: () => void) =>
      set({ failure: toFailure(message, error, retry) });

    return {
      tags: [],
      loaded: false,
      failure: null,

      async load() {
        try {
          const tags = await repository.list();
          set({
            tags: tags.toSorted((a, b) => a.name.localeCompare(b.name, "es")),
            loaded: true,
            failure: null,
          });
        } catch (error) {
          fail("No se pudieron leer las etiquetas.", error, () => void get().load());
        }
      },

      async add(name, color) {
        const tag = await repository.create(name, color);
        await get().load();
        return tag;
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
          fail("No se pudo borrar la etiqueta.", error, retry);
          return null;
        }
      },

      async remove(id) {
        try {
          await repository.delete(id);
        } catch (error) {
          fail("No se pudo borrar la etiqueta.", error, () => void get().remove(id));
          return false;
        }
        await get().load();
        return true;
      },

      dismissFailure: () => set({ failure: null }),
    };
  });
}

export const useTagStore = createTagStore(tagRepository);
