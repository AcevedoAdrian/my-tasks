import type { ReactNode } from "react";

/** The title of the view on the main panel. */
export function ViewTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="mr-auto min-w-0 font-display text-title font-semibold break-words">
      {children}
    </h1>
  );
}
