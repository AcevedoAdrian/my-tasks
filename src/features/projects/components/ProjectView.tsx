import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Navigate, useParams } from "react-router";

import { Button } from "../../../components/Button";
import { NameDialog } from "../../../components/NameDialog";
import type { TaskCount } from "../../../data/repository";
import { TaskList } from "../../tasks/components/TaskList";
import { useProjectStore } from "../store";
import { DEFAULT_PROJECT_ID } from "../types";
import { DeleteProjectDialog } from "./DeleteProjectDialog";

export function ProjectView() {
  const { projectId } = useParams();
  const project = useProjectStore((state) =>
    state.projects.find((candidate) => candidate.id === projectId),
  );
  const loaded = useProjectStore((state) => state.loaded);
  const rename = useProjectStore((state) => state.rename);
  const remove = useProjectStore((state) => state.remove);
  const countTasks = useProjectStore((state) => state.countTasks);
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState<TaskCount | null>(null);

  // A deleted project no longer has a view: go back to "Todas".
  if (!project) return loaded ? <Navigate to="/" replace /> : null;

  const { id, name } = project;

  async function askToDelete() {
    setDeleting(await countTasks(id, () => void askToDelete()));
  }

  async function confirmDelete(tasks: "move" | "delete") {
    setDeleting(null);
    await remove(id, tasks);
  }

  return (
    <>
      <header className="flex items-start gap-2">
        <h1 className="mr-auto min-w-0 text-2xl font-semibold break-words">{name}</h1>
        {id !== DEFAULT_PROJECT_ID && (
          <>
            <Button aria-label="Renombrar proyecto" onClick={() => setRenaming(true)}>
              <Pencil aria-hidden className="size-4" />
            </Button>
            <Button aria-label="Borrar proyecto" onClick={() => void askToDelete()}>
              <Trash2 aria-hidden className="size-4" />
            </Button>
          </>
        )}
      </header>
      <TaskList key={id} projectId={id} />
      {renaming && (
        <NameDialog
          duplicateMessage="Ya existe un proyecto con ese nombre."
          title="Renombrar proyecto"
          submitLabel="Guardar"
          initialName={name}
          onSubmit={(newName) => rename(id, newName)}
          onClose={() => setRenaming(false)}
        />
      )}
      {deleting && (
        <DeleteProjectDialog
          name={name}
          count={deleting}
          onConfirm={(tasks) => void confirmDelete(tasks)}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
