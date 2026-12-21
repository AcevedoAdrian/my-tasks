import { Trash2 } from "lucide-react";
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";

import { Button } from "../../../components/Button";
import { Modal } from "../../../components/Modal";
import { ActorPicker } from "../../actors/components/ActorPicker";
import { NewActorDialog } from "../../actors/components/NewActorDialog";
import { useProjectStore } from "../../projects/store";
import { TagPicker } from "../../tags/components/TagPicker";
import { describeDates } from "../dates";
import { useEditorStore } from "../editorStore";
import type { TaskForm } from "../form";
import { useTaskStore } from "../store";
import type { Task } from "../types";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";
import { useEditorGuard } from "./useEditorGuard";

interface Props {
  form: TaskForm;
  /** The saved task being edited. Missing for a new one. */
  task?: Task;
  onCreated?: () => void;
}

const FIELD =
  "rounded-md border border-neutral-300 bg-transparent px-2 py-1 dark:border-neutral-600 dark:bg-neutral-800";

function ErrorText({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-sm text-red-600 dark:text-red-400">
      {children}
    </p>
  );
}

/** Makes a text area as tall as its text, up to the height set in its classes. */
function grow(element: HTMLTextAreaElement | null) {
  if (!element) return;
  element.style.height = "auto";
  element.style.height = `${element.scrollHeight}px`;
}

export function TaskEditor({ form, task, onCreated }: Props) {
  const projects = useProjectStore((state) => state.projects);
  const errors = useEditorStore((state) => state.errors);
  const saveError = useEditorStore((state) => state.saveError);
  const saving = useEditorStore((state) => state.saving);
  const asking = useEditorStore((state) => state.pendingAction !== null);
  const change = useEditorStore((state) => state.change);
  const discard = useEditorStore((state) => state.discard);
  const save = useEditorStore((state) => state.save);
  const requestClose = useEditorStore((state) => state.requestClose);
  const remove = useTaskStore((state) => state.remove);
  const [deleting, setDeleting] = useState(false);
  /** The name written for an actor that is being created. */
  const [newActor, setNewActor] = useState<string | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const actorField = useRef<HTMLInputElement>(null);
  const creatingActor = useRef(false);

  useEditorGuard(container);

  // Back to the field once the dialog is gone, so that Tab goes on from there.
  useEffect(() => {
    if (newActor !== null) creatingActor.current = true;
    else if (creatingActor.current) {
      creatingActor.current = false;
      actorField.current?.focus();
    }
  }, [newActor]);

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    const isNew = form.id === null;
    if ((await save()) && isNew) onCreated?.();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      requestClose(() => {});
    } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void submit();
    }
  }

  function confirmDelete(saved: Task) {
    discard();
    void remove(saved);
  }

  return (
    <div ref={container}>
      <form
        aria-label={form.id === null ? "Nueva tarea" : "Editar tarea"}
        onSubmit={(event) => void submit(event)}
        onKeyDown={onKeyDown}
        noValidate
        className="my-2 rounded-lg border border-neutral-300 p-3 shadow-sm dark:border-neutral-700"
      >
        <input
          autoFocus
          aria-label="Título"
          placeholder="Título"
          value={form.title}
          onChange={(event) => change({ title: event.target.value })}
          aria-invalid={errors.title !== undefined}
          className="w-full bg-transparent text-lg font-medium outline-none"
        />
        <ErrorText>{errors.title}</ErrorText>
        <textarea
          ref={grow}
          aria-label="Descripción"
          placeholder="Descripción"
          rows={2}
          value={form.description}
          onChange={(event) => {
            grow(event.target);
            change({ description: event.target.value });
          }}
          className="mt-2 max-h-48 w-full resize-none overflow-y-auto border-y border-neutral-200 bg-transparent py-2 outline-none dark:border-neutral-700"
        />
        <div className="mt-2 flex flex-col items-start gap-2 text-sm">
          <label className="flex items-center gap-2">
            Proyecto
            <select
              value={form.projectId}
              onChange={(event) => change({ projectId: event.target.value })}
              className={FIELD}
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>
          <ActorPicker
            ref={actorField}
            value={form.actors}
            onChange={(actors) => change({ actors })}
            onCreate={setNewActor}
          />
          <TagPicker value={form.tags} onChange={(tags) => change({ tags })} />
          <div className="flex items-center gap-2">
            A/S
            <input
              aria-label="Número de A/S"
              inputMode="numeric"
              value={form.actionNumber}
              onChange={(event) => change({ actionNumber: event.target.value })}
              aria-invalid={errors.actionNumber !== undefined}
              className={`${FIELD} w-32`}
            />
            /
            <input
              aria-label="Año de A/S"
              inputMode="numeric"
              value={form.actionYear}
              onChange={(event) => change({ actionYear: event.target.value })}
              aria-invalid={errors.actionYear !== undefined}
              className={`${FIELD} w-20`}
            />
          </div>
          <ErrorText>{errors.actionNumber}</ErrorText>
          <ErrorText>{errors.actionYear}</ErrorText>
        </div>
        {task && <p className="mt-2 text-xs text-neutral-500">{describeDates(task)}</p>}
        {saveError && (
          <div role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
            <p>No se pudo guardar la tarea.</p>
            <details>
              <summary>Ver detalle</summary>
              <p className="break-words">{saveError}</p>
            </details>
          </div>
        )}
        <div className="mt-3 flex items-center justify-end gap-2">
          {task && (
            <Button aria-label="Borrar tarea" onClick={() => setDeleting(true)}>
              <Trash2 aria-hidden className="size-4" />
            </Button>
          )}
          <span className="mr-auto" />
          <Button onClick={discard}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saveError ? "Reintentar" : "Guardar"}
          </Button>
        </div>
      </form>
      {/* Outside the form: its own form cannot be nested in it. */}
      {newActor !== null && (
        <NewActorDialog
          name={newActor}
          selected={form.actors}
          onCreate={(actor) => change({ actors: [...form.actors, actor] })}
          onClose={() => setNewActor(null)}
        />
      )}
      {deleting && task && (
        <Modal title="Borrar tarea" onClose={() => setDeleting(false)}>
          <p className="break-words">¿Borrar "{task.title}"?</p>
          <div className="mt-4 flex justify-end gap-2">
            <Button onClick={() => setDeleting(false)}>Cancelar</Button>
            <Button variant="danger" onClick={() => confirmDelete(task)}>
              Borrar
            </Button>
          </div>
        </Modal>
      )}
      {asking && <UnsavedChangesDialog />}
    </div>
  );
}
