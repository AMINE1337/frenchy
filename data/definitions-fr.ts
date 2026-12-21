/**
 * Français facile definitions for EVERY vocabulary word (1,445/1,445),
 * keyed by exact French form: 852 core definitions + the authored
 * simple-French definitions shipped with the A2/B1/B2 level packs.
 */
import { definitionsA } from "./definitions-a";
import { definitionsB } from "./definitions-b";
import { definitionsC } from "./definitions-c";
import { definitionsD } from "./definitions-d";
import { levelVocab } from "./vocab-levels";
import { cvVocab } from "./vocab-cv";

const packDefinitions: Record<string, string> = {};
for (const lvl of ["A2", "B1", "B2"] as const) {
  for (const w of levelVocab[lvl]) packDefinitions[w.fr] = w.definitionFr;
}
for (const w of cvVocab) packDefinitions[w.fr] = w.definitionFr;

export const definitionsFr: Record<string, string> = {
  ...definitionsA,
  ...definitionsB,
  ...definitionsC,
  ...definitionsD,
  ...packDefinitions,
};
