import { useEffect, useState } from "react";
import { RouterProvider } from "react-router";

import { DatabaseError } from "./components/DatabaseError";
import { useActorStore } from "./features/actors/store";
import { useProjectStore } from "./features/projects/store";
import { useTagStore } from "./features/tags/store";
import { createRouter } from "./router";

export function App() {
  const [router] = useState(createRouter);
  const load = useProjectStore((state) => state.load);
  const loadTags = useTagStore((state) => state.load);
  const loadActors = useActorStore((state) => state.load);
  const unavailable = useProjectStore((state) => state.unavailable);

  useEffect(() => {
    void load();
    void loadTags();
    void loadActors();
  }, [load, loadTags, loadActors]);

  return (
    <div className="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
      {unavailable ? (
        <DatabaseError path={unavailable.path} detail={unavailable.message} />
      ) : (
        <RouterProvider router={router} />
      )}
    </div>
  );
}
