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
        `flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors duration-150 ${
          isActive
            ? "bg-selected font-semibold [&>svg]:text-primary"
            : "font-medium hover:bg-hover [&>svg]:text-muted"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {icon}
          <span className="truncate">{label}</span>
          {count > 0 && (
            // The secondary gray does not reach the contrast it needs on the selected background.
            <span className={`ml-auto text-meta font-medium ${isActive ? "" : "text-muted"}`}>
              {count}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}
