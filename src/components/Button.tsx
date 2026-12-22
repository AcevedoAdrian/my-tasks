import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "bg-secondary text-on-secondary hover:bg-secondary-hover",
  danger: "bg-danger text-on-danger hover:bg-danger-hover",
};

type Props = ComponentProps<"button"> & { variant?: keyof typeof VARIANTS };

/** `className` adds to its look, for example to change it at some widths. */
export function Button({
  variant = "secondary",
  type = "button",
  className = "",
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition-colors duration-150 disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
