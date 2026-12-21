import { z } from "zod";

import { tagSchema } from "../../features/tags/types";
import type { TagRepository } from "../repository";
import { command } from "./command";
import { named } from "./names";

const tagsSchema = z.array(tagSchema);
const nothing = z.unknown();

export const tagRepository: TagRepository = {
  list: () => command("list_tags", tagsSchema),

  async create(name, color) {
    const tag = { id: crypto.randomUUID(), ...named(name), color };
    await command("create_tag", nothing, tag);
    return { id: tag.id, name: tag.name, color, pendingCount: 0 };
  },

  async update(id, { name, color }) {
    await command("update_tag", nothing, { id, ...named(name), color });
  },

  countTasks: (id) => command("count_tag_tasks", z.int(), { id }),

  async delete(id) {
    await command("delete_tag", nothing, { id });
  },
};
