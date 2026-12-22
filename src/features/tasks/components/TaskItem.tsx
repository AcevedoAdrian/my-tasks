import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

import { Button } from "../../../components/Button";
import { IconButton } from "../../../components/IconButton";
import { TagChip } from "../../tags/components/TagChip";
import type { Tag } from "../../tags/types";
import { describeDates } from "../dates";
import type { Recent } from "../store";
import type { Task } from "../types";
import { CompletedMark, CompleteToggle } from "./CompleteToggle";

interface Props {
  task: Task;
  /** Shown under the title in views that mix projects. */
  projectName?: string;
  tags: Tag[];
  onToggle: () => void;
  onOpen: () => void;
}

export function TaskItem({ task, projectName, tags, onToggle, onOpen }: Props) {
  const [expanded, setExpanded] = useState(false);
  const completed = task.completedAt !== null;

  return (
    <div className="flex items-start gap-2 py-3">
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpen}
          title={describeDates(task)}
          className="block w-full rounded-sm text-left"
        >
          <span
            className={`block text-task font-semibold break-words ${completed ? "text-muted line-through" : ""}`}
          >
            {task.title}
          </span>
          {projectName && <span className="block text-meta text-muted">{projectName}</span>}
          {tags.length > 0 && (
            <span className="mt-1.5 flex flex-wrap gap-1">
              {tags.map((tag) => (
                <TagChip key={tag.id} name={tag.name} color={tag.color} />
              ))}
            </span>
          )}
        </button>
        {expanded && task.description && (
          <p className="mt-2 text-sm break-words whitespace-pre-wrap">{task.description}</p>
        )}
      </div>
      {task.description && (
        // Pulled up so that the icon lines up with the control, whose row is shorter.
        <span className="-my-1.5">
          <IconButton
            label={expanded ? "Ocultar descripción" : "Ver descripción"}
            icon={expanded ? ChevronUp : ChevronDown}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          />
        </span>
      )}
      <CompleteToggle
        checked={completed}
        label={completed ? `Volver a pendientes: ${task.title}` : `Completar: ${task.title}`}
        onChange={onToggle}
      />
    </div>
  );
}

export function RecentItem({ task, action, onUndo }: Recent & { onUndo: () => void }) {
  return (
    <div role="status" className="flex items-center gap-3 py-3">
      <span className="min-w-0 flex-1 text-task font-semibold break-words text-muted">
        {action === "completed" ? <s>{task.title}</s> : `Tarea borrada: ${task.title}`}
      </span>
      <Button onClick={onUndo}>Deshacer</Button>
      {action === "completed" && <CompletedMark />}
    </div>
  );
}
