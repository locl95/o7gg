import { WowSpecialization } from "../pages/View";
import talentTrees from "./talent-trees.json";

const CLASSES: Record<string, number[][]> = talentTrees.classes;

/**
 * Wowhead's talent calculator, embeddable, opened on the character's build. Null when the
 * build can't be written: a class or a talent Wowhead's trees (talent-trees.json) don't have.
 *
 * The build is a digit per talent, its rank, in Wowhead's order: the class's trees, and
 * each tree's talents by row then column.
 */
export const wowheadTalentCalc = (
  characterClass: string,
  specializations: WowSpecialization[]
): string | null => {
  const classTrees = CLASSES[characterClass];
  if (!classTrees) return null;

  const ranks: Record<number, number> = {};
  specializations
    .flatMap((specialization) => specialization.talents)
    .forEach((talent) => (ranks[talent.id] = talent.rank));
  const known = classTrees.flat();
  if (Object.keys(ranks).some((id) => !known.includes(Number(id)))) return null;

  const build = classTrees
    .map((tree) =>
      tree
        .map((id) => ranks[id] ?? 0)
        .join("")
        .replace(/0+$/, "")
    )
    .join("-")
    .replace(/-+$/, "");
  return `https://www.wowhead.com/classic/en/talent-calc/embed/${characterClass.toLowerCase()}/${build}`;
};
