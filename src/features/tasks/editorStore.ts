import { create } from "zustand";

import type { TaskDraft } from "../../data/repository";
import { errorDetail } from "../../lib/failure";
import { type FormErrors, isSameForm, type TaskForm, validate } from "./form";
import { useTaskStore } from "./store";

/** The only task editor that can be open at a time. */
export interface EditorState {
  form: TaskForm | null;
  /** The form as it was opened, to know if something changed. */
  initial: TaskForm | null;
  errors: FormErrors;
  /** Why the last save failed. */
  saveError: string | null;
  saving: boolean;
  /** What the user was trying to do when asked about unsaved changes. */
  pendingAction: (() => void) | null;
  open: (form: TaskForm) => void;
  change: (changes: Partial<TaskForm>) => void;
  discard: () => void;
  /** Saves and closes. Returns `false` if the editor stays open. */
  save: () => Promise<boolean>;
  /** Closes the editor and runs `then`, asking first if there are unsaved changes. */
  requestClose: (then: () => void) => void;
  keepEditing: () => void;
  discardAndContinue: () => void;
  saveAndContinue: () => Promise<void>;
}

export function isDirty({ form, initial }: Pick<EditorState, "form" | "initial">): boolean {
  return form !== null && initial !== null && !isSameForm(form, initial);
}

const CLOSED = {
  form: null,
  initial: null,
  errors: {},
  saveError: null,
  saving: false,
  pendingAction: null,
};

export function createEditorStore(save: (draft: TaskDraft) => Promise<void>) {
  return create<EditorState>()((set, get) => ({
    ...CLOSED,

    open: (form) => set({ ...CLOSED, form, initial: form }),

    change: (changes) =>
      set(({ form }) => ({ form: form && { ...form, ...changes }, errors: {}, saveError: null })),

    discard: () => set(CLOSED),

    async save() {
      const { form, saving } = get();
      if (!form || saving) return false;
      const result = validate(form, new Date().getFullYear());
      if ("errors" in result) {
        set({ errors: result.errors });
        return false;
      }
      set({ saving: true, saveError: null });
      try {
        await save(result.draft);
      } catch (error) {
        set({ saving: false, saveError: errorDetail(error) });
        return false;
      }
      set(CLOSED);
      return true;
    },

    requestClose(then) {
      if (isDirty(get())) {
        set({ pendingAction: then });
      } else {
        set(CLOSED);
        then();
      }
    },

    keepEditing: () => set({ pendingAction: null }),

    discardAndContinue() {
      const then = get().pendingAction;
      set(CLOSED);
      then?.();
    },

    async saveAndContinue() {
      const then = get().pendingAction;
      set({ pendingAction: null });
      if (await get().save()) then?.();
    },
  }));
}

export const useEditorStore = createEditorStore((draft) => useTaskStore.getState().save(draft));
