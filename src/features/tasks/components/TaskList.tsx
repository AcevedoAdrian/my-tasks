import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { Button } from "../../../components/Button";
import type { TaskView } from "../../../data/repository";
import { useProjectStore } from "../../projects/store";
import { DEFAULT_PROJECT_ID } from "../../projects/types";
import { useTagStore } from "../../tags/store";
import { useEditorStore } from "../editorStore";
import { formFrom, newForm } from "../form";
import { type Recent, useTaskStore } from "../store";
import type { Task } from "../types";
import { TagFilter } from "./TagFilter";
import { TaskEditor } from "./TaskEditor";
import { RecentItem, TaskItem } from "./TaskItem";
import { TaskListSkeleton } from "./TaskListSkeleton";

type Row = { task: Task; recent?: Recent };

const LIST = "divide-y divide-divider";

const newestFirst = (a: Row, b: Row) =>
  b.task.createdAt.localeCompare(a.task.createdAt) || a.task.id.localeCompare(b.task.id);

/** The tasks of a project, a tag or an actor, or all of them without any. */
interface Filters {
  projectId?: string;
  tagId?: string;
  actorId?: string;
}

interface Props extends Filters {
  /** The title of the view and its actions, shown next to "Agregar tarea". */
  heading: ReactNode;
}

function viewOf({ projectId, tagId, actorId }: Filters): TaskView {
  if (projectId) return { kind: "project", projectId };
  if (tagId) return { kind: "tag", tagId };
  if (actorId) return { kind: "actor", actorId };
  return { kind: "all" };
}

export function TaskList({ heading, projectId, tagId, actorId }: Props) {
  const { view, pending, completed, loaded, everLoaded, recent } = useTaskStore();
  const show = useTaskStore((state) => state.show);
  const complete = useTaskStore((state) => state.complete);
  const reopen = useTaskStore((state) => state.reopen);
  const undo = useTaskStore((state) => state.undo);
  const projects = useProjectStore((state) => state.projects);
  const tags = useTagStore((state) => state.tags);
  const form = useEditorStore((state) => state.form);
  const open = useEditorStore((state) => state.open);
  const discard = useEditorStore((state) => state.discard);
  const [showCompleted, setShowCompleted] = useState(false);
  const [chosenFilter, setChosenFilter] = useState<string | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    void show(viewOf({ projectId, tagId, actorId }));
    return () => discard();
  }, [projectId, tagId, actorId, show, discard]);

  // Until `show` runs, the store still holds the tasks of the previous view.
  const wanted = viewOf({ projectId, tagId, actorId });
  const ready = view !== null && JSON.stringify(view) === JSON.stringify(wanted);

  // Only a project view filters. A tag deleted meanwhile stops filtering.
  const filter = tags.some((tag) => tag.id === chosenFilter) ? chosenFilter : null;
  const matchesFilter = (task: Task) => !filter || task.tagIds.includes(filter);
  const filterTags = projectId
    ? tags.filter(
        (tag) => tag.id === filter || pending.some((task) => task.tagIds.includes(tag.id)),
      )
    : [];

  const inView = (task: Task) =>
    (!projectId || task.projectId === projectId) &&
    (!tagId || task.tagIds.includes(tagId)) &&
    (!actorId || task.actorIds.includes(actorId));
  const rows: Row[] = [
    ...pending.filter((task) => !recent[task.id]).map((task) => ({ task })),
    ...Object.values(recent)
      .filter((entry) => inView(entry.task))
      .map((entry) => ({ task: entry.task, recent: entry })),
  ]
    .filter((row) => matchesFilter(row.task))
    .toSorted(newestFirst);
  const done = completed.filter(matchesFilter);

  const projectName = (task: Task) =>
    projectId ? undefined : projects.find((project) => project.id === task.projectId)?.name;

  function emptyMessage() {
    if (done.length > 0) return "✓ Todo al día";
    return filter ? "Ninguna tarea con este filtro" : "Sin tareas";
  }

  function addTask() {
    const tag = tagId ?? filter;
    const preset = {
      tags: tag ? [{ id: tag }] : [],
      actors: actorId ? [{ id: actorId }] : [],
    };
    open(newForm(projectId ?? DEFAULT_PROJECT_ID, new Date().getFullYear(), preset));
  }

  function renderTask(task: Task, onToggle: () => void) {
    if (form?.id === task.id) return <TaskEditor form={form} task={task} />;
    return (
      <TaskItem
        task={task}
        projectName={projectName(task)}
        tags={tags.filter((tag) => task.tagIds.includes(tag.id))}
        onToggle={onToggle}
        onOpen={() => open(formFrom(task, new Date().getFullYear()))}
      />
    );
  }

  const Chevron = showCompleted ? ChevronDown : ChevronRight;

  return (
    <>
      {/* A container, so that a narrow panel leaves only the "+" and the title has room. */}
      <header className="@container flex items-start gap-2">
        {heading}
        <Button
          ref={addButton}
          variant="primary"
          onClick={addTask}
          title="Agregar tarea"
          className="@max-xl:w-9 @max-xl:rounded-full @max-xl:px-0"
        >
          <Plus aria-hidden className="-ml-1 @max-xl:ml-0" />
          <span className="@max-xl:sr-only">Agregar tarea</span>
        </Button>
      </header>
      {!everLoaded && <TaskListSkeleton />}
      {ready && everLoaded && (
        <section className="mt-8">
          {filterTags.length > 0 && (
            <TagFilter tags={filterTags} selected={filter} onSelect={setChosenFilter} />
          )}
          {form?.id === null && (
            <TaskEditor form={form} onCreated={() => addButton.current?.focus()} />
          )}
          {loaded && rows.length === 0 && <p className="text-muted">{emptyMessage()}</p>}
          <ul aria-label="Pendientes" className={LIST}>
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
          {done.length > 0 && (
            // The line closes the pending tasks.
            <div className="border-t border-divider pt-4">
              <button
                type="button"
                aria-expanded={showCompleted}
                onClick={() => setShowCompleted(!showCompleted)}
                className="flex items-center gap-1 rounded-sm text-sm font-medium text-muted transition-colors duration-150 hover:text-ink"
              >
                <Chevron aria-hidden size={16} />
                {showCompleted ? "Ocultar" : "Mostrar"} completadas ({done.length})
              </button>
              {showCompleted && (
                <ul aria-label="Completadas" className={`mt-2 ${LIST}`}>
                  {done
                    .filter((task) => !recent[task.id])
                    .map((task) => (
                      <li key={task.id}>{renderTask(task, () => void reopen(task))}</li>
                    ))}
                </ul>
              )}
            </div>
          )}
        </section>
      )}
    </>
  );
}
