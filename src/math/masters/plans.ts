// The flaws each argument task's model answer names, as indices into the essay planner's list of kinds (the locale's
// essayPlan.flaws): 0 one case made a rule, 1 after is not because, 2 the numbers don't carry it, 3 the source has a
// stake, 4 old or narrow data, 5 who was asked, 6 compared with what; 7 and 8 are the wrong moves (judging the issue
// itself, disputing the given facts) and are never a key. Keyed "paper:task"; a position task has none.
import type { Essay, PaperId } from "./kit";
import type { EssaySpec } from "../essayPlan";

const FLAWS: Record<string, number[]> = {
  "write1:1": [0, 1, 2, 3],
  "write2:1": [0, 2, 4],
  "write3:1": [0, 1, 5, 6],
};

export const essaySpecOf = (paper: PaperId, essay: Essay): EssaySpec => {
  const flaws = FLAWS[`${paper}:${essay.n}`];
  return { arg: !!flaws, paras: flaws ? essay.prompt.split("\n") : [essay.prompt], flaws: flaws ?? [], words: essay.minWords };
};
