import { describe, expect, it } from "vitest";

import { progress } from "../progress";

describe("progress", () => {
  it("is nothing when there are no tasks", () => {
    expect(progress(0, 0)).toBeNull();
  });

  it("counts the completed tasks out of all of them", () => {
    expect(progress(6, 3)).toEqual({ completed: 3, total: 9, percent: 33 });
  });

  it("rounds down, so it only reaches 100 when nothing is pending", () => {
    expect(progress(1, 2)?.percent).toBe(66);
    expect(progress(1, 199)?.percent).toBe(99);
    expect(progress(0, 4)?.percent).toBe(100);
  });

  it("does not lose a point to floating point", () => {
    expect(progress(71, 29)?.percent).toBe(29);
  });

  it("starts at zero", () => {
    expect(progress(5, 0)?.percent).toBe(0);
  });
});
