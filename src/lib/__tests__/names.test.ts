import { describe, expect, it } from "vitest";

import migration from "../../../src-tauri/migrations/001_init.sql?raw";
import { cleanName, toNameKey } from "../names";

describe("cleanName", () => {
  it("removes outer and repeated spaces", () => {
    expect(cleanName("  Web   Institucional ")).toBe("Web Institucional");
  });

  it("returns an empty string for a name made of spaces", () => {
    expect(cleanName("   ")).toBe("");
  });
});

describe("toNameKey", () => {
  it.each(["Área", "area", "AREA", "  área "])("treats %j as the same name", (name) => {
    expect(toNameKey(name)).toBe("area");
  });

  it("keeps the ñ different from the n", () => {
    expect(toNameKey("Año")).toBe("año");
    expect(toNameKey("Año")).not.toBe(toNameKey("Ano"));
  });

  it("ignores diaereses", () => {
    expect(toNameKey("Güemes")).toBe("guemes");
  });

  it("gives the same key to composed and decomposed characters", () => {
    const composed = "Peñón".normalize("NFC");
    const decomposed = "Peñón".normalize("NFD");

    expect(toNameKey(decomposed)).toBe(toNameKey(composed));
    expect(toNameKey(composed)).toBe("peñon");
  });

  it("matches the keys of the records inserted by the initial migration", () => {
    const rows = [...migration.matchAll(/'([^']+)', '([^']+)',\s+strftime/g)];

    expect(rows).toHaveLength(4);
    for (const [, name = "", key] of rows) {
      expect(toNameKey(name)).toBe(key);
    }
  });
});
