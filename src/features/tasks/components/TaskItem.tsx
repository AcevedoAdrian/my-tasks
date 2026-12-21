import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

import { Button } from "../../../components/Button";
import { describeDates } from "../dates";
import type { Recent } from "../store";
import type { Task } from "../types";

interface Props {
  task: Task;
  /** Shown under the title in views that mix projects. */
  projectName?: string;
  onToggle: () => void;
  onOpen: () => void;
}

export function TaskItem({ task, projectName, onToggle, onOpen }: Props) {
  const [expanded, setExpanded] = useState(false);
  const completed = task.completedAt !== null;
  const Chevron = expanded ? ChevronUp : ChevronDown;

  return (
    <div className="flex items-start gap-3 py-2">
      <input
        type="checkbox"
        checked={completed}
        onChange={onToggle}
        aria-label={completed ? `Volver a pendientes: ${task.title}` : `Completar: ${task.title}`}
        className="mt-1.5 size-4 shrink-0"
      />
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpen}
          title={describeDates(task)}
          className="block w-full text-left"
        >
          <span className={`block break-words ${completed ? "text-neutral-500 line-through" : ""}`}>
            {task.title}
          </span>
          {projectName && <span className="block text-sm text-neutral-500">{projectName}</span>}
        </button>
        {expanded && task.description && (
          <p className="mt-1 text-sm break-words whitespace-pre-wrap">{task.description}</p>
        )}
      </div>
      {task.description && (
        <Button
          aria-label={expanded ? "Ocultar descripción" : "Ver descripción"}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <Chevron aria-hidden className="size-4" />
        </Button>
      )}
    </div>
  );
}

export function RecentItem({ task, action, onUndo }: Recent & { onUndo: () => void }) {
  return (
    <div role="status" className="flex items-center gap-3 py-2">
      <span className="min-w-0 flex-1 break-words text-neutral-500">
        {action === "completed" ? <s>{task.title}</s> : `Tarea borrada: ${task.title}`}
      </span>
      <Button onClick={onUndo}>Deshacer</Button>
    </div>
  );
}
