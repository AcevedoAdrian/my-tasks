import { ListTodo } from "lucide-react";
import { Outlet } from "react-router";

import { ErrorNotice } from "../components/ErrorNotice";
import { SidebarLink } from "../components/SidebarLink";
import { ProjectNav } from "../features/projects/components/ProjectNav";
import { useProjectStore } from "../features/projects/store";

export function MainLayout() {
  const projects = useProjectStore((state) => state.projects);
  const failure = useProjectStore((state) => state.failure);
  const dismissFailure = useProjectStore((state) => state.dismissFailure);
  const pending = projects.reduce((total, project) => total + project.pendingCount, 0);

  return (
    <div className="flex h-screen">
      <aside className="w-60 shrink-0 overflow-y-auto border-r border-neutral-300 bg-neutral-100 p-2 dark:border-neutral-700 dark:bg-neutral-950">
        <p className="px-2 py-2 text-lg font-semibold">Mis tareas</p>
        <SidebarLink to="/" icon={ListTodo} label="Todas" count={pending} />
        <ProjectNav />
      </aside>
      <main className="flex-1 overflow-y-auto p-6">
        <Outlet />
      </main>
      {failure && <ErrorNotice {...failure} onRetry={failure.retry} onDismiss={dismissFailure} />}
    </div>
  );
}
