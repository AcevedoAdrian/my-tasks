import { ListTodo, Users } from "lucide-react";
import { Outlet } from "react-router";

import { ErrorNotice } from "../components/ErrorNotice";
import { SidebarLink } from "../components/SidebarLink";
import { useActorStore } from "../features/actors/store";
import { ProjectNav } from "../features/projects/components/ProjectNav";
import { useProjectStore } from "../features/projects/store";
import { TagNav } from "../features/tags/components/TagNav";
import { useTagStore } from "../features/tags/store";
import { useTaskStore } from "../features/tasks/store";

export function MainLayout() {
  const projects = useProjectStore((state) => state.projects);
  const projectFailure = useProjectStore((state) => state.failure);
  const dismissProjectFailure = useProjectStore((state) => state.dismissFailure);
  const taskFailure = useTaskStore((state) => state.failure);
  const dismissTaskFailure = useTaskStore((state) => state.dismissFailure);
  const tagFailure = useTagStore((state) => state.failure);
  const dismissTagFailure = useTagStore((state) => state.dismissFailure);
  const actorFailure = useActorStore((state) => state.failure);
  const dismissActorFailure = useActorStore((state) => state.dismissFailure);
  // One notice at a time: closing it shows the next one.
  const [notice] = [
    { failure: projectFailure, dismiss: dismissProjectFailure },
    { failure: taskFailure, dismiss: dismissTaskFailure },
    { failure: tagFailure, dismiss: dismissTagFailure },
    { failure: actorFailure, dismiss: dismissActorFailure },
  ].filter(({ failure }) => failure !== null);
  const pending = projects.reduce((total, project) => total + project.pendingCount, 0);

  return (
    <div className="flex h-screen">
      <aside className="w-60 shrink-0 overflow-y-auto border-r border-neutral-300 bg-neutral-100 p-2 dark:border-neutral-700 dark:bg-neutral-950">
        <p className="px-2 py-2 text-lg font-semibold">Mis tareas</p>
        <SidebarLink
          to="/"
          icon={<ListTodo aria-hidden className="size-4 shrink-0" />}
          label="Todas"
          count={pending}
        />
        <SidebarLink
          to="/actors"
          end={false}
          icon={<Users aria-hidden className="size-4 shrink-0" />}
          label="Actores"
          count={0}
        />
        <ProjectNav />
        <TagNav />
      </aside>
      <main className="flex-1 overflow-y-auto p-6">
        <Outlet />
      </main>
      {notice?.failure && (
        <ErrorNotice
          {...notice.failure}
          onRetry={notice.failure.retry}
          onDismiss={notice.dismiss}
        />
      )}
    </div>
  );
}
