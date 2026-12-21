import { Users, X } from "lucide-react";
import { type Ref, useState } from "react";

import { Autocomplete } from "../../../components/Autocomplete";
import type { ActorAssignment } from "../../../data/repository";
import { cleanName } from "../../../lib/names";
import { useActorStore } from "../store";
import { assignmentKey, describeActor, suggestActors } from "../suggestions";

interface Props {
  value: ActorAssignment[];
  onChange: (value: ActorAssignment[]) => void;
  /** Asks for the type of a new actor with this name. */
  onCreate: (name: string) => void;
  ref?: Ref<HTMLInputElement>;
}

/** The actors of a task: the chosen ones and a field that suggests the rest. */
export function ActorPicker({ value, onChange, onCreate, ref }: Props) {
  const actors = useActorStore((state) => state.actors);
  const types = useActorStore((state) => state.types);
  const [query, setQuery] = useState("");
  const name = cleanName(query);

  const options = suggestActors(query, actors, types, value).map((option) => ({
    key: option.assignment.id,
    content: <span className="min-w-0 break-words">{option.label}</span>,
    choose: () => {
      onChange([...value, option.assignment]);
      setQuery("");
    },
  }));
  // Offered even if the name exists: another type can have an actor with the same one.
  if (name !== "") {
    options.push({
      key: "create",
      content: <span className="min-w-0 break-words">{`Crear "${name}"`}</span>,
      choose: () => {
        onCreate(name);
        setQuery("");
      },
    });
  }

  return (
    <div className="flex w-full flex-wrap items-center gap-1">
      <Users aria-hidden className="size-4 shrink-0" />
      {value.map((assignment) => {
        const label = describeActor(assignment, actors, types);
        if (!label) return null;
        return (
          <span
            key={assignmentKey(assignment, types)}
            className="inline-flex max-w-full items-center gap-1 rounded-md border border-neutral-300 px-2 py-0.5 text-xs font-medium dark:border-neutral-600"
          >
            <span className="break-all">{label}</span>
            <button
              type="button"
              aria-label={`Quitar actor ${label}`}
              onClick={() => onChange(value.filter((other) => other !== assignment))}
            >
              <X aria-hidden className="size-3" />
            </button>
          </span>
        );
      })}
      <Autocomplete
        ref={ref}
        label="Agregar actor"
        listLabel="Actores sugeridos"
        query={query}
        onQueryChange={setQuery}
        options={options}
      />
    </div>
  );
}
