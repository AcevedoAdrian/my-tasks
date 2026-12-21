import { COLOR_STYLES, type TagColor } from "../palette";

export function TagDot({ color }: { color: TagColor }) {
  return <span aria-hidden className={`size-3 shrink-0 rounded-full ${COLOR_STYLES[color].dot}`} />;
}
