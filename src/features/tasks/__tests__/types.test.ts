import { describe, expect, it } from "vitest";

import { DEFAULT_PROJECT_ID } from "../../projects/types";
import { taskSchema } from "../types";

const task = {
  id: "7b1e3f2a-9c4d-4e8a-b1f6-2d5a8c9e0f13",
  projectId: DEFAULT_PROJECT_ID,
  title: "Renovar dominio",
  description: null,
  actionNumber: { number: 1234, year: 2026 },
  tagIds: [],
  actorIds: [],
  completedAt: null,
  createdAt: "2026-12-21T14:30:00.000Z",
};

describe("taskSchema", () => {
  it("accepts a pending task in the default project", () => {
    expect(taskSchema.parse(task)).toEqual(task);
  });

  it("rejects an action number without a year", () => {
    const result = taskSchema.safeParse({ ...task, actionNumber: { number: 1234 } });

    expect(result.success).toBe(false);
  });

  it("rejects a date that is not UTC ISO 8601", () => {
    const result = taskSchema.safeParse({ ...task, createdAt: "21/12/2026" });

    expect(result.success).toBe(false);
  });
});
