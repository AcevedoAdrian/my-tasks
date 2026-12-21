import { useState } from "react";

import { Button } from "../../../components/Button";
import { Modal } from "../../../components/Modal";
import type { TaskCount } from "../../../data/repository";

interface Props {
  name: string;
  count: TaskCount;
  onConfirm: (tasks: "move" | "delete") => void;
  onClose: () => void;
}

const OPTIONS = [
  { value: "move", label: "Dejarlas sin proyecto" },
  { value: "delete", label: "Borrarlas también" },
] as const;

function plural(amount: number, word: string): string {
  return `${amount} ${word}${amount === 1 ? "" : "s"}`;
}

function summary({ pending, completed }: TaskCount): string {
  const total = plural(pending + completed, "tarea");
  return `Este proyecto tiene ${total} (${plural(pending, "pendiente")} y ${plural(completed, "completada")}).`;
}

export function DeleteProjectDialog({ name, count, onConfirm, onClose }: Props) {
  const [tasks, setTasks] = useState<"move" | "delete">("move");
  const hasTasks = count.pending + count.completed > 0;

  return (
    <Modal title={`Borrar "${name}"`} onClose={onClose}>
      {hasTasks ? (
        <fieldset>
          <legend className="mb-2">{summary(count)}</legend>
          {OPTIONS.map((option) => (
            <label key={option.value} className="flex items-center gap-2 py-1">
              <input
                type="radio"
                name="tasks"
                checked={tasks === option.value}
                onChange={() => setTasks(option.value)}
              />
              {option.label}
            </label>
          ))}
        </fieldset>
      ) : (
        <p>El proyecto no tiene tareas.</p>
      )}
      <div className="mt-4 flex justify-end gap-2">
        <Button onClick={onClose}>Cancelar</Button>
        <Button variant="danger" onClick={() => onConfirm(tasks)}>
          Borrar
        </Button>
      </div>
    </Modal>
  );
}
