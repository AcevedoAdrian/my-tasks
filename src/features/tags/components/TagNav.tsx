import { useState } from "react";
import { useNavigate } from "react-router";

import { NameDialog } from "../../../components/NameDialog";
import { SidebarLink } from "../../../components/SidebarLink";
import { SidebarSection } from "../../../components/SidebarSection";
import { SidebarSkeleton } from "../../../components/SidebarSkeleton";
import { leastUsedColor } from "../palette";
import { useTagStore } from "../store";
import { TagDot } from "./TagDot";

export function TagNav() {
  const tags = useTagStore((state) => state.tags);
  const loaded = useTagStore((state) => state.loaded);
  const add = useTagStore((state) => state.add);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  return (
    <SidebarSection title="Etiquetas" addLabel="Nueva etiqueta" onAdd={() => setCreating(true)}>
      {loaded ? (
        <ul>
          {tags.map((tag) => (
            <li key={tag.id}>
              <SidebarLink
                to={`/tags/${tag.id}`}
                icon={
                  // As wide as an icon, so that the names line up with the rest of the sidebar.
                  <span className="flex size-4.5 shrink-0 items-center justify-center">
                    <TagDot color={tag.color} />
                  </span>
                }
                label={tag.name}
                count={tag.pendingCount}
              />
            </li>
          ))}
        </ul>
      ) : (
        <SidebarSkeleton label="Cargando etiquetas…" />
      )}
      {creating && (
        <NameDialog
          title="Nueva etiqueta"
          submitLabel="Crear"
          duplicateMessage="Ya existe una etiqueta con ese nombre."
          onSubmit={async (name) => {
            const tag = await add(name, leastUsedColor(tags.map((other) => other.color)));
            await navigate(`/tags/${tag.id}`);
          }}
          onClose={() => setCreating(false)}
        />
      )}
    </SidebarSection>
  );
}
