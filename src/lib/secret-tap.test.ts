import { describe, expect, it } from "vitest";
import { initialTapState, registerTap, type TapState } from "./secret-tap";

function tapTimes(times: number[]) {
  let state: TapState = initialTapState;
  let unlocked = false;
  for (const t of times) {
    const next = registerTap(state, t);
    unlocked = next.unlocked;
    state = next;
  }
  return unlocked;
}

describe("admin corner taps", () => {
  it("opens the admin page on the 7th quick tap", () => {
    expect(tapTimes([1000, 1300, 1600, 1900, 2200, 2500, 2800])).toBe(true);
  });

  it("does not open after only 6 taps", () => {
    expect(tapTimes([1000, 1300, 1600, 1900, 2200, 2500])).toBe(false);
  });

  it("starts over when the taps are too far apart", () => {
    expect(tapTimes([1000, 1300, 1600, 9000, 9300, 9600, 9900])).toBe(false);
  });
});
