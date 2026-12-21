import type { ReactNode } from "react";
import { NavLink } from "react-router";

interface Props {
  to: string;
  icon: ReactNode;
  label: string;
  /** Pending tasks. Zero is not shown. */
  count: number;
  /** `false` keeps it highlighted in the views under it. */
  end?: boolean;
}

export function SidebarLink({ to, icon, label, count, end = true }: Props) {
  return (
    <NavLink
      to={to}
      end={end}
      title={label}
      className={({ isActive }) =>
        `flex items-center gap-2 rounded-md px-2 py-1.5 text-sm ${
          isActive
            ? "bg-neutral-200 font-semibold dark:bg-neutral-700"
            : "hover:bg-neutral-200 dark:hover:bg-neutral-800"
        }`
      }
    >
      {icon}
      <span className="truncate">{label}</span>
      {count > 0 && <span className="ml-auto text-neutral-500">{count}</span>}
    </NavLink>
  );
}
