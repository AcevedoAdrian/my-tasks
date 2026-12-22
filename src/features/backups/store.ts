import { create } from "zustand";

import { type BackupRepository, InvalidBackupError } from "../../data/repository";
import { backupRepository } from "../../data/tauri/backups";
import { reloadApp } from "../../data/tauri/window";
import { errorDetail, type Failure } from "../../lib/failure";

export type BackupStep =
  /** Choosing between exporting and restoring. */
  | "menu"
  /** A copy was chosen and the user has to confirm replacing the data. */
  | "confirm"
  | "restored";

export interface BackupState {
  open: boolean;
  step: BackupStep;
  /** An export or a restore is running. */
  busy: boolean;
  /** The last copy exported. */
  exportedTo: string | null;
  /** The copy chosen to restore. */
  file: string | null;
  /** Where the data that the restore replaced were kept. */
  keptAt: string | null;
  error: Failure | null;
  /** Today's automatic backup failed. */
  automaticFailure: Failure | null;
  show: () => void;
  /** After a restore, loads the app again: what is on screen is no longer the data. */
  close: () => void;
  exportCopy: () => Promise<void>;
  chooseRestore: () => Promise<void>;
  cancelRestore: () => void;
  confirmRestore: () => Promise<void>;
  loadAutomaticFailure: () => Promise<void>;
  dismissAutomaticFailure: () => void;
}

const CLOSED = {
  open: false,
  step: "menu" as BackupStep,
  busy: false,
  exportedTo: null,
  file: null,
  keptAt: null,
  error: null,
};

const AUTOMATIC_FAILURE_MESSAGE =
  "No se pudo hacer la copia automática de hoy. Tus datos están bien. Para guardar una copia, usá Respaldos.";

export function createBackupStore(repository: BackupRepository, reload: () => void) {
  return create<BackupState>()((set, get) => {
    const fail = (message: string, error: unknown) =>
      set({ busy: false, error: { message, detail: errorDetail(error) } });

    return {
      ...CLOSED,
      automaticFailure: null,

      show: () => set({ ...CLOSED, open: true }),

      close() {
        if (get().step === "restored") reload();
        else set(CLOSED);
      },

      async exportCopy() {
        if (get().busy) return;
        set({ busy: true, error: null, exportedTo: null });
        try {
          const path = await repository.chooseExportFile();
          if (path) await repository.exportTo(path);
          set({ busy: false, exportedTo: path });
        } catch (error) {
          fail("No se pudo exportar la copia.", error);
        }
      },

      async chooseRestore() {
        if (get().busy) return;
        set({ busy: true, error: null, exportedTo: null });
        try {
          const file = await repository.chooseRestoreFile();
          set(file ? { busy: false, step: "confirm", file } : { busy: false });
        } catch (error) {
          fail("No se pudo elegir el archivo.", error);
        }
      },

      cancelRestore: () => set({ step: "menu", file: null }),

      async confirmRestore() {
        const { file, busy } = get();
        if (!file || busy) return;
        set({ busy: true, error: null });
        try {
          const keptAt = await repository.restoreFrom(file);
          set({ busy: false, step: "restored", keptAt });
        } catch (error) {
          set({ step: "menu", file: null });
          fail(
            error instanceof InvalidBackupError
              ? "Ese archivo no es una copia válida de Mis tareas. No se cambió nada."
              : "No se pudo restaurar la copia.",
            error,
          );
        }
      },

      async loadAutomaticFailure() {
        try {
          const reason = await repository.automaticBackupFailure();
          if (reason) {
            set({ automaticFailure: { message: AUTOMATIC_FAILURE_MESSAGE, detail: reason } });
          }
        } catch {
          // Without the answer there is nothing to warn about, and the app works the same.
        }
      },

      dismissAutomaticFailure: () => set({ automaticFailure: null }),
    };
  });
}

export const useBackupStore = createBackupStore(backupRepository, () => reloadApp());
