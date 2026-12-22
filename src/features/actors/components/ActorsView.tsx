import { useState } from "react";

import { FIELD } from "../../../components/field";
import { ViewTitle } from "../../../components/ViewTitle";
import { toNameKey } from "../../../lib/names";
import { useActorStore } from "../store";
import { TypeGroup } from "./TypeGroup";

/** Every actor, grouped by type. */
export function ActorsView() {
  const actors = useActorStore((state) => state.actors);
  const types = useActorStore((state) => state.types);
  const loaded = useActorStore((state) => state.loaded);
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const key = toNameKey(query);
  const searching = key !== "";

  // A search shows only the groups with matches; without one, the empty types too.
  const groups = types
    .map((type) => ({
      type,
      actors: actors.filter(
        (actor) => actor.typeId === type.id && toNameKey(actor.name).includes(key),
      ),
    }))
    .filter((group) => !searching || group.actors.length > 0);

  function toggle(id: string) {
    setCollapsed(
      collapsed.includes(id) ? collapsed.filter((other) => other !== id) : [...collapsed, id],
    );
  }

  return (
    <>
      <header className="flex flex-wrap items-start gap-2">
        <ViewTitle>Actores</ViewTitle>
        <input
          type="search"
          aria-label="Buscar actor"
          placeholder="Buscar…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={`${FIELD} text-sm placeholder:text-muted`}
        />
      </header>
      {groups.map((group) => (
        <TypeGroup
          key={group.type.id}
          {...group}
          // Matches are never hidden inside a collapsed group.
          collapsed={!searching && collapsed.includes(group.type.id)}
          onToggle={() => toggle(group.type.id)}
        />
      ))}
      {loaded && searching && groups.length === 0 && (
        <p className="mt-4 text-muted">Ningún actor con ese nombre</p>
      )}
    </>
  );
}
