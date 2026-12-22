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
      className="fixed inset-x-4 bottom-4 mx-auto max-w-lg rounded-xl border border-error bg-surface p-4 shadow-panel"
    >
      <p>{message}</p>
      <details className="mt-1 text-sm text-muted">
        <summary className="cursor-pointer">Ver detalle</summary>
        <p className="break-words">{detail}</p>
      </details>
      <div className="mt-3 flex justify-end gap-2">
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
