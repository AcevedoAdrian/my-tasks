import { Check } from "lucide-react";

const CHECK_SIZE = 14;
const CHECK_STROKE = 3;

interface Props {
  checked: boolean;
  label: string;
  onChange: () => void;
}

/** The round control at the end of each task: empty while pending, green when done. */
export function CompleteToggle({ checked, label, onChange }: Props) {
  return (
    <span className="relative inline-flex size-6 shrink-0">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-label={label}
        className="peer size-6 cursor-pointer appearance-none rounded-full border-2 border-control transition-colors duration-200 checked:border-success checked:bg-success hover:not-checked:border-primary hover:not-checked:bg-selected"
      />
      <Check
        aria-hidden
        size={CHECK_SIZE}
        strokeWidth={CHECK_STROKE}
        className="pointer-events-none absolute inset-0 m-auto text-on-success opacity-0 transition-opacity duration-200 peer-checked:opacity-100"
      />
    </span>
  );
}

/** The control of a task that was just completed: it fills in while the undo lasts. */
export function CompletedMark() {
  return (
    <span
      aria-hidden
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-success bg-success text-on-success motion-safe:animate-fill"
    >
      <Check size={CHECK_SIZE} strokeWidth={CHECK_STROKE} className="motion-safe:animate-check" />
    </span>
  );
}
