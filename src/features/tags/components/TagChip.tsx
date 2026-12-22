import { X } from "lucide-react";

import { COLOR_STYLES, type TagColor } from "../palette";

interface Props {
  name: string;
  color: TagColor;
  onRemove?: () => void;
}

export function TagChip({ name, color, onRemove }: Props) {
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${COLOR_STYLES[color].chip}`}
    >
      <span className="break-all">{name}</span>
      {onRemove && (
        <button
          type="button"
          aria-label={`Quitar etiqueta ${name}`}
          onClick={onRemove}
          className="rounded-full"
        >
          <X aria-hidden size={12} />
        </button>
      )}
    </span>
  );
}
