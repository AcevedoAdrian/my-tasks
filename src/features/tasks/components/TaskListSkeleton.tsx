import { SkeletonBar } from "../../../components/SkeletonBar";

/** Title and project widths of each row, different so that it looks like a list of tasks. */
const ROWS = [
  { title: "w-3/5", project: "w-24" },
  { title: "w-2/5", project: "w-20" },
  { title: "w-1/2", project: "w-28" },
];

/** The task list while the app opens: rows shaped like tasks, with their line between them. */
export function TaskListSkeleton() {
  return (
    <div role="status" className="mt-8 divide-y divide-divider">
      <span className="sr-only">Cargando tareas…</span>
      {ROWS.map(({ title, project }) => (
        <div key={title} className="flex items-start gap-2 py-3">
          <div className="flex-1">
            <span className="flex h-6 items-center">
              <SkeletonBar className={`h-3.5 rounded-full ${title}`} />
            </span>
            <span className="flex h-5 items-center">
              <SkeletonBar className={`h-2.5 rounded-full ${project}`} />
            </span>
          </div>
          <SkeletonBar className="size-6 shrink-0 rounded-full" />
        </div>
      ))}
    </div>
  );
}
