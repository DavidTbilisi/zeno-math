// The keys under a practice answer typed mostly as a number, so a tablet or phone needs no keyboard (and a young
// learner no hunt for "/"): the digits and their signs, plus what the answer's format adds.
import type { Format } from "./practiceTypes";

/** Every pad's keys besides the digits. */
export const PAD_BASE = ["-", ".", "/"];

/** The keys a format adds; a format not here gets no pad (its answers need letters or a picture). */
export const PAD_KEYS: Partial<Record<Format, string[]>> = {
  number: [],
  dp2: [],
  dp3: [],
  fraction: [" "],
  roots: [";"],
  ratio: [":"],
  clock: [":"],
  exact: ["√", "π", "e", "^", "+", "(", ")"],
};
