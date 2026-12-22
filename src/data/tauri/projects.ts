import { z } from "zod";

import { projectSchema } from "../../features/projects/types";
import type { ProjectRepository } from "../repository";
import { command } from "./command";
import { named } from "./names";

const projectsSchema = z.array(projectSchema);
const taskCountSchema = z.object({ pending: z.int(), completed: z.int() });
const nothing = z.unknown();

export const projectRepository: ProjectRepository = {
  list: () => command("list_projects", projectsSchema),

  async create(name) {
    const project = { id: crypto.randomUUID(), ...named(name) };
    await command("create_project", nothing, project);
    return { id: project.id, name: project.name, pendingCount: 0, completedCount: 0 };
  },

  async rename(id, name) {
    await command("rename_project", nothing, { id, ...named(name) });
  },

  countTasks: (id) => command("count_project_tasks", taskCountSchema, { id }),

  async delete(id, tasks) {
    await command("delete_project", nothing, { id, tasks });
  },
};
