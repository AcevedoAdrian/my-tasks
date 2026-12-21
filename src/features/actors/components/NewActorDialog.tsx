import { useState } from "react";

import { NameDialog } from "../../../components/NameDialog";
import type { ActorAssignment } from "../../../data/repository";
import { cleanName, toNameKey } from "../../../lib/names";
import { useActorStore } from "../store";
import { isTaken, type TypeChoice } from "../suggestions";
import { TypeSelect } from "./TypeSelect";

const NEW_TYPE = "new-type";

interface Props {
  name: string;
  /** The actors already in the form, whose new types can be chosen too. */
  selected: ActorAssignment[];
  onCreate: (assignment: ActorAssignment) => void;
  onClose: () => void;
}

/** Asks for the type and name of an actor. Nothing is saved until the task is. */
export function NewActorDialog({ name, selected, onCreate, onClose }: Props) {
  const actors = useActorStore((state) => state.actors);
  const types = useActorStore((state) => state.types);
  const pendingTypes = selected.flatMap((actor) => ("typeName" in actor ? [actor.typeName] : []));
  const choices = [
    ...types.map((type) => ({ value: type.id, label: type.name, choice: { typeId: type.id } })),
    ...[...new Set(pendingTypes)].map((typeName) => ({
      value: `pending:${typeName}`,
      label: cleanName(typeName),
      choice: { typeName },
    })),
  ].toSorted((a, b) => a.label.localeCompare(b.label, "es"));
  const [type, setType] = useState(choices[0]?.value ?? NEW_TYPE);
  const [typeName, setTypeName] = useState("");

  /** A written name that a type already has means that type. */
  function chosenType(): TypeChoice {
    if (type !== NEW_TYPE) {
      return choices.find((option) => option.value === type)?.choice ?? { typeName };
    }
    const existing = choices.find((option) => toNameKey(option.label) === toNameKey(typeName));
    return existing?.choice ?? { typeName: cleanName(typeName) };
  }

  function problem(actorName: string): string | null {
    if (type === NEW_TYPE && cleanName(typeName) === "") return "Escribí el nombre del tipo.";
    if (isTaken(actorName, chosenType(), actors, types, selected)) {
      return "Ya existe un actor con ese tipo y nombre.";
    }
    return null;
  }

  return (
    <NameDialog
      title="Nuevo actor"
      submitLabel="Crear"
      duplicateMessage="Ya existe un actor con ese tipo y nombre."
      initialName={name}
      validate={problem}
      onSubmit={(actorName) => {
        onCreate({ name: cleanName(actorName), ...chosenType() });
        return Promise.resolve();
      }}
      onClose={onClose}
      header={
        <>
          <TypeSelect
            options={[...choices, { value: NEW_TYPE, label: "Nuevo tipo…" }]}
            value={type}
            onChange={setType}
          />
          {type === NEW_TYPE && (
            <label className="mb-3 block text-sm">
              Nombre del tipo
              <input
                value={typeName}
                onChange={(event) => setTypeName(event.target.value)}
                className="mt-1 w-full rounded-md border border-neutral-300 bg-transparent px-2 py-1.5 text-base dark:border-neutral-600"
              />
            </label>
          )}
        </>
      }
    />
  );
}
