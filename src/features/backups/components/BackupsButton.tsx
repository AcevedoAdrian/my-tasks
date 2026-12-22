import { Archive } from "lucide-react";

import { useBackupStore } from "../store";

export function BackupsButton() {
  const show = useBackupStore((state) => state.show);

  return (
    <button
      type="button"
      onClick={show}
      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-neutral-600 hover:bg-neutral-200 dark:text-neutral-400 dark:hover:bg-neutral-800"
    >
      <Archive aria-hidden className="size-4 shrink-0" />
      Respaldos
    </button>
  );
}
