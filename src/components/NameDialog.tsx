import { type FormEvent, type ReactNode, useState } from "react";

import { DuplicateNameError } from "../data/repository";
import { cleanName } from "../lib/names";
import { Button } from "./Button";
import { FIELD } from "./field";
import { Modal } from "./Modal";

interface Props {
  title: string;
  submitLabel: string;
  /** Said when another record already has the name. */
  duplicateMessage: string;
  initialName?: string;
  /** Extra fields, above the name. */
  header?: ReactNode;
  /** Extra fields, under the name. */
  children?: ReactNode;
  /** Why the name cannot be used, when that is known before saving. */
  validate?: (name: string) => string | null;
  onSubmit: (name: string) => Promise<void>;
  onClose: () => void;
}

/** Asks for the name of something that cannot repeat it. */
export function NameDialog(props: Props) {
  const [name, setName] = useState(props.initialName ?? "");
  const [error, setError] = useState<{ message: string; detail?: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const problem = cleanName(name) === "" ? "Escribí un nombre." : props.validate?.(name);
    if (problem) {
      setError({ message: problem });
      return;
    }
    setSaving(true);
    try {
      await props.onSubmit(name);
      props.onClose();
    } catch (thrown) {
      const detail = thrown instanceof Error ? thrown.message : String(thrown);
      const message =
        thrown instanceof DuplicateNameError
          ? props.duplicateMessage
          : "No se pudo guardar. Volvé a intentar.";
      setError({ message, detail });
      setSaving(false);
    }
  }

  return (
    <Modal title={props.title} onClose={props.onClose}>
      <form onSubmit={(event) => void submit(event)} noValidate>
        {props.header}
        <label className="block text-sm">
          Nombre
          <input
            autoFocus
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError(null);
            }}
            aria-invalid={error !== null}
            className={`${FIELD} mt-1 w-full text-base`}
          />
        </label>
        {error && (
          <div role="alert" className="mt-2 text-sm text-error">
            <p>{error.message}</p>
            {error.detail && (
              <details>
                <summary>Ver detalle</summary>
                <p className="break-words">{error.detail}</p>
              </details>
            )}
          </div>
        )}
        {props.children}
        <div className="mt-4 flex justify-end gap-2">
          <Button onClick={props.onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {props.submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
