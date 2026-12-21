import { z } from "zod";

import { actorSchema, actorTypeSchema } from "../../features/actors/types";
import type { ActorRepository } from "../repository";
import { command } from "./command";
import { named } from "./names";

const actorsSchema = z.array(actorSchema);
const typesSchema = z.array(actorTypeSchema);
const nothing = z.unknown();

export const actorRepository: ActorRepository = {
  list: () => command("list_actors", actorsSchema),
  listTypes: () => command("list_actor_types", typesSchema),

  async update(id, { name, typeId }) {
    await command("update_actor", nothing, { id, typeId, ...named(name) });
  },

  countTasks: (id) => command("count_actor_tasks", z.int(), { id }),

  async delete(id) {
    await command("delete_actor", nothing, { id });
  },

  async renameType(id, name) {
    await command("rename_actor_type", nothing, { id, ...named(name) });
  },

  async deleteType(id) {
    await command("delete_actor_type", nothing, { id });
  },
};
