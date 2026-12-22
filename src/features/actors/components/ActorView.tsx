import { Pencil, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { Navigate, useParams } from "react-router";

import { DeleteDialog } from "../../../components/DeleteDialog";
import { IconButton } from "../../../components/IconButton";
import { ViewTitle } from "../../../components/ViewTitle";
import { removalWarning } from "../../../lib/removal";
import { TaskList } from "../../tasks/components/TaskList";
import { useActorStore } from "../store";
import { describeActor } from "../suggestions";
import { EditActorDialog } from "./EditActorDialog";

export function ActorView() {
  const { actorId } = useParams();
  const actors = useActorStore((state) => state.actors);
  const types = useActorStore((state) => state.types);
  const loaded = useActorStore((state) => state.loaded);
  const countTasks = useActorStore((state) => state.countTasks);
  const remove = useActorStore((state) => state.remove);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const actor = actors.find((candidate) => candidate.id === actorId);

  // A deleted actor no longer has a view: go back to the list.
  if (!actor) return loaded ? <Navigate to="/actors" replace /> : null;

  const { id } = actor;
  const label = describeActor({ id }, actors, types) ?? actor.name;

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
        actorId={id}
        heading={
          <>
            <span className="flex h-9 items-center text-muted">
              <Users aria-hidden className="shrink-0" />
            </span>
            <ViewTitle>{label}</ViewTitle>
            <IconButton label="Editar actor" icon={Pencil} onClick={() => setEditing(true)} />
            <IconButton label="Borrar actor" icon={Trash2} onClick={() => void askToDelete()} />
          </>
        }
      />
      {editing && <EditActorDialog actor={actor} onClose={() => setEditing(false)} />}
      {deleting !== null && (
        <DeleteDialog
          title={`Borrar "${label}"`}
          warning={removalWarning(deleting, "este actor")}
          onConfirm={() => void confirmDelete()}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
