import { LucideProvider } from "lucide-react";
import { useEffect, useState } from "react";
import { RouterProvider } from "react-router";

import { DatabaseError } from "./components/DatabaseError";
import { showWindow } from "./data/tauri/window";
import { BackupsDialog } from "./features/backups/components/BackupsDialog";
import { useBackupStore } from "./features/backups/store";
import { useActorStore } from "./features/actors/store";
import { useProjectStore } from "./features/projects/store";
import { useTagStore } from "./features/tags/store";
import { createRouter } from "./router";

/** Every icon, unless it says otherwise. See docs/guia-de-estilos.md. */
const ICON_SIZE = 18;
const ICON_STROKE = 1.75;

export function App() {
  const [router] = useState(createRouter);
  const load = useProjectStore((state) => state.load);
  const loadTags = useTagStore((state) => state.load);
  const loadActors = useActorStore((state) => state.load);
  const unavailable = useProjectStore((state) => state.unavailable);
  const loadBackupFailure = useBackupStore((state) => state.loadAutomaticFailure);
  const backupsOpen = useBackupStore((state) => state.open);

  // Once there is something drawn, so that the window never shows up blank.
  useEffect(() => {
    void showWindow();
  }, []);

  useEffect(() => {
    void load();
    void loadTags();
    void loadActors();
    void loadBackupFailure();
  }, [load, loadTags, loadActors, loadBackupFailure]);

  return (
    <LucideProvider size={ICON_SIZE} strokeWidth={ICON_STROKE}>
      {unavailable ? (
        <DatabaseError path={unavailable.path} detail={unavailable.message} />
      ) : (
        <RouterProvider router={router} />
      )}
      {backupsOpen && <BackupsDialog />}
    </LucideProvider>
  );
}
