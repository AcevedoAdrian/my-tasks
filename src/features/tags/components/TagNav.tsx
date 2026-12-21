import { Plus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import { NameDialog } from "../../../components/NameDialog";
import { SidebarLink } from "../../../components/SidebarLink";
import { leastUsedColor } from "../palette";
import { useTagStore } from "../store";
import { TagDot } from "./TagDot";

export function TagNav() {
  const tags = useTagStore((state) => state.tags);
  const add = useTagStore((state) => state.add);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  return (
    <nav aria-label="Etiquetas" className="mt-4">
      <h2 className="px-2 pb-1 text-xs font-semibold text-neutral-500 uppercase">Etiquetas</h2>
      <ul>
        {tags.map((tag) => (
          <li key={tag.id}>
            <SidebarLink
              to={`/tags/${tag.id}`}
              icon={<TagDot color={tag.color} />}
              label={tag.name}
              count={tag.pendingCount}
            />
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setCreating(true)}
        className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-neutral-600 hover:bg-neutral-200 dark:text-neutral-400 dark:hover:bg-neutral-800"
      >
        <Plus aria-hidden className="size-4" />
        Nueva etiqueta
      </button>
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
    </nav>
  );
}
