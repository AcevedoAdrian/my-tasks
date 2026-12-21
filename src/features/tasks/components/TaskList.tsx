import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useProjectStore } from "../../projects/store";
import { DEFAULT_PROJECT_ID } from "../../projects/types";
import { useEditorStore } from "../editorStore";
import { formFrom, newForm } from "../form";
import { type Recent, useTaskStore } from "../store";
import type { Task } from "../types";
import { TaskEditor } from "./TaskEditor";
import { RecentItem, TaskItem } from "./TaskItem";

type Row = { task: Task; recent?: Recent };

const newestFirst = (a: Row, b: Row) =>
  b.task.createdAt.localeCompare(a.task.createdAt) || a.task.id.localeCompare(b.task.id);

/** The tasks of a project, or all of them without `projectId`. */
export function TaskList({ projectId }: { projectId?: string }) {
  const { view, pending, completed, loaded, recent } = useTaskStore();
  const show = useTaskStore((state) => state.show);
  const complete = useTaskStore((state) => state.complete);
  const reopen = useTaskStore((state) => state.reopen);
  const undo = useTaskStore((state) => state.undo);
  const projects = useProjectStore((state) => state.projects);
  const form = useEditorStore((state) => state.form);
  const open = useEditorStore((state) => state.open);
  const discard = useEditorStore((state) => state.discard);
  const [showCompleted, setShowCompleted] = useState(false);
  const addButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    void show(projectId ? { kind: "project", projectId } : { kind: "all" });
    return () => discard();
  }, [projectId, show, discard]);

  // Until `show` runs, the store still holds the tasks of the previous view.
  const viewProject = view?.kind === "project" ? view.projectId : undefined;
  if (!view || viewProject !== projectId) return null;

  const inView = (task: Task) => !projectId || task.projectId === projectId;
  const rows: Row[] = [
    ...pending.filter((task) => !recent[task.id]).map((task) => ({ task })),
    ...Object.values(recent)
      .filter((entry) => inView(entry.task))
      .map((entry) => ({ task: entry.task, recent: entry })),
  ].toSorted(newestFirst);

  const projectName = (task: Task) =>
    projectId ? undefined : projects.find((project) => project.id === task.projectId)?.name;

  function renderTask(task: Task, onToggle: () => void) {
    if (form?.id === task.id) return <TaskEditor form={form} task={task} />;
    return (
      <TaskItem
        task={task}
        projectName={projectName(task)}
        onToggle={onToggle}
        onOpen={() => open(formFrom(task, new Date().getFullYear()))}
      />
    );
  }

  return (
    <section className="mt-4">
      <button
        ref={addButton}
        type="button"
        onClick={() => open(newForm(projectId ?? DEFAULT_PROJECT_ID, new Date().getFullYear()))}
        className="flex items-center gap-2 rounded-md px-2 py-1.5 text-blue-600 hover:bg-neutral-200 dark:text-blue-400 dark:hover:bg-neutral-800"
      >
        <Plus aria-hidden className="size-4" />
        Agregar tarea
      </button>
      {form?.id === null && <TaskEditor form={form} onCreated={() => addButton.current?.focus()} />}
      {loaded && rows.length === 0 && (
        <p className="mt-4 text-neutral-500">
          {completed.length > 0 ? "✓ Todo al día" : "Sin tareas"}
        </p>
      )}
      <ul aria-label="Pendientes" className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {rows.map(({ task, recent: entry }) => (
          <li key={task.id}>
            {entry ? (
              <RecentItem {...entry} onUndo={() => void undo(task.id)} />
            ) : (
              renderTask(task, () => void complete(task))
            )}
          </li>
        ))}
      </ul>
      {completed.length > 0 && (
        <>
          <button
            type="button"
            aria-expanded={showCompleted}
            onClick={() => setShowCompleted(!showCompleted)}
            className="mt-6 text-sm text-neutral-500 hover:underline"
          >
            {showCompleted ? "Ocultar" : "Mostrar"} completadas ({completed.length})
          </button>
          {showCompleted && (
            <ul
              aria-label="Completadas"
              className="divide-y divide-neutral-200 dark:divide-neutral-800"
            >
              {completed
                .filter((task) => !recent[task.id])
                .map((task) => (
                  <li key={task.id}>{renderTask(task, () => void reopen(task))}</li>
                ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
