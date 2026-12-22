import { Plus } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  title: string;
  /** Names the round button that creates one more. */
  addLabel: string;
  onAdd: () => void;
  children: ReactNode;
}

/** A list of the sidebar, with its heading and the button to create. */
export function SidebarSection({ title, addLabel, onAdd, children }: Props) {
  return (
    <nav aria-label={title}>
      <div className="flex items-center justify-between px-2.5 pb-1.5">
        <h2 className="font-display text-xs font-semibold tracking-wider text-muted uppercase">
          {title}
        </h2>
        <button
          type="button"
          aria-label={addLabel}
          title={addLabel}
          onClick={onAdd}
          className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-on-primary transition-colors duration-150 hover:bg-primary-hover"
        >
          <Plus aria-hidden size={14} strokeWidth={2.5} />
        </button>
      </div>
      {children}
    </nav>
  );
}
