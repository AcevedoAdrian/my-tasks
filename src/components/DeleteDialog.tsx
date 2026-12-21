import { Button } from "./Button";
import { Modal } from "./Modal";

interface Props {
  title: string;
  warning: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteDialog({ title, warning, onConfirm, onClose }: Props) {
  return (
    <Modal title={title} onClose={onClose}>
      <p>{warning}</p>
      <div className="mt-4 flex justify-end gap-2">
        <Button onClick={onClose}>Cancelar</Button>
        <Button variant="danger" onClick={onConfirm}>
          Borrar
        </Button>
      </div>
    </Modal>
  );
}
