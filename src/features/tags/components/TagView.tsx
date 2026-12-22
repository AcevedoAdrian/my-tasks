import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Navigate, useParams } from "react-router";

import { DeleteDialog } from "../../../components/DeleteDialog";
import { IconButton } from "../../../components/IconButton";
import { ViewTitle } from "../../../components/ViewTitle";
import { removalWarning } from "../../../lib/removal";
import { TaskList } from "../../tasks/components/TaskList";
import { useTagStore } from "../store";
import { EditTagDialog } from "./EditTagDialog";
import { TagDot } from "./TagDot";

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
      <TaskList
        key={id}
        tagId={id}
        heading={
          <>
            <span className="flex h-9 items-center">
              <TagDot color={color} />
            </span>
            <ViewTitle>{name}</ViewTitle>
            <IconButton label="Editar etiqueta" icon={Pencil} onClick={() => setEditing(true)} />
            <IconButton label="Borrar etiqueta" icon={Trash2} onClick={() => void askToDelete()} />
          </>
        }
      />
      {editing && <EditTagDialog tag={tag} onClose={() => setEditing(false)} />}
      {deleting !== null && (
        <DeleteDialog
          title={`Borrar "${name}"`}
          warning={removalWarning(deleting, "esta etiqueta")}
          onConfirm={() => void confirmDelete()}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
