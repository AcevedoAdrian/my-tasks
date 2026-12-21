import { useState } from "react";

import { NameDialog } from "../../../components/NameDialog";
import { COLOR_STYLES, TAG_COLORS } from "../palette";
import { useTagStore } from "../store";
import type { Tag } from "../types";

export function EditTagDialog({ tag, onClose }: { tag: Tag; onClose: () => void }) {
  const update = useTagStore((state) => state.update);
  const [color, setColor] = useState(tag.color);

  return (
    <NameDialog
      title="Editar etiqueta"
      submitLabel="Guardar"
      duplicateMessage="Ya existe una etiqueta con ese nombre."
      initialName={tag.name}
      onSubmit={(name) => update(tag.id, { name, color })}
      onClose={onClose}
    >
      <fieldset className="mt-3">
        <legend className="mb-1 text-sm">Color</legend>
        <div className="flex flex-wrap gap-2">
          {TAG_COLORS.map((option) => (
            <input
              key={option}
              type="radio"
              name="color"
              aria-label={COLOR_STYLES[option].label}
              title={COLOR_STYLES[option].label}
              checked={color === option}
              onChange={() => setColor(option)}
              className={`size-6 cursor-pointer appearance-none rounded-full ring-offset-2 checked:ring-2 checked:ring-neutral-900 dark:ring-offset-neutral-800 dark:checked:ring-neutral-100 ${COLOR_STYLES[option].dot}`}
            />
          ))}
        </div>
      </fieldset>
    </NameDialog>
  );
}
