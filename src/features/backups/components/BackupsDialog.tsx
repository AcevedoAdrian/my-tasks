import { Button } from "../../../components/Button";
import { Modal } from "../../../components/Modal";
import { useProjectStore } from "../../projects/store";
import { useBackupStore } from "../store";

const FILE_NAME = /[^/\\]+$/;

function fileName(path: string): string {
  return FILE_NAME.exec(path)?.[0] ?? path;
}

const TITLES = {
  menu: "Respaldos",
  confirm: "¿Restaurar esta copia?",
  restored: "Copia restaurada",
};

export function BackupsDialog() {
  const { step, busy, error, close } = useBackupStore();

  return (
    <Modal title={TITLES[step]} onClose={() => !busy && close()}>
      {step === "menu" && <Menu />}
      {step === "confirm" && <Confirmation />}
      {step === "restored" && <Restored />}
      {error && (
        <div role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">
          <p>{error.message}</p>
          <details className="text-neutral-600 dark:text-neutral-400">
            <summary>Ver detalle</summary>
            <p className="break-words">{error.detail}</p>
          </details>
        </div>
      )}
    </Modal>
  );
}

function Menu() {
  const { busy, exportedTo, exportCopy, chooseRestore, close } = useBackupStore();
  // Without the database there is nothing to export.
  const canExport = useProjectStore((state) => state.unavailable === null);

  return (
    <>
      <p className="mb-2 text-sm">
        {canExport
          ? "Exportá una copia de todos tus datos para guardarla en otro lugar, o restaurá una copia anterior."
          : "Restaurá una copia anterior para volver a abrir tus datos."}
      </p>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        La app hace una copia por día al abrirse. Está en el mismo disco, así que no protege de una
        falla del disco: para eso, exportá una copia a otro lugar.
      </p>
      {exportedTo && (
        <p role="status" className="mt-3 text-sm break-words">
          Copia guardada en: <span className="font-mono select-all">{exportedTo}</span>
        </p>
      )}
      <div className="mt-4 flex justify-end gap-2">
        <Button onClick={close} disabled={busy}>
          Cerrar
        </Button>
        {canExport && (
          <Button onClick={() => void exportCopy()} disabled={busy}>
            Exportar copia
          </Button>
        )}
        <Button variant="primary" onClick={() => void chooseRestore()} disabled={busy}>
          Restaurar copia
        </Button>
      </div>
    </>
  );
}

function Confirmation() {
  const { file, busy, cancelRestore, confirmRestore } = useBackupStore();

  return (
    <>
      <p className="mb-2 text-sm">
        Archivo: <span className="font-mono break-all">{fileName(file ?? "")}</span>
      </p>
      <p className="text-sm">
        Se reemplazan todos los proyectos, tareas, etiquetas y actores actuales por los de esta
        copia. Antes se guarda una copia de los datos actuales.
      </p>
      <div className="mt-4 flex justify-end gap-2">
        <Button onClick={cancelRestore} disabled={busy}>
          Cancelar
        </Button>
        <Button variant="danger" onClick={() => void confirmRestore()} disabled={busy}>
          Restaurar
        </Button>
      </div>
    </>
  );
}

function Restored() {
  const { keptAt, close } = useBackupStore();

  return (
    <>
      <p role="status" className="text-sm">
        Se restauraron los datos de la copia.
      </p>
      {keptAt && (
        <p className="mt-2 text-sm break-words">
          Los datos anteriores quedaron guardados en:{" "}
          <span className="font-mono select-all">{keptAt}</span>
        </p>
      )}
      <div className="mt-4 flex justify-end">
        <Button variant="primary" onClick={close}>
          Aceptar
        </Button>
      </div>
    </>
  );
}
