import { z } from "zod";

import { taskSchema } from "../../features/tasks/types";
import type { TaskRepository, TaskView } from "../repository";
import { command } from "./command";

const tasksSchema = z.array(taskSchema);
const nothing = z.unknown();

function list(view: TaskView, completed: boolean) {
  return command("list_tasks", tasksSchema, { view, completed });
}

export const taskRepository: TaskRepository = {
  listPending: (view) => list(view, false),
  listCompleted: (view) => list(view, true),

  // Tags and actors are saved from their own stages on: the form cannot add them yet.
  async save({ id, projectId, title, description, actionNumber }) {
    const fields = { projectId, title, description, actionNumber };
    if (id === null) {
      await command("create_task", nothing, { task: { id: crypto.randomUUID(), ...fields } });
    } else {
      await command("update_task", nothing, { task: { id, ...fields } });
    }
  },

  async complete(id) {
    await command("complete_task", nothing, { id });
  },

  async reopen(id) {
    await command("reopen_task", nothing, { id });
  },

  async delete(id) {
    await command("delete_task", nothing, { id });
  },

  async restore(id) {
    await command("restore_task", nothing, { id });
  },
};
