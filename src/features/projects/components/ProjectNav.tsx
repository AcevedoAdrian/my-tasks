import { Folder, Inbox, Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import { NameDialog } from "../../../components/NameDialog";
import { SidebarLink } from "../../../components/SidebarLink";
import { useProjectStore } from "../store";
import { DEFAULT_PROJECT_ID } from "../types";

export function ProjectNav() {
  const projects = useProjectStore((state) => state.projects);
  const add = useProjectStore((state) => state.add);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  return (
    <nav aria-label="Proyectos" className="mt-4">
      <h2 className="px-2 pb-1 text-xs font-semibold text-neutral-500 uppercase">Proyectos</h2>
      <ul>
        {projects.map((project) => {
          const isDefault = project.id === DEFAULT_PROJECT_ID;
          const Icon = isDefault ? Inbox : Folder;
          return (
            <li
              key={project.id}
              className={
                isDefault ? "mb-1 border-b border-neutral-300 pb-1 dark:border-neutral-700" : ""
              }
            >
              <SidebarLink
                to={`/projects/${project.id}`}
                icon={<Icon aria-hidden className="size-4 shrink-0" />}
                label={project.name}
                count={project.pendingCount}
              />
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() => setCreating(true)}
        className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-neutral-600 hover:bg-neutral-200 dark:text-neutral-400 dark:hover:bg-neutral-800"
      >
        <Plus aria-hidden className="size-4" />
        Nuevo proyecto
      </button>
      {creating && (
        <NameDialog
          duplicateMessage="Ya existe un proyecto con ese nombre."
          title="Nuevo proyecto"
          submitLabel="Crear"
          onSubmit={async (name) => {
            const project = await add(name);
            await navigate(`/projects/${project.id}`);
          }}
          onClose={() => setCreating(false)}
        />
      )}
    </nav>
  );
}
