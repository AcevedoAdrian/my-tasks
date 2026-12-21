import { useState } from "react";

import { NameDialog } from "../../../components/NameDialog";
import { useActorStore } from "../store";
import type { Actor } from "../types";
import { TypeSelect } from "./TypeSelect";

export function EditActorDialog({ actor, onClose }: { actor: Actor; onClose: () => void }) {
  const types = useActorStore((state) => state.types);
  const update = useActorStore((state) => state.update);
  const [typeId, setTypeId] = useState(actor.typeId);

  return (
    <NameDialog
      title="Editar actor"
      submitLabel="Guardar"
      duplicateMessage="Ya existe un actor con ese tipo y nombre."
      initialName={actor.name}
      header={
        <TypeSelect
          options={types.map((type) => ({ value: type.id, label: type.name }))}
          value={typeId}
          onChange={setTypeId}
        />
      }
      onSubmit={(name) => update(actor.id, { name, typeId })}
      onClose={onClose}
    />
  );
}
