import { type ReactNode, useEffect, useId, useRef } from "react";

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A native modal dialog: it keeps the focus inside and closes with Esc. */
export function Modal({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-md max-w-[90vw] rounded-2xl bg-surface p-6 text-ink shadow-panel backdrop:bg-black/40"
    >
      <h2 id={titleId} className="mb-4 font-display text-lg font-semibold break-words">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
