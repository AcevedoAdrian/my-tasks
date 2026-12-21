import { Pencil, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { Navigate, useParams } from "react-router";

import { Button } from "../../../components/Button";
import { DeleteDialog } from "../../../components/DeleteDialog";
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
      <header className="flex items-start gap-2">
        <span className="flex h-8 items-center">
          <Users aria-hidden className="size-5 shrink-0" />
        </span>
        <h1 className="mr-auto min-w-0 text-2xl font-semibold break-words">{label}</h1>
        <Button aria-label="Editar actor" onClick={() => setEditing(true)}>
          <Pencil aria-hidden className="size-4" />
        </Button>
        <Button aria-label="Borrar actor" onClick={() => void askToDelete()}>
          <Trash2 aria-hidden className="size-4" />
        </Button>
      </header>
      <TaskList key={id} actorId={id} />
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
