# نهضر بالفرنسية · Frenchy

تطبيق ويب للمغاربة اللي كيفهمو الفرنسية ملي كيسمعوها، ولكن ملي كيجي دورهم يهضرو كيبقاو يقلبو على أول كلمة.

A web app for Moroccans who understand French when they hear it, but freeze when it's
their turn to answer. You listen first and answer from your head — the text, the
translation and the model answer are revealed separately, only when you ask.

**The promise: 28 days, 20 minutes a day, two new 2–3 minute conversations with no text.**
Darija (Arabic script), Darija b l7orof (Arabizi) and English are help languages;
the language you hear and answer in is everyday French as spoken in France.

## Try it

Live on GitHub Pages: https://amine1337.github.io/frenchy/
(every push to `main` redeploys via `.github/workflows/deploy-pages.yml`)

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
```

```bash
npm test        # unit tests for the answer-evaluation engine (vitest)
npm run build   # production build
npm run lint    # eslint (next/core-web-vitals + typescript)
```

No backend, no accounts, no external APIs, no paid services. Progress and saved
phrases live in `localStorage` on the device (v1 simplification; IndexedDB is the
planned upgrade).

## What's in v1 (Batch 1)

- **Aujourd'hui** — today's goal, start/resume, « J'ai deux minutes » quick entry,
  help-language selector (Arabizi / دارجة RTL / English), the 20-minute session shape.
- **Parler — the first scene, complete**: « T'as envoyé l'adresse ? » is heard before
  any French text. Pick your situation (sent yesterday / sending now / will send
  after work / not yet), answer by voice (Web Speech Recognition, fr-FR) or typing,
  take stepwise hints (« Je te… » → model + meaning), and the conversation branches
  on the *meaning* of your answer: sent → « Ah bon ? J'ai rien reçu. Tu l'as envoyée
  à qui ? »; will send → « Vers quelle heure ? »; etc. Then the pronoun flip
  (« Elle me l'envoie. », with « Elle m'envoie l'adresse. » as a stepping stone and
  chunk playback for « elle me »), a recap (meaning reached? target structure?
  hints used?), and saving the phrase to Mes phrases.
  Negation is handled first in the evaluator: « Je ne l'ai pas envoyé » /
  « J'ai rien envoyé » never counts as sent.
- **Les phrases** — all 24 phrase families × présent / passé composé / futur simple,
  with Darija, Arabizi and English meanings. One tense at a time, compare view on
  demand, Écouter / Plus lent / Découper per form, text hidden until revealed.
  Plus the fixed expressions (Ça marche. / Ça me va. / Pas de souci. …).
- **Les pronoms** — « prendre le tram », changer de personne across
  je/tu/il-elle/on/nous/vous/ils-elles in the 3 tenses, listen + say/type + check,
  the full table, and the oral note (« Nous, on prend le tram. »).
- **À l'oral** — clear form vs what you actually hear (T'es où ?, chuis, je sais pas,
  y a, dispo/aprèm, resto/boulot, ouais/galère…), with listen buttons and tu/vous.
- **Programme 28 jours** — all 28 days with week themes, tasks and opening phrases.
  Day 1 is playable (the scene); the rest are marked upcoming.
- **Mes phrases** — phrases saved from the scene plus your own: write the intent in
  Darija/Arabizi/English, add the French now or leave it « À compléter ».
- **Mes progrès** — sessions, attempts, meaning reached, target structure used,
  hints, saved phrases. No single percentage.

### Audio note

Speech is the browser's `speechSynthesis` (fr-FR voice when available) — a
**placeholder for original recordings** by real speakers, which the content model
already anticipates (audio keys per form). Speech input uses the Web Speech
Recognition API where available (Chromium-based browsers); everywhere else the
typed answer and the « I said it out loud » self-check path keep the scene fully
usable. Self-checked attempts are labelled as such in the recap.

## Structure

```
app/            Next.js App Router (layout, home, global styles)
components/     Scene (branching dialogue), PhraseBank, Sections, shared UI
data/content.ts Typed content: 24 phrase families, pronouns, oral cards, 28 days
lib/evaluate.ts Pure answer evaluation (intent / tense / negation / pronouns)
lib/speech.ts   TTS + chunked playback + speech recognition, graceful fallbacks
lib/storage.ts  localStorage persistence (lang, phrases, progress)
lib/i18n.ts     Help-language UI copy (Arabizi / Darija / English)
tests/          Vitest unit tests for the evaluation engine
```

## Roadmap

- **Batch 2 — the 4-week course**: 28 playable sessions, the 24 families wired into
  daily retrieval, pronoun and oral cards in rotation, spaced review
  (1 / 3 / 7 / 14 days after first independent success), « J'ai compris, je bloque »
  routing, IndexedDB progress.
- **Batch 3 — real-world usability**: the three voice games (Dis-le autrement,
  Qui aide qui ?, L'appel surprise), two new final-test conversations, detailed
  results (meaning vs target structure), original voice recordings replacing TTS,
  testing with real learners who understand but hesitate to speak.
