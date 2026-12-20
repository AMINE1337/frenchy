/**
 * Français facile definitions for every vocabulary word, keyed by exact
 * French form. Split by source vocab file to keep each file manageable.
 */
import { definitionsA } from "./definitions-a";
import { definitionsB } from "./definitions-b";
import { definitionsC } from "./definitions-c";
import { definitionsD } from "./definitions-d";

export const definitionsFr: Record<string, string> = {
  ...definitionsA,
  ...definitionsB,
  ...definitionsC,
  ...definitionsD,
};
