import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<"button">, "children"> & {
  /** Said by screen readers and shown on hover, since there is no text. */
  label: string;
  icon: LucideIcon;
};

/** A button with only an icon, for the secondary actions of a view or a row. */
export function IconButton({ label, icon: Icon, type = "button", ...props }: Props) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-hover hover:text-ink"
      {...props}
    >
      <Icon aria-hidden />
    </button>
  );
}
