import { darijaAr } from "./darija-ar";
/**
 * Global search across the whole app: words, phrases, lessons, dialogues,
 * stories, theories, oral entries, chunks and categories.
 * Accent-tolerant (normalizeFr), pure and testable.
 */
import { allWords, categories } from "../data/content";
import { dialogues } from "../data/dialogues";
import { allGrammarLessons } from "./lessons";
import { speakingScripts } from "../data/speaking-scripts";
import { entretienDialogues } from "../data/entretien";
import { stories } from "../data/stories";
import { seasons } from "../data/seasons";
import { theories } from "../data/lab";
import { chunks, oralEntries } from "../data/oral";
import { streetDialogues, streetPhrases, streetStories } from "../data/street";
import { streetDeepEntries } from "../data/street-deep";
import { streetSeason } from "../data/street-season";
import { streetBookChapters } from "../data/street-book";
import { masterVerbs } from "../data/verb-master";
import { adjectives } from "../data/adjectives";
import { decodedWords, homophoneGroups, readingPassages, readingSounds, readingUnits, trickyWords } from "../data/reading";
import { chunkFr, oralFr } from "../data/fr-explain";
import { dialogueKeyPhraseFr } from "../data/dialogue-fr";
import { normalizeFr } from "./evaluate";
import { loanVerbs, loanwords } from "../data/darija-loanwords";
import type { HelpLang } from "./types";

export type SearchTarget =
  | { kind: "category"; id: string }
  | { kind: "dialogue"; id: string }
  | { kind: "lesson"; id: string }
  | { kind: "story"; id: string }
  | { kind: "chapter"; id: string }
  | { kind: "script"; id: string }
  | { kind: "extra"; name: "oral" | "phrasebook" | "lab" | "stories" | "verbs" | "adjectives" | "reading" | "darija" | "entretien" | "dictionary" };

export interface SearchResult {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  group: string;
  target: SearchTarget;
  score: number;
}

interface Entry extends Omit<SearchResult, "score"> {
  haystack: string;
}

