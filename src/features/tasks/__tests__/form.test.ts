import { describe, expect, it } from "vitest";

import { DEFAULT_PROJECT_ID } from "../../projects/types";
import { newForm, type TaskForm, validate } from "../form";

const YEAR = 2026;
const form = (changes: Partial<TaskForm>): TaskForm => ({
  ...newForm(DEFAULT_PROJECT_ID, YEAR),
  title: "Renovar dominio",
  ...changes,
});

describe("validate", () => {
  it("saves a task without A/S when the number is empty, whatever the year", () => {
    expect(validate(form({ actionYear: "2025" }), YEAR)).toMatchObject({
      draft: { actionNumber: null },
    });
  });

  it("saves the A/S as numbers", () => {
    expect(validate(form({ actionNumber: "1234", actionYear: "2025" }), YEAR)).toMatchObject({
      draft: { actionNumber: { number: 1234, year: 2025 } },
    });
  });

  it.each(["0012", "0", "12a", "-5", "12345678901"])("rejects the A/S number %j", (number) => {
    expect(validate(form({ actionNumber: number }), YEAR)).toHaveProperty("errors.actionNumber");
  });

  it("asks for the year when there is a number", () => {
    expect(validate(form({ actionNumber: "1", actionYear: "" }), YEAR)).toMatchObject({
      errors: { actionYear: "Falta el año de la A/S." },
    });
  });

  it.each(["1999", "2027", "26"])("rejects the year %j", (year) => {
    const result = validate(form({ actionNumber: "1", actionYear: year }), YEAR);

    expect(result).toHaveProperty("errors.actionYear");
  });

  it("requires a title with something more than spaces", () => {
    expect(validate(form({ title: "   " }), YEAR)).toHaveProperty("errors.title");
  });

  it("keeps the line breaks of the description, and drops a blank one", () => {
    expect(validate(form({ description: "1. Backup\n2. Subir" }), YEAR)).toMatchObject({
      draft: { description: "1. Backup\n2. Subir" },
    });
    expect(validate(form({ description: "  \n " }), YEAR)).toMatchObject({
      draft: { description: null },
    });
  });
});
