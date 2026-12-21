import { TagDot } from "../../tags/components/TagDot";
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
    <div role="group" aria-label="Filtrar" className="mt-3 flex flex-wrap items-center gap-1">
      <span className="mr-1 text-sm text-neutral-500">Filtrar:</span>
      {options.map(({ id, name, color }) => (
        <button
          key={id ?? "all"}
          type="button"
          aria-pressed={selected === id}
          onClick={() => onSelect(id)}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-sm ${
            selected === id
              ? "border-neutral-900 font-semibold dark:border-neutral-100"
              : "border-neutral-300 hover:bg-neutral-200 dark:border-neutral-700 dark:hover:bg-neutral-800"
          }`}
        >
          {color && <TagDot color={color} />}
          {name}
        </button>
      ))}
    </div>
  );
}
