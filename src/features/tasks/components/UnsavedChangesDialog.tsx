import { Button } from "../../../components/Button";
import { Modal } from "../../../components/Modal";
import { useEditorStore } from "../editorStore";

export function UnsavedChangesDialog() {
  const keepEditing = useEditorStore((state) => state.keepEditing);
  const discard = useEditorStore((state) => state.discardAndContinue);
  const save = useEditorStore((state) => state.saveAndContinue);

  return (
    <Modal title="Tenés cambios sin guardar" onClose={keepEditing}>
      <div className="flex flex-wrap justify-end gap-2">
        <Button onClick={keepEditing}>Seguir editando</Button>
        <Button variant="danger" onClick={discard}>
          Descartar
        </Button>
        <Button variant="primary" onClick={() => void save()}>
          Guardar
        </Button>
      </div>
    </Modal>
  );
}
