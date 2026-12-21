import { describe, expect, it } from "vitest";

import { leastUsedColor, TAG_COLORS } from "../palette";
import { suggestTags } from "../suggestions";
import type { Tag } from "../types";

const tag = (name: string, color: Tag["color"] = "red"): Tag => ({
  id: name,
  name,
  color,
  pendingCount: 0,
});
const labels = (options: { label: string }[]) => options.map((option) => option.label);

describe("suggestTags", () => {
  it("matches without case or accents, the exact name first", () => {
    const { matches } = suggestTags("area", [tag("Área técnica"), tag("Área")], []);

    expect(labels(matches)).toEqual(["Área", "Área técnica"]);
  });

  it("does not offer to create a name that exists", () => {
    expect(suggestTags("WEB", [tag("Web")], []).create).toBeNull();
  });

  it("does not offer to create a tag that was already written", () => {
    const written = [{ name: "Web", color: "red" as const }];

    expect(suggestTags("web", [], written).create).toBeNull();
  });

  it("leaves out the chosen tags", () => {
    expect(suggestTags("", [tag("Web")], [{ id: "Web" }]).matches).toEqual([]);
  });

  it("offers to create the written name with the least used color", () => {
    const { create } = suggestTags("  Mesa   de  ayuda ", [tag("Web", "red")], []);

    expect(create).toMatchObject({ label: "Mesa de ayuda", color: "orange" });
  });
});

describe("leastUsedColor", () => {
  it("starts with the first color and goes back to it when all are used once", () => {
    expect(leastUsedColor([])).toBe(TAG_COLORS[0]);
    expect(leastUsedColor([...TAG_COLORS])).toBe(TAG_COLORS[0]);
  });
});
