import { useId } from "react";

import type { Progress } from "../progress";

interface Props {
  progress: Progress;
}

/** How many tasks are done, out of all of them, at the foot of the sidebar. */
export function OverallProgress({ progress: { completed, total, percent } }: Props) {
  const labelId = useId();

  return (
    <div className="px-2.5 py-1.5">
      <p className="flex items-center justify-between text-sm font-medium">
        <span id={labelId}>Progreso general</span>
        <span className="text-meta font-medium text-muted">{percent}%</span>
      </p>
      <div
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-2 h-1.25 overflow-hidden rounded-full bg-divider"
      >
        <div
          className="h-full rounded-full bg-success transition-[width] duration-300 ease-out motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-1.5 text-meta text-muted">
        {completed} de {total} {total === 1 ? "completada" : "completadas"}
      </p>
    </div>
  );
}
