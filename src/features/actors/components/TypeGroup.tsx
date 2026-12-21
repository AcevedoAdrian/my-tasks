import { ChevronDown, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { Button } from "../../../components/Button";
import { DeleteDialog } from "../../../components/DeleteDialog";
import { Modal } from "../../../components/Modal";
import { NameDialog } from "../../../components/NameDialog";
import { useActorStore } from "../store";
import type { Actor, ActorType } from "../types";

interface Props {
  type: ActorType;
  /** The actors to show, which a search can narrow. */
  actors: Actor[];
  collapsed: boolean;
  onToggle: () => void;
}

/** A type with its actors. */
export function TypeGroup({ type, actors, collapsed, onToggle }: Props) {
  const inUse = useActorStore((state) => state.actors.some((actor) => actor.typeId === type.id));
  const rename = useActorStore((state) => state.renameType);
  const remove = useActorStore((state) => state.removeType);
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const Chevron = collapsed ? ChevronRight : ChevronDown;

  function confirmDelete() {
    setDeleting(false);
    void remove(type.id);
  }

  return (
    <section aria-label={type.name} className="mt-4">
      <header className="flex items-center gap-1">
        <h2 className="mr-auto min-w-0">
          <button
            type="button"
            aria-expanded={!collapsed}
            onClick={onToggle}
            className="flex items-center gap-2 text-left font-semibold"
          >
            <Chevron aria-hidden className="size-4 shrink-0" />
            <span className="break-words">{type.name}</span>
          </button>
        </h2>
        <Button aria-label={`Renombrar tipo ${type.name}`} onClick={() => setRenaming(true)}>
          <Pencil aria-hidden className="size-4" />
        </Button>
        <Button aria-label={`Borrar tipo ${type.name}`} onClick={() => setDeleting(true)}>
          <Trash2 aria-hidden className="size-4" />
        </Button>
      </header>
      {!collapsed && (
        <ul>
          {actors.map((actor) => (
            <li key={actor.id}>
              <Link
                to={`/actors/${actor.id}`}
                className="flex gap-2 rounded-md py-1.5 pr-2 pl-6 hover:bg-neutral-200 dark:hover:bg-neutral-800"
              >
                <span className="min-w-0 break-words">{actor.name}</span>
                {actor.pendingCount > 0 && (
                  <span className="ml-auto text-neutral-500">{actor.pendingCount}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {renaming && (
        <NameDialog
          title="Renombrar tipo"
          submitLabel="Guardar"
          duplicateMessage="Ya existe un tipo con ese nombre."
          initialName={type.name}
          onSubmit={(name) => rename(type.id, name)}
          onClose={() => setRenaming(false)}
        />
      )}
      {deleting &&
        (inUse ? (
          <Modal title={`Borrar "${type.name}"`} onClose={() => setDeleting(false)}>
            <p>Este tipo tiene actores. Primero hay que borrarlos o cambiarles el tipo.</p>
            <div className="mt-4 flex justify-end">
              <Button variant="primary" onClick={() => setDeleting(false)}>
                Entendido
              </Button>
            </div>
          </Modal>
        ) : (
          <DeleteDialog
            title={`Borrar "${type.name}"`}
            warning="Ningún actor tiene este tipo."
            onConfirm={confirmDelete}
            onClose={() => setDeleting(false)}
          />
        ))}
    </section>
  );
}
