import { Folder, Inbox } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import { NameDialog } from "../../../components/NameDialog";
import { SidebarLink } from "../../../components/SidebarLink";
import { SidebarSection } from "../../../components/SidebarSection";
import { SidebarSkeleton } from "../../../components/SidebarSkeleton";
import { useProjectStore } from "../store";
import { DEFAULT_PROJECT_ID } from "../types";

export function ProjectNav() {
  const projects = useProjectStore((state) => state.projects);
  const loaded = useProjectStore((state) => state.loaded);
  const add = useProjectStore((state) => state.add);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  return (
    <SidebarSection title="Proyectos" addLabel="Nuevo proyecto" onAdd={() => setCreating(true)}>
      {loaded ? (
        <ul>
          {projects.map((project) => {
            const Icon = project.id === DEFAULT_PROJECT_ID ? Inbox : Folder;
            return (
              <li key={project.id}>
                <SidebarLink
                  to={`/projects/${project.id}`}
                  icon={<Icon aria-hidden className="shrink-0" />}
                  label={project.name}
                  count={project.pendingCount}
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <SidebarSkeleton label="Cargando proyectos…" />
      )}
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
    </SidebarSection>
  );
}
