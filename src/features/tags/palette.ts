/** Stored by name, so the shades can change without touching the data. */
export const TAG_COLORS = [
  "red",
  "orange",
  "amber",
  "green",
  "teal",
  "blue",
  "violet",
  "pink",
] as const;

export type TagColor = (typeof TAG_COLORS)[number];

interface ColorStyle {
  /** How the color is called on screen. */
  label: string;
  dot: string;
  chip: string;
}

export const COLOR_STYLES: Record<TagColor, ColorStyle> = {
  red: {
    label: "Rojo",
    dot: "bg-red-500",
    chip: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200",
  },
  orange: {
    label: "Naranja",
    dot: "bg-orange-500",
    chip: "bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200",
  },
  amber: {
    label: "Ámbar",
    dot: "bg-amber-400",
    chip: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  },
  green: {
    label: "Verde",
    dot: "bg-green-500",
    chip: "bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200",
  },
  teal: {
    label: "Turquesa",
    dot: "bg-teal-500",
    chip: "bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-200",
  },
  blue: {
    label: "Azul",
    dot: "bg-blue-500",
    chip: "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200",
  },
  violet: {
    label: "Violeta",
    dot: "bg-violet-500",
    chip: "bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200",
  },
  pink: {
    label: "Rosa",
    dot: "bg-pink-500",
    chip: "bg-pink-100 text-pink-900 dark:bg-pink-950 dark:text-pink-200",
  },
};

/** The color a new tag gets: the one fewest tags have, the first in the palette on a tie. */
export function leastUsedColor(used: string[]): TagColor {
  const uses = (color: TagColor) => used.filter((candidate) => candidate === color).length;
  return TAG_COLORS.reduce<TagColor>(
    (best, color) => (uses(color) < uses(best) ? color : best),
    TAG_COLORS[0],
  );
}
