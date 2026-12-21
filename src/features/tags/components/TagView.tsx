import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Navigate, useParams } from "react-router";

import { Button } from "../../../components/Button";
import { Modal } from "../../../components/Modal";
import { TaskList } from "../../tasks/components/TaskList";
import { useTagStore } from "../store";
import { EditTagDialog } from "./EditTagDialog";
import { TagDot } from "./TagDot";

function deletionWarning(count: number): string {
  if (count === 0) return "Ninguna tarea tiene esta etiqueta.";
  return `Se va a quitar de ${count} ${count === 1 ? "tarea" : "tareas"}.`;
}

export function TagView() {
  const { tagId } = useParams();
  const tag = useTagStore((state) => state.tags.find((candidate) => candidate.id === tagId));
  const loaded = useTagStore((state) => state.loaded);
  const countTasks = useTagStore((state) => state.countTasks);
  const remove = useTagStore((state) => state.remove);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);

  // A deleted tag no longer has a view: go back to "Todas".
  if (!tag) return loaded ? <Navigate to="/" replace /> : null;

  const { id, name, color } = tag;

  async function askToDelete() {
    setDeleting(await countTasks(id, () => void askToDelete()));
  }

  async function confirmDelete() {
    setDeleting(null);
    await remove(id);
  }

  return (
    <>
      <header className="flex items-start gap-2">
        <span className="flex h-8 items-center">
          <TagDot color={color} />
        </span>
        <h1 className="mr-auto min-w-0 text-2xl font-semibold break-words">{name}</h1>
        <Button aria-label="Editar etiqueta" onClick={() => setEditing(true)}>
          <Pencil aria-hidden className="size-4" />
        </Button>
        <Button aria-label="Borrar etiqueta" onClick={() => void askToDelete()}>
          <Trash2 aria-hidden className="size-4" />
        </Button>
      </header>
      <TaskList key={id} tagId={id} />
      {editing && <EditTagDialog tag={tag} onClose={() => setEditing(false)} />}
      {deleting !== null && (
        <Modal title={`Borrar "${name}"`} onClose={() => setDeleting(null)}>
          <p>{deletionWarning(deleting)}</p>
          <div className="mt-4 flex justify-end gap-2">
            <Button onClick={() => setDeleting(null)}>Cancelar</Button>
            <Button variant="danger" onClick={() => void confirmDelete()}>
              Borrar
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
