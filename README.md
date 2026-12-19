# Frenchy 🦊 Français A1

App dyal ta3lim lfrançais **A1** l lmagharba, b tari9a fun bhal jeu:
categories m9adin mzyan, vocabulaire kamel, w mohadatat tafa3oliya
t9der tdwi biha f lhayat lyawmiya.

A fun, game-like French **A1** learning app for Moroccans: well-organized
categories, a full everyday vocabulary, and interactive conversations you
can actually speak with. Help languages: **Darija b l7orof (Arabizi)** and
**English**. French is the learning language.

**No audio by design.** There is no AI speaker and no microphone: since we
can't ship real native-speaker recordings, the app focuses on reading,
writing, vocabulary and conversation patterns instead of fake voices.

## Try it

Live on Vercel: https://frenchy.vercel.app
(every push to `main` redeploys automatically)

## What's inside

- **🗺️ Learning path** — 18 category units in a sensible order
  (greetings → introduce yourself → numbers → family → food → …),
  each with stars and progress, plus free browsing of all categories.
- **📚 Vocabulary** — 563 A1 words across 18 categories (salutations,
  famille, nourriture, restaurant, maison, ville, transport, shopping,
  vêtements, corps & santé, travail, météo, loisirs, animaux, verbes,
  mots utiles…). Every word has its article (le/la/les), Darija and
  English meanings, and a natural example sentence.
- **💬 Conversations** — 12 interactive dialogues (au café, à la
  boulangerie, chez le médecin, à la gare, entretien de travail…) in a
  chat-bubble UI: pick the right reply, build sentences from word tiles,
  learn from friendly explanations, and keep a phrasebook of key phrases.
- **📐 Grammar** — 10 short, example-heavy mini-lessons (être & avoir,
  articles, présent en -er, négation, questions, futur proche…) each
  ending in quick practice, plus present-tense tables for 12 key verbs.
- **🎮 Games** — flip flashcards with a spaced-repetition review queue
  (Leitner boxes), mixed quizzes (multiple choice, typing with
  accent-tolerant checking, fill-in-the-blank, sentence builder), a
  timed match game, and a daily challenge.
- **⭐ Progression** — XP, levels, day streak, achievements, per-category
  progress and accuracy. Everything is stored locally on the device
  (`localStorage`); no account, no backend, works offline after load.
- **🦊 Renard**, the fox mascot, cheers you on in Darija or English.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
```

```bash
npm test        # vitest: quiz logic, progress/streak, data integrity
npm run build   # production build
npm run lint    # eslint
```

Stack: Next.js 15 (App Router) + TypeScript + Tailwind CSS.
Content lives in `data/` (`vocab-a/b/c.ts`, `dialogues.ts`, `grammar.ts`),
game logic in `lib/` (`quiz.ts`, `progress.ts`), UI in `components/`.

## Roadmap

- A2 level: more categories, passé composé conversations, longer dialogues
- More dialogues per category and branching choices
- Optional real native-speaker audio if recordings become available