function buildIndex(lang: HelpLang): Entry[] {
  const entries: Entry[] = [];
  const sub = (darija: string, english: string, francais?: string) =>
    lang === "darija" ? darijaAr(darija) : lang === "francais" ? (francais ?? english) : english;

  for (const c of categories) {
    entries.push({
      id: `cat-${c.id}`, emoji: c.emoji, title: c.titleFr,
      subtitle: sub(c.titleDarija, c.titleEn, `${c.words.length} mots`),
      group: sub("Catégories", "Categories", "Catégories"),
      target: { kind: "category", id: c.id },
      haystack: normalizeFr(`${c.titleFr} ${c.titleDarija} ${c.titleEn}`),
    });
  }
  for (const w of allWords) {
    entries.push({
      id: `word-${w.id}`, emoji: "📚", title: w.fr,
      subtitle: sub(w.darija, w.english, w.definitionFr),
      group: sub("Kalemat", "Words", "Mots"),
      target: { kind: "category", id: w.categoryId },
      haystack: normalizeFr(`${w.fr} ${w.darija} ${w.english} ${w.definitionFr}`),
    });
  }
  for (const d of dialogues) {
    entries.push({
      id: `dlg-${d.id}`, emoji: d.emoji, title: d.titleFr,
      subtitle: sub(d.titleDarija, d.titleEn, "Conversation"),
      group: sub("Mohadatat", "Conversations", "Conversations"),
      target: { kind: "dialogue", id: d.id },
      haystack: normalizeFr(`${d.titleFr} ${d.titleDarija} ${d.titleEn} ${d.keyPhrases.map((k) => k.fr).join(" ")}`),
    });
    for (const kp of d.keyPhrases) {
      entries.push({
        id: `kp-${d.id}-${kp.fr}`, emoji: "💬", title: kp.fr,
        subtitle: sub(kp.darija, kp.english, dialogueKeyPhraseFr[kp.fr] ?? kp.fr),
        group: sub("Phrases", "Phrases", "Phrases"),
        target: { kind: "dialogue", id: d.id },
        haystack: normalizeFr(`${kp.fr} ${kp.darija} ${kp.english} ${dialogueKeyPhraseFr[kp.fr] ?? ""}`),
      });
    }
  }
  for (const l of allGrammarLessons()) {
    entries.push({
      id: `gr-${l.id}`, emoji: l.emoji, title: l.titleFr,
      subtitle: sub(l.titleDarija, l.titleEn, "Grammaire"),
      group: sub("Grammaire", "Grammar", "Grammaire"),
      target: { kind: "lesson", id: l.id },
      haystack: normalizeFr(`${l.titleFr} ${l.titleDarija} ${l.titleEn}`),
    });
  }
  for (const sc of speakingScripts) {
    entries.push({
      id: `script-${sc.id}`, emoji: sc.emoji, title: sc.titleFr,
      subtitle: sub(sc.titleDarija, sc.titleEn, sc.titleFr),
      group: sub("Ana li kandwi", "I am the one speaking", "C'est moi qui parle"),
      target: { kind: "script", id: sc.id },
      haystack: normalizeFr(`${sc.titleFr} ${sc.titleDarija} ${sc.titleEn} ${sc.lines.map((l) => l.fr).join(" ")}`),
    });
  }
  for (const d of entretienDialogues) {
    entries.push({
      id: `entretien-${d.id}`, emoji: "🤝", title: d.titleFr,
      subtitle: sub(d.titleDarija, d.poste, d.poste),
      group: "Décrocher un entretien",
      target: { kind: "extra", name: "entretien" },
      haystack: normalizeFr(`${d.titleFr} ${d.titleDarija} ${d.poste} entretien recruteur ${d.steps.map((s) => s.moi).join(" ")}`),
    });
  }
  entries.push({
    id: "dictionary", emoji: "📖", title: sub("قاموسي", "My dictionary", "Mon dictionnaire"),
    subtitle: sub("الكلمات اللي حفظتي", "Words you saved", "Les mots que tu as gardés"),
    group: sub("تعلم", "Learn", "Apprendre"),
    target: { kind: "extra", name: "dictionary" },
    haystack: normalizeFr("dictionnaire dictionary قاموسي mots sauvegardes"),
  });
  for (const s of stories) {
    entries.push({
      id: `story-${s.id}`, emoji: s.emoji, title: s.titleFr,
      subtitle: sub(s.titleDarija, s.titleEn, "Histoire"),
      group: sub("Histoires", "Stories", "Histoires"),
      target: { kind: "story", id: s.id },
      haystack: normalizeFr(`${s.titleFr} ${s.titleDarija} ${s.titleEn} ${s.glossary.map((g) => g.word).join(" ")}`),
    });
  }
  for (const season of seasons) {
    entries.push({
      id: `season-${season.id}`, emoji: season.emoji, title: season.titleFr,
      subtitle: sub(season.titleDarija, season.titleEn, "Saison · histoires"),
      group: sub("Saisons · histoires", "Seasons · stories", "Saisons · histoires"),
      target: { kind: "extra", name: "stories" },
      haystack: normalizeFr(`${season.titleFr} ${season.titleDarija} ${season.titleEn} ${season.characters.join(" ")}`),
    });
    for (const ch of season.chapters) {
      entries.push({
        id: `chapter-${ch.id}`, emoji: ch.emoji, title: ch.titleFr,
        subtitle: sub(ch.titleDarija, ch.titleEn, ch.scene.francais),
        group: sub("Chapitres", "Chapters", "Chapitres"),
        target: { kind: "chapter", id: ch.id },
        haystack: normalizeFr(`${ch.titleFr} ${ch.titleDarija} ${ch.titleEn} ${season.titleFr} ${season.characters.join(" ")} ${ch.scene.darija} ${ch.scene.english} ${ch.keyPhrases.map((k) => k.fr).join(" ")} ${ch.vocab.map((v) => v.fr).join(" ")}`),
      });
      for (const kp of ch.keyPhrases) {
        entries.push({
          id: `ckp-${ch.id}-${kp.fr}`, emoji: "💬", title: kp.fr,
          subtitle: sub(kp.darija, kp.english, kp.fr),
          group: sub("Phrases · chapitres", "Phrases · chapters", "Phrases · chapitres"),
          target: { kind: "chapter", id: ch.id },
          haystack: normalizeFr(`${kp.fr} ${kp.oral ?? ""} ${kp.darija} ${kp.english}`),
        });
      }
    }
  }
  for (const t of theories) {
    entries.push({
      id: `theory-${t.id}`, emoji: t.emoji, title: t.nameFr,
      subtitle: sub("Labo des méthodes", "Methods Lab", "Labo des méthodes"),
      group: sub("Méthodes", "Methods", "Méthodes"),
      target: { kind: "extra", name: "lab" },
      haystack: normalizeFr(`${t.nameFr} ${t.ideaDarija} ${t.ideaEn}`),
    });
  }
  for (const e of oralEntries) {
    entries.push({
      id: `oral-${e.id}`, emoji: "🗣️", title: e.oral,
      subtitle: sub(e.darija, e.english, e.francais ?? oralFr[e.id]?.meaning ?? e.written),
      group: sub("Français oral", "Spoken French", "Français oral"),
      target: { kind: "extra", name: "oral" },
      haystack: normalizeFr(`${e.oral} ${e.written} ${e.darija} ${e.english} ${e.francais ?? oralFr[e.id]?.meaning ?? ""}`),
    });
  }
  for (const c of chunks) {
    entries.push({
      id: `chunk-${c.id}`, emoji: "🧱", title: c.fr,
      subtitle: sub(c.darija, c.english, c.francais ?? chunkFr[c.id] ?? c.fr),
      group: sub("Phrases", "Phrases", "Phrases"),
      target: { kind: "extra", name: "phrasebook" },
      haystack: normalizeFr(`${c.fr} ${c.darija} ${c.english} ${c.francais ?? chunkFr[c.id] ?? ""}`),
    });
  }
  for (const p of streetPhrases) {
    entries.push({
      id: `street-${p.id}`, emoji: "🗣️", title: p.street,
      subtitle: sub(p.meaningDarija, p.meaningEn, p.safe),
      group: sub("فرنسية الشارع والعبارات", "Street French", "Français de rue"),
      target: { kind: "extra", name: "oral" },
      haystack: normalizeFr(`${p.street} ${p.safe} ${p.meaningEn} ${p.example}`) + " " + p.meaningDarija,
    });
  }
  for (const d of streetDialogues) {
    entries.push({
      id: `street-dlg-${d.id}`, emoji: "💬", title: sub(d.titleDarija, d.titleEn, d.titleEn),
      subtitle: sub(d.settingDarija, d.titleEn, d.titleEn),
      group: sub("محادثات الشارع", "Street dialogues", "Dialogues de rue"),
      target: { kind: "extra", name: "oral" },
      haystack: normalizeFr(`${d.titleEn} ${d.lines.map((l) => l.fr).join(" ")}`) + " " + d.titleDarija,
    });
  }
  for (const st of streetStories) {
    entries.push({
      id: `street-story-${st.id}`, emoji: "📖", title: sub(st.titleDarija, st.titleEn, st.titleEn),
      subtitle: sub(st.placeDarija, st.titleEn, st.titleEn),
      group: sub("قصص الشارع", "Street stories", "Histoires de rue"),
      target: { kind: "extra", name: "oral" },
      haystack: normalizeFr(`${st.titleEn} ${st.keyPhrases.join(" ")}`) + " " + st.titleDarija,
    });
  }
  for (const e of streetDeepEntries) {
    entries.push({
      id: `street-deep-${e.id}`, emoji: "🗣️", title: e.street,
      subtitle: sub(e.meaningDarija, e.meaningEn, e.safe),
      group: sub("فرنسية الشارع والعبارات", "Street French", "Français de rue"),
      target: { kind: "extra", name: "oral" },
      haystack: normalizeFr(`${e.street} ${e.safe} ${e.meaningEn} ${e.level}`) + " " + e.meaningDarija + " " + e.whenDarija,
    });
  }
  for (const ep of streetSeason) {
    entries.push({
      id: `street-season-${ep.id}`, emoji: "📖", title: sub(ep.titleDarija, ep.titleFr, ep.titleFr),
      subtitle: sub(ep.summaryDarija, ep.titleFr, ep.titleFr),
      group: sub("موسم الحومة", "Neighbourhood season", "Saison du quartier"),
      target: { kind: "extra", name: "oral" },
      haystack: normalizeFr(`${ep.titleFr} ${ep.keyPhrases.map((k) => k.fr).join(" ")}`) + " " + ep.titleDarija,
    });
  }
  for (const ch of streetBookChapters) {
    entries.push({
      id: `street-book-${ch.id}`, emoji: "📖", title: sub(ch.titleDarija, ch.titleFr, ch.titleFr),
      subtitle: sub("كتاب الحومة", "The Neighbourhood Book", "Le livre du quartier"),
      group: sub("كتاب الحومة", "The Neighbourhood Book", "Le livre du quartier"),
      target: { kind: "extra", name: "oral" },
      haystack: normalizeFr(`${ch.titleFr} ${ch.keyPhrases.map((k) => k.fr).join(" ")}`) + " " + ch.titleDarija,
    });
  }
  for (const v of masterVerbs) {
    entries.push({
      id: `verb-${v.id}`, emoji: "🔤", title: v.infinitive,
      subtitle: sub(v.darija, v.english, v.francais),
      group: sub("Verbes 4 temps", "Verbs in 4 tenses", "Verbes en 4 temps"),
      target: { kind: "extra", name: "verbs" },
      haystack: normalizeFr(`${v.infinitive} ${v.darija} ${v.english} ${v.francais} ${v.participle}`),
    });
  }
  for (const a of adjectives) {
    entries.push({
      id: `adj-${a.id}`, emoji: a.emoji, title: `${a.masc} / ${a.fem}`,
      subtitle: sub(a.darija, a.english, a.francais),
      group: sub("Adjectifs", "Adjectives", "Adjectifs"),
      target: { kind: "extra", name: "adjectives" },
      haystack: normalizeFr(`${a.masc} ${a.fem} ${a.mascPlural} ${a.femPlural} ${a.darija} ${a.english} ${a.francais}`),
    });
  }
  for (const sound of readingSounds) {
    entries.push({
      id: `reading-sound-${sound.id}`, emoji: "🎵", title: `${sound.ipa} ${sound.label}`,
      subtitle: sub(sound.respelling.darija, sound.respelling.english, sound.respelling.francais),
      group: sub("Apprendre à lire", "Learn to read", "Apprendre à lire"),
      target: { kind: "extra", name: "reading" },
      haystack: normalizeFr(`${sound.ipa} ${sound.label} ${sound.spellings.map((x) => `${x.spelling} ${x.examples.join(" ")}`).join(" ")} ${sound.respelling.darija} ${sound.respelling.english} ${sound.respelling.francais}`),
    });
  }
  for (const word of trickyWords) {
    entries.push({
      id: `reading-tricky-${word.id}`, emoji: "🪤", title: word.word,
      subtitle: sub(word.meaning.darija, word.meaning.english, word.meaning.francais),
      group: sub("Mots pièges", "Tricky words", "Mots pièges"),
      target: { kind: "extra", name: "reading" },
      haystack: normalizeFr(`${word.word} ${word.ipa} ${word.meaning.darija} ${word.meaning.english} ${word.meaning.francais} ${word.why.darija} ${word.why.english} ${word.why.francais}`),
    });
  }
  for (const group of homophoneGroups) {
    entries.push({
      id: `reading-homophone-${group.id}`, emoji: "👯", title: group.forms.map((f) => f.word).join(" / "),
      subtitle: sub(group.note.darija, group.note.english, group.note.francais),
      group: sub("Homophones", "Homophones", "Homophones"),
      target: { kind: "extra", name: "reading" },
      haystack: normalizeFr(`${group.forms.map((f) => `${f.word} ${f.meaning.darija} ${f.meaning.english} ${f.meaning.francais}`).join(" ")} ${group.ipa}`),
    });
  }
  for (const word of decodedWords) {
    entries.push({
      id: `reading-decoded-${word.id}`, emoji: "🔎", title: word.word,
      subtitle: sub(word.meaning.darija, word.meaning.english, word.meaning.francais),
      group: sub("Décodeur", "Word decoder", "Décodeur"),
      target: { kind: "extra", name: "reading" },
      haystack: normalizeFr(`${word.word} ${word.chunks.join(" ")} ${word.meaning.darija} ${word.meaning.english} ${word.meaning.francais}`),
    });
  }
  for (const unit of readingUnits) {
    entries.push({
      id: `reading-unit-${unit.id}`, emoji: unit.emoji, title: unit.titleFr,
      subtitle: sub(unit.title.darija, unit.title.english, unit.title.francais),
      group: sub("Apprendre à lire", "Learn to read", "Apprendre à lire"),
      target: { kind: "extra", name: "reading" },
      haystack: normalizeFr(`${unit.titleFr} ${unit.title.darija} ${unit.title.english} ${unit.title.francais}`),
    });
  }
  for (const passage of readingPassages) {
    entries.push({
      id: `reading-passage-${passage.id}`, emoji: passage.emoji, title: passage.titleFr,
      subtitle: sub(passage.title.darija, passage.title.english, passage.title.francais),
      group: sub("Lire à voix haute", "Read aloud", "Lire à voix haute"),
      target: { kind: "extra", name: "reading" },
      haystack: normalizeFr(`${passage.titleFr} ${passage.title.darija} ${passage.title.english} ${passage.title.francais} ${passage.body}`),
    });
  }
  for (const w of loanwords) {
    entries.push({
      id: `loan-${w.id}`, emoji: "🇲🇦", title: `${w.darija} ${w.arabic} → ${w.french}`,
      subtitle: sub(w.noteDarija, w.noteEn, w.exampleFr),
      group: sub("Français f Darija", "French in your Darija", "Le français dans ta darija"),
      target: { kind: "extra", name: "darija" },
      haystack: normalizeFr(`${w.darija} ${w.french} ${w.english} ${w.exampleDarija}`),
    });
  }
  for (const v of loanVerbs) {
    entries.push({
      id: `loanverb-${v.id}`, emoji: "🇲🇦", title: `${v.darija} → ${v.french}`,
      subtitle: sub(v.exampleDarija, v.english, v.exampleFr),
      group: sub("Français f Darija", "French in your Darija", "Le français dans ta darija"),
      target: { kind: "extra", name: "darija" },
      haystack: normalizeFr(`${v.darija} ${v.french} ${v.english}`),
    });
  }
  return entries;
}

let cache: { lang: HelpLang; entries: Entry[] } | null = null;

/** Accent-tolerant search; exact-prefix title matches rank first. */
export function searchAll(query: string, lang: HelpLang, limit = 30): SearchResult[] {
  const q = normalizeFr(query);
  if (q.length < 2) return [];
  if (!cache || cache.lang !== lang) cache = { lang, entries: buildIndex(lang) };
  const terms = q.split(" ").filter(Boolean);
  const out: SearchResult[] = [];
  for (const e of cache.entries) {
    if (!terms.every((t) => e.haystack.includes(t))) continue;
    const titleN = normalizeFr(e.title);
    let score = 1;
    if (titleN === q) score = 100;
    else if (titleN.startsWith(q)) score = 50;
    else if (titleN.includes(q)) score = 25;
    out.push({ id: e.id, emoji: e.emoji, title: e.title, subtitle: e.subtitle, group: e.group, target: e.target, score });
  }
  return out.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, limit);
}
