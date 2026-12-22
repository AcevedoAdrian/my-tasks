interface Props {
  /** Its size and shape: the ones of what it stands for. */
  className: string;
}

/** A gray shape in place of something that is still loading. */
export function SkeletonBar({ className }: Props) {
  return (
    <span aria-hidden className={`block bg-skeleton motion-safe:animate-pulse ${className}`} />
  );
}
