import { COLOR_STYLES } from "../../tags/palette";
import type { Tag } from "../../tags/types";

interface Props {
  tags: Tag[];
  /** `null` shows every task. */
  selected: string | null;
  onSelect: (tagId: string | null) => void;
}

export function TagFilter({ tags, selected, onSelect }: Props) {
  const options = [{ id: null, name: "Todas", color: null }, ...tags];

  return (
    <div role="group" aria-label="Filtrar" className="mb-2 flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-sm text-muted">Filtrar:</span>
      {options.map(({ id, name, color }) => (
        <button
          key={id ?? "all"}
          type="button"
          aria-pressed={selected === id}
          onClick={() => onSelect(id)}
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            color ? COLOR_STYLES[color].chip : "bg-selected"
          } ${selected === id ? "font-semibold ring-2 ring-primary" : ""}`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
