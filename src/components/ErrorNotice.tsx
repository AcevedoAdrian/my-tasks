import { Button } from "./Button";

interface Props {
  message: string;
  detail: string;
  onRetry?: () => void;
  onDismiss: () => void;
}

export function ErrorNotice({ message, detail, onRetry, onDismiss }: Props) {
  return (
    <div
      role="alert"
      data-keeps-editor
      className="fixed inset-x-4 bottom-4 mx-auto max-w-lg rounded-lg border border-red-600 bg-white p-3 shadow-lg dark:bg-neutral-800"
    >
      <p>{message}</p>
      <details className="text-sm text-neutral-600 dark:text-neutral-400">
        <summary>Ver detalle</summary>
        <p className="break-words">{detail}</p>
      </details>
      <div className="mt-2 flex justify-end gap-2">
        <Button onClick={onDismiss}>Cerrar</Button>
        {onRetry && (
          <Button variant="primary" onClick={onRetry}>
            Reintentar
          </Button>
        )}
      </div>
    </div>
  );
}
