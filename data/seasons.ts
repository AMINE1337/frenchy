import type { Chapter, Season } from "./seasons-types";
import { seasonsA } from "./seasons-a";
import { seasonsB } from "./seasons-b";
import { seasonsC } from "./seasons-c";

export const seasons: Season[] = [...seasonsA, ...seasonsB, ...seasonsC];

export function chapterById(id: string): { season: Season; chapter: Chapter } | null {
  for (const season of seasons) {
    const chapter = season.chapters.find((c) => c.id === id);
    if (chapter) return { season, chapter };
  }
  return null;
}

export const allChapters: Chapter[] = seasons.flatMap((s) => s.chapters);
