import { HardDrive } from "lucide-react";

import { useBackupStore } from "../store";

export function BackupsButton() {
  const show = useBackupStore((state) => state.show);

  return (
    <button
      type="button"
      onClick={show}
      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors duration-150 hover:bg-hover"
    >
      <HardDrive aria-hidden className="shrink-0 text-muted" />
      Respaldos
    </button>
  );
}
