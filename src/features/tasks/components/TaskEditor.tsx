import { type FormEvent, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";

import { Button } from "../../../components/Button";
import { FIELD } from "../../../components/field";
import { Modal } from "../../../components/Modal";
import { Select } from "../../../components/Select";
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

/** The names of the fields, in a column of their own aligned to the left. */
const LABEL = "text-muted";
/** The number and the year of the A/S have the same width, and the project selector at least that. */
const FIELD_WIDTH = "w-28";
const MIN_FIELD_WIDTH = "min-w-28";

function ErrorText({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-sm text-error">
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
  const projectField = useId();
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
        className="my-3 rounded-xl bg-sheet p-4 shadow-sheet"
      >
        <input
          autoFocus
          aria-label="Título"
          placeholder="Título"
          value={form.title}
          onChange={(event) => change({ title: event.target.value })}
          aria-invalid={errors.title !== undefined}
          className="focus-line w-full bg-transparent text-lg font-semibold placeholder:text-muted"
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
          className="focus-line mt-3 max-h-48 w-full resize-none overflow-y-auto border-y border-divider bg-transparent py-3 text-sm placeholder:text-muted"
        />
        <div className="mt-3 grid grid-cols-[max-content_minmax(0,1fr)] items-center gap-x-3 gap-y-2 text-sm">
          <label htmlFor={projectField} className={LABEL}>
            Proyecto
          </label>
          <Select
            id={projectField}
            value={form.projectId}
            onChange={(event) => change({ projectId: event.target.value })}
            boxClassName={`${MIN_FIELD_WIDTH} max-w-full justify-self-start`}
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </Select>
          <span className={LABEL}>Actores</span>
          <ActorPicker
            ref={actorField}
            value={form.actors}
            onChange={(actors) => change({ actors })}
            onCreate={setNewActor}
          />
          <span className={LABEL}>Etiquetas</span>
          <TagPicker value={form.tags} onChange={(tags) => change({ tags })} />
          <span className={LABEL}>A/S</span>
          <div className="flex items-center gap-2">
            <input
              aria-label="Número de A/S"
              inputMode="numeric"
              value={form.actionNumber}
              onChange={(event) => change({ actionNumber: event.target.value })}
              aria-invalid={errors.actionNumber !== undefined}
              className={`${FIELD} ${FIELD_WIDTH}`}
            />
            /
            <input
              aria-label="Año de A/S"
              inputMode="numeric"
              value={form.actionYear}
              onChange={(event) => change({ actionYear: event.target.value })}
              aria-invalid={errors.actionYear !== undefined}
              className={`${FIELD} ${FIELD_WIDTH}`}
            />
          </div>
          {(errors.actionNumber ?? errors.actionYear) && (
            <div className="col-start-2">
              <ErrorText>{errors.actionNumber}</ErrorText>
              <ErrorText>{errors.actionYear}</ErrorText>
            </div>
          )}
        </div>
        {task && <p className="mt-3 text-xs text-muted">{describeDates(task)}</p>}
        {saveError && (
          <div role="alert" className="mt-3 text-sm text-error">
            <p>No se pudo guardar la tarea.</p>
            <details>
              <summary className="cursor-pointer">Ver detalle</summary>
              <p className="break-words">{saveError}</p>
            </details>
          </div>
        )}
        <div className="mt-4 flex items-center gap-2 border-t border-divider pt-4">
          {task && (
            <Button variant="danger" aria-label="Borrar tarea" onClick={() => setDeleting(true)}>
              Borrar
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
