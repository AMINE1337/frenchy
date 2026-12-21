import type { Chapter, Season } from "./seasons-types";
import { seasonsA } from "./seasons-a";
import { seasonsB } from "./seasons-b";
import { seasonsC } from "./seasons-c";
import { cvChapters } from "./seasons-cv";

// CV-based chapters appended to their role seasons (Scroll includes them).
export const seasons: Season[] = [...seasonsA, ...seasonsB, ...seasonsC].map((s) => ({
  ...s,
  chapters: [...s.chapters, ...cvChapters.filter((c) => c.seasonId === s.id)],
}));

export function chapterById(id: string): { season: Season; chapter: Chapter } | null {
  for (const season of seasons) {
    const chapter = season.chapters.find((c) => c.id === id);
    if (chapter) return { season, chapter };
  }
  return null;
}

export const allChapters: Chapter[] = seasons.flatMap((s) => s.chapters);
