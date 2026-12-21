import { useEffect, useState } from "react";
import { RouterProvider } from "react-router";

import { DatabaseError } from "./components/DatabaseError";
import { useProjectStore } from "./features/projects/store";
import { createRouter } from "./router";

export function App() {
  const [router] = useState(createRouter);
  const load = useProjectStore((state) => state.load);
  const unavailable = useProjectStore((state) => state.unavailable);

  useEffect(() => {
    void load();
  }, [load]);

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
