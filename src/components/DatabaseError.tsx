import { useBackupStore } from "../features/backups/store";
import { Button } from "./Button";

interface Props {
  path: string;
  detail: string;
}

export function DatabaseError({ path, detail }: Props) {
  const showBackups = useBackupStore((state) => state.show);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-8 text-center">
      <h1 className="text-2xl font-semibold">No se pudo abrir la base de datos</h1>
      <p>Tus datos no se modificaron. El archivo es:</p>
      <p className="font-mono text-sm break-all select-all">{path}</p>
      <details className="max-w-xl text-sm text-neutral-600 dark:text-neutral-400">
        <summary>Ver detalle</summary>
        <p className="break-words">{detail}</p>
      </details>
      <Button variant="primary" onClick={showBackups}>
        Restaurar un respaldo
      </Button>
    </main>
  );
}
