// Free worksheets (#/sheets): a tutor picks a grade and a topic and prints ten questions with an answer key, no account.
// The questions are the practice skills at the level that grade teaches, so a sheet asks what the class would.
import type { SkillId } from "../math/practiceSkills.ts";
import { CURRICULUM, gradeOf, type Grade } from "./curriculum.ts";
import type { Level } from "./elo.ts";

export const SHEET_SIZE = 10;

/** The level of a skill that a grade teaches, or null when that grade teaches none of it. */
export const levelAt = (skill: SkillId, grade: Grade): Level | null =>
  ([1, 2, 3] as const).find((L) => gradeOf(skill, L) === grade) ?? null;

/** A grade's topics in course order, each at the level the grade teaches. */
export const sheetTopics = (grade: Grade): { skill: SkillId; level: Level }[] =>
  CURRICULUM.flatMap((skill) => {
    const level = levelAt(skill, grade);
    return level ? [{ skill, level }] : [];
  });

/** One sheet's questions: one seed per sheet, so the same seed prints the same sheet and "New sheet" picks another. */
export const sheetItems = (skill: SkillId, level: Level, seed: number) =>
  Array.from({ length: SHEET_SIZE }, (_, i) => ({ skill, level, seed: seed * SHEET_SIZE + i }));
