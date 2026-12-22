import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";

import { FIELD } from "./field";

const ARROW_SIZE = 16;

type Props = ComponentProps<"select"> & {
  /** Classes of the box around the selector, for its width. */
  boxClassName?: string;
};

/**
 * A selector with the look of the other fields. The native one of WebKitGTK is taller and
 * cannot be styled, so it is hidden and the arrow is drawn here.
 */
export function Select({ boxClassName = "", ...props }: Props) {
  return (
    <span className={`relative inline-flex ${boxClassName}`}>
      <select className={`${FIELD} w-full min-w-0 appearance-none pr-8`} {...props} />
      <ChevronDown
        aria-hidden
        size={ARROW_SIZE}
        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted"
      />
    </span>
  );
}
