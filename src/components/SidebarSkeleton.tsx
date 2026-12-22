import { SkeletonBar } from "./SkeletonBar";

/** Different widths, so that it looks like a list of names. */
const NAME_WIDTHS = ["w-28", "w-20", "w-24"];

/** The rows of a sidebar list while it loads, as tall as the real ones so nothing jumps. */
export function SidebarSkeleton({ label }: { label: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      {NAME_WIDTHS.map((width) => (
        <div key={width} className="flex items-center gap-2.5 px-2.5 py-1.5">
          <SkeletonBar className="size-4.5 shrink-0 rounded-md" />
          <span className="flex h-5 items-center">
            <SkeletonBar className={`h-2.5 rounded-full ${width}`} />
          </span>
        </div>
      ))}
    </div>
  );
}
