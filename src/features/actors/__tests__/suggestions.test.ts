import { describe, expect, it } from "vitest";

import { describeActor, isTaken, suggestActors } from "../suggestions";

const types = [
  { id: "area", name: "Área" },
  { id: "direction", name: "Dirección" },
];
const actors = [
  { id: "a", typeId: "area", name: "Compras mayores", pendingCount: 0 },
  { id: "b", typeId: "direction", name: "Compras", pendingCount: 0 },
];

const labels = (query: string, selected: string[] = []) =>
  suggestActors(
    query,
    actors,
    types,
    selected.map((id) => ({ id })),
  ).map((option) => option.label);

describe("actor suggestions", () => {
  it("ignores accents and case, with the exact name first", () => {
    expect(labels("COMPRAS")).toEqual(["Dirección · Compras", "Área · Compras mayores"]);
  });

  it("leaves out the actors already chosen", () => {
    expect(labels("compras", ["b"])).toEqual(["Área · Compras mayores"]);
  });

  it("describes a new actor of a new type", () => {
    const assignment = { name: "  Legislativa ", typeName: "Secretaría" };

    expect(describeActor(assignment, actors, types)).toBe("Secretaría · Legislativa");
  });
});

describe("taken actor names", () => {
  it("allows the same name in another type", () => {
    expect(isTaken("compras", { typeId: "area" }, actors, types, [])).toBe(false);
    expect(isTaken("compras", { typeId: "direction" }, actors, types, [])).toBe(true);
  });

  it("also looks at the new actors of the form", () => {
    const selected = [{ name: "Redes", typeName: "Área" }];

    expect(isTaken("redes", { typeId: "area" }, actors, types, selected)).toBe(true);
  });
});
