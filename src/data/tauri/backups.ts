import { z } from "zod";

import type { BackupRepository } from "../repository";
import { command } from "./command";

const path = z.string().nullable();
const nothing = z.unknown();

export const backupRepository: BackupRepository = {
  chooseExportFile: () => command("choose_export_file", path),

  async exportTo(destination) {
    await command("export_backup", nothing, { destination });
  },

  chooseRestoreFile: () => command("choose_restore_file", path),

  restoreFrom: (source) => command("restore_backup", path, { source }),

  automaticBackupFailure: () => command("automatic_backup_failure", path),
};
