/**
 * كتاب الحومة — a real book to read, not short scenes.
 * Twelve long chapters of continuous prose and dialogue in natural
 * street French. Darija notes are pure Arabic script; French stays French.
 */
import { streetBookChaptersA, type BookChapter } from "./street-book-a";
import { streetBookChaptersB } from "./street-book-b";
import { streetBookChaptersC } from "./street-book-c";

export type { BookChapter, BookParagraph } from "./street-book-a";

export const streetBookChapters: BookChapter[] = [
  ...streetBookChaptersA,
  ...streetBookChaptersB,
  ...streetBookChaptersC,
];
