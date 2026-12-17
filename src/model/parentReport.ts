// The parent report (#1097): after a free check, a parent needs the few skills their child is stuck on, in words, not
// the teacher's heatmap. The skills are the weakest the child has answered on, by the learner model's chance of a right
// first answer at medium level, as the heatmap shades them. Each says the first level that does not go well yet, so the
// report can name what the child can't do and open practice right there.
import type { SkillId } from "../math/practiceSkills.ts";
import type { Level } from "./elo.ts";

/** The most skills a report names: a parent acts on two or three, not a list. */
export const REPORT_SKILLS = 3;
/** A level goes well once a right first answer is more likely than not. */
export const GOES_WELL = 0.5;

/** The chance of a right first answer at each level (easy, medium, hard), and how many answers it rests on. */
export type SkillChance = { p: readonly number[]; n: number };
export type WeakSkill = { skill: SkillId; level: Level };

/**
 * The weakest skills with answers, weakest first (a tie keeps the order of `skills`, the curriculum's), each with the
 * first level not going well yet: the hard one when all go well, as the weakest of a strong child is still the next step.
 */
export function weakestSkills(mastery: Partial<Record<SkillId, SkillChance>>, skills: readonly SkillId[], most = REPORT_SKILLS): WeakSkill[] {
  return skills
    .flatMap((skill) => (mastery[skill]?.n ? [{ skill, p: mastery[skill].p }] : []))
    .sort((a, b) => a.p[1] - b.p[1])
    .slice(0, most)
    .map(({ skill, p }) => {
      const i = p.findIndex((x) => x < GOES_WELL);
      return { skill, level: (i < 0 ? 3 : i + 1) as Level };
    });
}
