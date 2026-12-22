import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "bg-secondary text-on-secondary hover:bg-secondary-hover",
  danger: "bg-danger text-on-danger hover:bg-danger-hover",
};

type Props = ComponentProps<"button"> & { variant?: keyof typeof VARIANTS };

export function Button({ variant = "secondary", type = "button", ...props }: Props) {
  return (
    <button
      type={type}
      className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-semibold transition-colors duration-150 disabled:opacity-50 ${VARIANTS[variant]}`}
      {...props}
    />
  );
}
