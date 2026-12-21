import { z } from "zod";

import { taskSchema } from "../../features/tasks/types";
import type { TagAssignment, TaskRepository, TaskView } from "../repository";
import { command } from "./command";
import { named } from "./names";

const tasksSchema = z.array(taskSchema);
const nothing = z.unknown();

function list(view: TaskView, completed: boolean) {
  return command("list_tasks", tasksSchema, { view, completed });
}

/** Splits the tags into the ones that exist and the ones to create. */
function tagFields(tags: TagAssignment[]) {
  return {
    tagIds: tags.flatMap((tag) => ("id" in tag ? [tag.id] : [])),
    newTags: tags.flatMap((tag) =>
      "id" in tag ? [] : [{ id: crypto.randomUUID(), ...named(tag.name), color: tag.color }],
    ),
  };
}

export const taskRepository: TaskRepository = {
  listPending: (view) => list(view, false),
  listCompleted: (view) => list(view, true),

  // Actors are saved from their own stage on: the form cannot add them yet.
  async save({ id, projectId, title, description, actionNumber, tags }) {
    const fields = { projectId, title, description, actionNumber, ...tagFields(tags) };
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
