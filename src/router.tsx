import { createMemoryRouter } from "react-router";

import { ActorsView } from "./features/actors/components/ActorsView";
import { ActorView } from "./features/actors/components/ActorView";
import { ProjectView } from "./features/projects/components/ProjectView";
import { TagView } from "./features/tags/components/TagView";
import { AllTasksView } from "./features/tasks/components/AllTasksView";
import { MainLayout } from "./layouts/MainLayout";

/** The app has no address bar and always opens on "Todas", so the history lives in memory. */
export function createRouter() {
  return createMemoryRouter([
    {
      path: "/",
      element: <MainLayout />,
      children: [
        { index: true, element: <AllTasksView /> },
        { path: "projects/:projectId", element: <ProjectView /> },
        { path: "tags/:tagId", element: <TagView /> },
        { path: "actors", element: <ActorsView /> },
        { path: "actors/:actorId", element: <ActorView /> },
      ],
    },
  ]);
}
