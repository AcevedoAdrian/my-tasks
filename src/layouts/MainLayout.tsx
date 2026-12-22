import { ListChecks, Users } from "lucide-react";
import { Outlet } from "react-router";

import { ErrorNotice } from "../components/ErrorNotice";
import { Logo } from "../components/Logo";
import { SidebarLink } from "../components/SidebarLink";
import { useActorStore } from "../features/actors/store";
import { BackupsButton } from "../features/backups/components/BackupsButton";
import { useBackupStore } from "../features/backups/store";
import { ProjectNav } from "../features/projects/components/ProjectNav";
import { useProjectStore } from "../features/projects/store";
import { TagNav } from "../features/tags/components/TagNav";
import { useTagStore } from "../features/tags/store";
import { OverallProgress } from "../features/tasks/components/OverallProgress";
import { progress } from "../features/tasks/progress";
import { useTaskStore } from "../features/tasks/store";

function Separator() {
  return <hr className="mx-2.5 my-3 border-separator" />;
}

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
  const backupFailure = useBackupStore((state) => state.automaticFailure);
  const dismissBackupFailure = useBackupStore((state) => state.dismissAutomaticFailure);
  // One notice at a time: closing it shows the next one.
  const [notice] = [
    { failure: projectFailure, dismiss: dismissProjectFailure },
    { failure: taskFailure, dismiss: dismissTaskFailure },
    { failure: tagFailure, dismiss: dismissTagFailure },
    { failure: actorFailure, dismiss: dismissActorFailure },
    { failure: backupFailure, dismiss: dismissBackupFailure },
  ].filter(({ failure }) => failure !== null);
  const pending = projects.reduce((total, project) => total + project.pendingCount, 0);
  const completed = projects.reduce((total, project) => total + project.completedCount, 0);
  const overall = progress(pending, completed);

  return (
    <div className="flex h-screen">
      <aside className="flex w-60 shrink-0 flex-col">
        <div className="flex-1 overflow-y-auto px-3 pt-4">
          <p className="flex items-center gap-2.5 px-2.5 pb-4 font-display text-brand font-semibold">
            <Logo />
            Mis tareas
          </p>
          <SidebarLink
            to="/"
            icon={<ListChecks aria-hidden className="shrink-0" />}
            label="Todas"
            count={pending}
          />
          <Separator />
          <ProjectNav />
          <Separator />
          <TagNav />
          <Separator />
          <SidebarLink
            to="/actors"
            end={false}
            icon={<Users aria-hidden className="shrink-0" />}
            label="Actores"
            count={0}
          />
        </div>
        <div className="px-3 pb-3">
          {overall && (
            <>
              <Separator />
              <OverallProgress progress={overall} />
            </>
          )}
          <Separator />
          <BackupsButton />
        </div>
      </aside>
      <main className="my-4 mr-4 min-w-0 flex-1 overflow-y-auto rounded-panel bg-surface px-8 py-6 shadow-panel">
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
