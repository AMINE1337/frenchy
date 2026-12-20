"use client";

import { useMemo, useState } from "react";
import type { Category, Dialogue, HelpLang, Word } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import {
  accuracy,
  achievements,
  currentStreak,
  dueCount,
  SKILLS,
  skillAccuracy,
  xpLastDays,
  type Skill,
  dayKey,
  exportProgress,
  importProgress,
  levelFromXp,
  levelProgress,
  reviewWordIds,
  unlockedAchievements,
  weakWordIds,
  wordsMasteredCount,
  wordsSeenCount,
  xpEarnedToday,
  xpForLevel,
} from "../lib/storage";
import { missions } from "../data/methods";
import { masterVerbs, top30DaySet, TOP30_VERB_IDS } from "../data/verb-master";
import { meaningOf, normalizeFr } from "../lib/evaluate";
import { pick as L, t } from "../lib/i18n";
import { dialogueIntroFr } from "../data/dialogue-fr";
import { seasons } from "../data/seasons";
import { PATHS } from "../data/seasons-types";
import { nextChapter, seasonProgress } from "../lib/seasons-logic";
import { Btn, Card, CountPill, Empty, Figure, Heading, Mascot, Meta, Panel, PanelTitle, Pill, Progress, Row, Stars } from "./ui";
import { GuidedProgress } from "./Guided";
import { LevelBadge } from "./LevelPicker";
import { LEVEL_META, currentLevel, sortByLevel, wordLevel, type LearnerLevel } from "../lib/level";
import { lessonCounts } from "../lib/lessons";
import { categoryLessons } from "../data/lessons-expand";
/** count only — full scripts lazy-load with the Speaking section */
const SPEAKING_SCRIPTS = 15;

export function categorySeen(state: ProgressState, cat: Category): number {
  return cat.words.filter((w) => (state.words[w.id]?.seen ?? 0) > 0).length;
}
export function categoryMastered(state: ProgressState, cat: Category): number {
  return cat.words.filter((w) => (state.words[w.id]?.box ?? 0) >= 4).length;
}

function catTitle(cat: Category, lang: HelpLang): string {
  return lang === "darija" ? cat.titleDarija : lang === "francais" ? cat.titleFr : cat.titleEn;
}

/* ---------------- home / path ----------------
   Layout (2026-12-20 redesign): headed sections, no duplicate hub cards.
   ☀️ Today (one compact card) → ⚡ Quick start (3 big) → 📚 Learn grid
   (+ secondary chips) → 🏆 Masters row → 🗺️ Parcours path. */

/** Section label over its rows/cards (phone sheet: labels, no boxes-in-boxes). */
function SectionHeading({ emoji, title, caption }: { emoji: string; title: string; caption?: string }) {
  return (
    <div className="mt-7 mb-3 first:mt-5">
      <PanelTitle icon={emoji}>{title}</PanelTitle>
      {caption && <Meta className="truncate mt-0.5">{caption}</Meta>}
    </div>
  );
}

/** Neutral quick-start card: emoji only carries the color, one meta line. */
function HubCard({
  emoji,
  title,
  subtitle,
  onClick,
  className = "",
}: {
  emoji: string;
  title: string;
  subtitle: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <Card onClick={onClick} className={`min-w-0 ${className}`} icon={<span className="text-3xl leading-none">{emoji}</span>}
      title={title} meta={subtitle} />
  );
}

/** Neutral learn-grid card with a surface-2 emoji chip; one meta line. */
function LearnCard({
  emoji,
  title,
  subtitle,
  onClick,
}: {
  emoji: string;
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <Card onClick={onClick} className="min-w-0 min-h-[104px]"
      icon={<span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-surface2 text-2xl">{emoji}</span>}
      title={title} meta={subtitle} />
  );
}

export function HomeTab({
  categories,
  dialogues,
  lang,
  state,
  onCategory,
  onDaily,
  onReview,
  onDialogue,
  onExtra,
  onGoal,
  onDismissInstall,
  onMission,
}: {
  categories: Category[];
  dialogues: Dialogue[];
  lang: HelpLang;
  state: ProgressState;
  onCategory: (c: Category) => void;
  onDaily: () => void;
  onReview: () => void;
  onDialogue: (d: Dialogue) => void;
  onExtra: (name: string) => void;
  onGoal: (xp: number | null) => void;
  onDismissInstall: () => void;
  onMission: (missionId: string, xp: number) => void;
}) {
  const today = dayKey(new Date());
  const dailyDone = state.dailyDoneDay === today;
  const reviewCount = reviewWordIds(state, 99).length;
  const due = dueCount(state);
  const nextDialogue = dialogues.find((d) => !state.dialogues[d.id]?.done) ?? dialogues[0];
  const xpToday = xpEarnedToday(state, today);
  const goalPct = state.dailyGoalXp ? Math.min(1, xpToday / state.dailyGoalXp) : 0;
  const mission = missions.find((m) => state.missionsDone[m.id] !== today) ?? missions[0];
  const missionDone = mission ? state.missionsDone[mission.id] === today : false;
  const top30Mastered = TOP30_VERB_IDS.filter((id) => (state.verbProgress?.[id]?.box ?? 0) >= 3).length;
  const planDay = (() => {
    if (!state.top30PlanStart) return 1;
    const diff = Math.round(
      (Date.parse(today + "T12:00:00") - Date.parse(state.top30PlanStart + "T12:00:00")) / 86400000,
    );
    return diff + 1;
  })();
  const todayVerbs = top30DaySet(Math.min(Math.max(planDay, 1), 6) - 1);
  const totalCategoryWords = categories.reduce((n, c) => n + c.words.length, 0);
  const readingUnitsDone = Object.values(state.readingUnits ?? {}).filter((u) => u.done).length;

  const isUnlocked = (i: number) => {
    if (i <= Math.max(1, state.unlockedUpTo ?? 1)) return true;
    const prev = categories[i - 1];
    return !!state.units[prev.id]?.learnDone || categorySeen(state, prev) >= 5;
  };

  return (
    <div>
      <Mascot
        lang={lang}
        size="text-5xl"
        line={L(
          lang,
          `Salam! Ana Renard 🦊 Ghadi nt3almou lfrançais A1: kalemat, mohadatat w jeux!`,
          `Hi! I'm Renard 🦊 Let's learn A1 French: words, conversations and games!`,
          `Salut ! Je suis Renard 🦊 On apprend le français A1 : des mots, des conversations et des jeux !`,
        )}
      />

      {/* ---------- ☀️ Today: ONE compact card ---------- */}
      <SectionHeading
        emoji="☀️"
        title={L(lang, "Lyoum", "Today", "Aujourd'hui")}
        caption={L(lang, "Hadaf, moraja3a, verbes w mission dyal lyoum", "Goal, review, verbs and today's mission", "Objectif, révision, verbes et mission du jour")}
      />
      <Panel bodyClassName="divide-y divide-line">
          {/* daily goal / onboarding goal picker */}
          {!state.onboarded ? (
            <div className="pb-3">
              <PanelTitle>
                🎯 {L(lang, "Chhal bghiti tt3allem koul nhar?", "How much do you want to learn each day?", "Tu veux apprendre combien chaque jour ?")}
              </PanelTitle>
              <div className="grid grid-cols-3 gap-2 mt-3">
                {([[5, 30], [10, 60], [20, 120]] as const).map(([min, xp]) => (
                  <Btn key={min} variant="secondary" onClick={() => onGoal(xp)} className="min-h-[52px]">
                    <span>{min} min<br /><span className="text-sm text-muted">{xp} XP</span></span>
                  </Btn>
                ))}
              </div>
              <Btn variant="link" onClick={() => onGoal(null)} className="mt-1">
                {L(lang, "Tkhata daba", "Skip for now", "Plus tard")}
              </Btn>
            </div>
          ) : state.dailyGoalXp ? (
            <div className="flex items-center gap-3 pb-3">
              <div className="relative w-14 h-14 shrink-0" aria-hidden>
                <svg viewBox="0 0 100 100" className="w-14 h-14 -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="rgb(var(--ink) / 0.1)" strokeWidth="12" />
                  <circle
                    cx="50" cy="50" r="42" fill="none" stroke="rgb(var(--accent))" strokeWidth="12" strokeLinecap="round"
                    strokeDasharray={`${goalPct * 264} 264`}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xl">
                  {xpToday >= state.dailyGoalXp ? "🏆" : "🎯"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <Figure value={`${xpToday}/${state.dailyGoalXp}`} label={<>{L(lang, "Hadaf lyoum", "Today's goal", "Objectif du jour")} · XP</>} />
                <div className="mt-1.5">
                  <Progress value={goalPct} tone={xpToday >= state.dailyGoalXp ? "ok" : undefined} />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 pb-3 flex-wrap">
              <span className="font-medium flex-1 min-w-[140px]">
                🎯 {L(lang, "Hadaf lyoum?", "Today's goal?", "Objectif du jour ?")}
              </span>
              {[30, 60, 120].map((xp) => (
                <Btn key={xp} variant="small" onClick={() => onGoal(xp)} className="min-h-[40px]">
                  {xp} XP
                </Btn>
              ))}
            </div>
          )}

          {/* review due */}
          <Row
            leading={<span className="text-2xl">↺</span>}
            title={t(lang, "review")}
            meta={due > 0
              ? `⏰ ${due} ${L(lang, "kalemat due daba (SRS)", "words due now (SRS)", "mots à réviser maintenant")}`
              : reviewCount > 0
                ? `${reviewCount} ${L(lang, "kalemat s3iba", "weak words", "mots difficiles")}`
                : L(lang, "Walo due daba — mzyan!", "Nothing due now — nice!", "Rien à réviser — bravo !")}
            trailing={(
              <Btn variant="small" onClick={onReview} className="min-h-[44px]">
                {due > 0 || reviewCount > 0 ? `${Math.max(due, reviewCount)} ↺` : "✓"}
              </Btn>
            )}
          />

          {/* Top 30 day verbs */}
          <Row
            onClick={() => onExtra("verbs")}
            leading={<span className="text-2xl">⭐</span>}
            title={<>Top 30 verbes · {planDay > 6
              ? L(lang, "moraja3a", "review time", "révision")
              : `${L(lang, "Nhar", "Day", "Jour")} ${Math.max(planDay, 1)}/6`}{state.top30DaysDone?.[String(planDay)] ? " ✅" : ""}</>}
            meta={<>{todayVerbs.map((v) => v.infinitive).join(" · ")} — {top30Mastered}/30 {L(lang, "t7afdou", "mastered", "appris")}</>}
            trailing={<span aria-hidden className="text-muted">▶️</span>}
          />

          {/* daily mission */}
          {mission && (
            <Row
              leading={<span className="text-2xl">{mission.emoji}</span>}
              title={<>🎯 {L(lang, "Mission dyal lyoum", "Today's mission", "Mission du jour")} : {L(lang, mission.titleDarija, mission.titleEn, mission.titleEn)}</>}
              meta={L(lang, mission.detailDarija, mission.detailEn, mission.detailEn)}
              trailing={(
                <Btn variant="small" disabled={missionDone} onClick={() => onMission(mission.id, mission.xp)} className="min-h-[44px]">
                  {missionDone ? "✓" : `+${mission.xp} XP`}
                </Btn>
              )}
            />
          )}

          {/* daily challenge */}
          <Row
            leading={<span className="text-2xl">🎯</span>}
            title={t(lang, "daily")}
            meta={dailyDone
              ? t(lang, "dailyDone")
              : L(lang, "10 as2ila · +50 XP bonus", "10 questions · +50 XP bonus", "10 questions · +50 XP")}
            trailing={(
              <Btn variant="small" disabled={dailyDone} onClick={onDaily} className="min-h-[44px]">
                {dailyDone ? "✓" : L(lang, "Bda!", "Start!", "Go !")}
              </Btn>
            )}
          />

          {/* conversation of the day */}
          {nextDialogue && (
            <Row
              onClick={() => onDialogue(nextDialogue)}
              leading={<span className="text-2xl">{nextDialogue.emoji}</span>}
              title={<>💬 {L(lang, "Mohadata dyal lyoum", "Conversation of the day", "Conversation du jour")} : {nextDialogue.titleFr}</>}
              meta={L(lang, nextDialogue.introDarija, nextDialogue.introEn, dialogueIntroFr[nextDialogue.id] ?? nextDialogue.introEn)}
              trailing={<span aria-hidden className="text-muted">▶️</span>}
            />
          )}

          {/* next story chapter for the chosen path */}
          {(() => {
            const next = nextChapter(seasons, state);
            if (!next) return null;
            const path = PATHS.find((pp) => pp.id === next.season.path);
            return (
              <Row
                onClick={() => onExtra("stories")}
                leading={<span className="text-2xl">{next.season.emoji}</span>}
                title={<>{L(lang, "Chapitre jay", "Next chapter", "Prochain chapitre")} : {next.chapter.titleFr}</>}
                meta={<>{path ? L(lang, path.darija, path.english, path.fr) : ""} · {next.season.titleFr} · {L(lang, "tap bach tkammel", "tap to continue", "touche pour continuer")}</>}
                trailing={<span aria-hidden className="text-muted">▶️</span>}
              />
            );
          })()}

          {/* français facile: mot du jour (compact, inside Today) */}
          {lang === "francais" && (
            <div className="py-3">
              {(() => {
                const all = categories.flatMap((c) => c.words);
                const dayNum = Math.floor(new Date(today + "T12:00:00").getTime() / 86400000);
                const mot = all[Math.abs(dayNum) % all.length];
                return (
                  <Card flat>
                    <Meta>🇫🇷 Français facile · ⭐ Le mot du jour</Meta>
                    <div className="font-semibold text-xl break-words">{mot.fr}</div>
                    <div className="text-ink2 text-sm">{mot.definitionFr}</div>
                    <Meta className="truncate italic">« {mot.exampleFr} »</Meta>
                  </Card>
                );
              })()}
            </div>
          )}

          {/* install hint */}
          {!state.installDismissed && (
            <Row
              leading={<span className="text-2xl">📱</span>}
              title={L(lang, "Installi Frenchy f telephonek", "Install Frenchy on your phone", "Installe Frenchy sur ton téléphone")}
              meta={L(
                lang,
                "Menu dyal navigateur → Ajouter à l'écran d'accueil. Ghadi tkhdem hta bla internet!",
                "Browser menu → Add to Home Screen. It even works offline!",
                "Menu du navigateur → Ajouter à l'écran d'accueil. Ça marche même sans internet !",
              )}
              trailing={(
                <Btn variant="icon" onClick={onDismissInstall} aria-label={L(lang, "Sedd", "Dismiss", "Fermer")}>✕</Btn>
              )}
            />
          )}
      </Panel>

      {/* ---------- ⚡ Quick start: 3 big cards ---------- */}
      <SectionHeading
        emoji="⚡"
        title={L(lang, "Bda b zerba", "Quick start", "Commence vite")}
        caption={L(lang, "A7sen 3 tari9a bach tbda daba", "The 3 fastest ways to start now", "Les 3 façons les plus rapides de commencer")}
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <HubCard
          emoji="📱"
          title="Scroll"
          subtitle={`${L(lang, "📖 Histoires: 9ra w swipe + 🗣️ Ana kandwi + t3allem w nta kat scrolli", "📖 Stories: read & swipe + 🗣️ I speak + learn while you scroll", "📖 Histoires : lis et swipe + 🗣️ C'est moi qui parle + apprends en scrollant")}${(state.scrollTotal ?? 0) > 0 ? ` · ${state.scrollTotal}` : ""}`}
          onClick={() => onExtra("scroll")}
          className="col-span-2 sm:col-span-1"
        />
        <HubCard
          emoji="🇲🇦"
          title={L(lang, "Nta deja kat3raf français!", "You already speak French!", "Tu parles déjà français !")}
          subtitle={L(lang, "Tomobil, biro, lconji… 300+ kalemat f Darija dyalek", "Tomobil, biro, lconji… 300+ French words in your Darija", "Tomobil, biro, lconji… 300+ mots dans ta darija")}
          onClick={() => onExtra("darija")}
          className="col-span-2 sm:col-span-1"
        />
        <HubCard
          emoji="🔍"
          title={L(lang, "Décodeur", "Decoder", "Décodeur")}
          subtitle={L(lang, "Ay kelma jdida → n9raha lik", "Any new word → read it", "Un mot nouveau → lis-le")}
          onClick={() => onExtra("decoder")}
        />
        <HubCard
          emoji="⭐"
          title="Top 30 verbes"
          subtitle={`Hier · Aujourd'hui · Demain · ${top30Mastered}/30`}
          onClick={() => onExtra("verbs")}
        />
      </div>

      {/* ---------- 📚 Learn grid ---------- */}
      <SectionHeading
        emoji="📚"
        title={L(lang, "T3allem", "Learn", "Apprendre")}
        caption={L(lang, "Kolchi m9ad b categories", "Everything, organized by category", "Tout, organisé par catégories")}
      />
      <Card onClick={() => onExtra("curriculum")} className="mb-3 min-h-[72px]"
        icon={<span className="text-4xl">🗺️</span>}
        title={L(lang, "Parcours par niveau A1 → B2", "Level curriculum A1 → B2", "Parcours par niveau A1 → B2")}
        meta={L(lang, "32 unités: chnou t9ra, b ay tartib, w exit check", "32 units: what to study, in what order, exit checks", "32 unités : quoi étudier, dans quel ordre, tests de fin")} />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <LearnCard
          emoji="🗂️"
          title={t(lang, "categories")}
          subtitle={`${categories.length} catégories · ${lessonCounts().vocabLessons} ${L(lang, "doros", "lessons", "leçons")} · ${totalCategoryWords} ${t(lang, "words")}`}
          onClick={() => onExtra("categories")}
        />
        <LearnCard
          emoji="🗣️"
          title={L(lang, "Ana li kandwi", "I am the one speaking", "C'est moi qui parle")}
          subtitle={`${SPEAKING_SCRIPTS} scripts · 📞 appel · 🤝 entretien`}
          onClick={() => onExtra("ana")}
        />
        <LearnCard
          emoji="📐"
          title={t(lang, "grammar")}
          subtitle={`${lessonCounts().grammar} ${L(lang, "doros · 7+ catégories", "lessons · 7+ categories", "leçons · 7+ catégories")}`}
          onClick={() => onExtra("grammar")}
        />
        <LearnCard
          emoji="🗣️"
          title={L(lang, "Français oral", "Spoken French", "Français oral")}
          subtitle={`${lessonCounts().oralLessons} ${L(lang, "doros · chuis, chais pas, argot…", "lessons · chuis, chais pas, slang…", "leçons · chuis, chais pas, argot…")}`}
          onClick={() => onExtra("oral")}
        />
        <LearnCard
          emoji="📖"
          title={L(lang, "Lecture · 9raya", "Reading", "Lecture")}
          subtitle={`12 ${L(lang, "unités · carte des sons", "units · sound map", "unités · carte des sons")} · ${readingUnitsDone}/12`}
          onClick={() => onExtra("reading")}
        />
        <LearnCard
          emoji="📚"
          title={L(lang, "Histoires", "Stories", "Histoires")}
          subtitle={`48 ${L(lang, "chapitres w histoires", "chapters & stories", "chapitres et histoires")} · 🗣️ ${SPEAKING_SCRIPTS} scripts`}
          onClick={() => onExtra("stories")}
        />
        <LearnCard
          emoji="🧪"
          title={L(lang, "Labo des méthodes", "Methods Lab", "Labo des méthodes")}
          subtitle={`16 ${L(lang, "théories wllaw jeux", "theories turned into games", "idées en jeux")}${due > 0 ? ` · ⏰ ${due}` : ""}${state.mistakes.length > 0 ? ` · 📓 ${state.mistakes.length}` : ""}`}
          onClick={() => onExtra("lab")}
        />
        <LearnCard
          emoji="💬"
          title="Phrasebook"
          subtitle={L(lang, "Phrases l lhayat lyoumiya", "Phrases for daily life", "Phrases pour la vie de tous les jours")}
          onClick={() => onExtra("phrasebook")}
        />
        <LearnCard
          emoji="🎙️"
          title={L(lang, "Prononciation", "Pronunciation", "Prononciation")}
          subtitle={`10 ${L(lang, "doros · ou · u · eu · nasales", "lessons · ou · u · eu · nasals", "leçons · ou · u · eu · nasales")}`}
          onClick={() => onExtra("pronunciation")}
        />
      </div>

      {/* secondary learn links: methods / drill / placement / DELF stay reachable */}
      <div className="grid grid-cols-4 gap-2 mt-3">
        {([
          ["methods", "🧠", L(lang, "Méthodes", "Methods", "Méthodes")],
          ["drill", "🔤", L(lang, "Conjugaison", "Conjugation", "Conjugaison")],
          ["placement", "🧭", L(lang, "Niveau", "Level test", "Niveau")],
          ["delf", "🎓", "DELF A1"],
        ] as const).map(([name, emoji, label]) => (
          <Btn
            key={name}
            variant="secondary"
            onClick={() => onExtra(name)}
            className="flex-col gap-1 px-1 text-[11px] sm:text-xs min-h-[72px] min-w-0 rounded-lg"
          >
            <span className="text-2xl" aria-hidden>{emoji}</span>
            <span className="max-w-full truncate">{label}</span>
          </Btn>
        ))}
      </div>

      {/* ---------- 🏆 Masters row ---------- */}
      <SectionHeading
        emoji="🏆"
        title="Masters"
        caption={L(lang, "7fed b l3ab w tamrin", "Memorize by playing and practicing", "Mémorise en jouant et en t'entraînant")}
      />
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <Card onClick={() => onExtra("verbs")} className="min-w-0"
          icon={<span className="text-3xl leading-none">🔤</span>}
          title={L(lang, "Verbes", "Verbs", "Verbes")}
          meta={<>{masterVerbs.length} · 3 temps</>} />
        <Card onClick={() => onExtra("adjectives")} className="min-w-0"
          icon={<span className="text-3xl leading-none">🎨</span>}
          title={L(lang, "Adjectifs", "Adjectives", "Adjectifs")}
          meta={L(lang, "Accord · place", "Agreement · place", "Accord · place")} />
        <Card onClick={() => onExtra("games")} className="min-w-0"
          icon={<span className="text-3xl leading-none">🎮</span>}
          title={L(lang, "Jeux", "Games", "Jeux")}
          meta={L(lang, "L3ab w t3allem", "Play and learn", "Joue et apprends")} />
      </div>

      {/* ---------- 🗺️ Parcours (existing path logic / locks / stars) ---------- */}
      <SectionHeading
        emoji="🗺️"
        title={L(lang, "Parcours · Tri9 dyal ta3allom", "Parcours · Learning path", "Parcours")}
        caption={t(lang, "freeBrowse")}
      />

      <Panel bodyClassName="divide-y divide-line">
        {categories.map((cat, i) => {
          const unlocked = isUnlocked(i);
          const stars = state.units[cat.id]?.stars ?? 0;
          const seen = categorySeen(state, cat);
          return (
            <Row
              key={cat.id}
              onClick={unlocked ? () => onCategory(cat) : undefined}
              className={unlocked ? "" : "opacity-50 grayscale"}
              leading={<span className="text-3xl">{unlocked ? cat.emoji : "🔒"}</span>}
              title={cat.titleFr}
              meta={<>{catTitle(cat, lang)} · {seen}/{cat.words.length} {t(lang, "seen")}</>}
              trailing={(
                <span className="flex items-center gap-2">
                  {stars > 0 && <Stars n={stars} size="text-xs" />}
                  <CountPill>{cat.words.length}</CountPill>
                </span>
              )}
            />
          );
        })}
      </Panel>
      <div className="text-center text-6xl py-4 anim-float">🏆</div>
      <p className="text-center text-muted pb-4">
        {L(lang, "Lhadaf: vocabulaire kamel + mohadatat t9der tdwi biha!", "Goal: full vocabulary + conversations you can actually speak!", "Objectif : beaucoup de mots et des conversations pour parler pour de vrai !")}
      </p>
    </div>
  );
}


/* ---------------- categories + search ---------------- */

export function CategoriesTab({
  categories,
  lang,
  state,
  onCategory,
  onExtra,
}: {
  categories: Category[];
  lang: HelpLang;
  state: ProgressState;
  onCategory: (c: Category) => void;
  onExtra?: (name: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [showAllLevels, setShowAllLevels] = useState(false);
  const q = normalizeFr(query);
  const results: Word[] = useMemo(() => {
    if (q.length < 2) return [];
    return categories
      .flatMap((c) => c.words)
      .filter(
        (w) =>
          normalizeFr(w.fr).includes(q) ||
          normalizeFr(w.darija).includes(q) ||
          normalizeFr(w.english).includes(q) ||
          normalizeFr(w.definitionFr).includes(q),
      )
      .slice(0, 60);
  }, [q, categories]);
  const level = currentLevel(state);
  const sortedResults = (showAllLevels ? sortByLevel(results, wordLevel, level)
    : results.filter((w) => wordLevel(w) === level)).slice(0, 40);
  const visibleCategories = showAllLevels ? categories
    : categories.filter((cat) => cat.words.some((w) => wordLevel(w) === level));

  return (
    <div>
      <Heading title={<>🗂️ {t(lang, "learn")}</>}
        subtitle={<>{categories.length} {t(lang, "categories").toLowerCase()} · {L(lang, "wla bda b ay section", "or jump into any section", "ou commence par une section")}</>} />
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <Pill>
          {/* level color lives only in this small dot */}
          <span aria-hidden className="inline-block w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: LEVEL_META[level].color }} />
          {level}
        </Pill>
        <Meta className="flex-1 truncate">{visibleCategories.length}/{categories.length} {t(lang, "categories").toLowerCase()} · {categories.flatMap((c) => c.words).filter((w) => wordLevel(w) === level).length} {t(lang, "words")}</Meta>
        <Btn variant="small" onClick={() => setShowAllLevels(!showAllLevels)}
          className={`min-h-[44px] ${showAllLevels ? "bg-primary text-onPrimary" : ""}`}>
          {showAllLevels ? L(lang, `Ghir ${level}`, `Only ${level}`, `Seulement ${level}`) : L(lang, "Chouf kolchi", "Show all levels", "Tous les niveaux")}
        </Btn>
      </div>
      {onExtra && (
        <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0 pb-1" role="group" aria-label={t(lang, "learn")}>
          {([
            ["grammar", "📐", t(lang, "grammar")],
            ["verbs", "🔤", L(lang, "Verbes", "Verbs", "Verbes")],
            ["adjectives", "🎨", L(lang, "Adjectifs", "Adjectives", "Adjectifs")],
            ["oral", "🗣️", "Oral"],
            ["reading", "📖", L(lang, "Lecture", "Reading", "Lecture")],
            ["games", "🎮", L(lang, "Jeux", "Games", "Jeux")],
          ] as const).map(([name, emoji, label]) => (
            <Btn key={name} variant="small" onClick={() => onExtra(name)} className="shrink-0 min-h-[44px]">
              {emoji} {label}
            </Btn>
          ))}
        </div>
      )}
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`🔎 ${t(lang, "searchWords")}`}
        className="mt-4 w-full min-h-[52px] rounded-[var(--r)] border border-line bg-surface2 px-4 py-3 text-ink outline-none focus:border-ink"
      />

      {q.length >= 2 ? (
        <Panel className="mt-4 mb-4" bodyClassName="divide-y divide-line">
          {results.length === 0 && (
            <Empty icon="🦊" title={L(lang, "Ma l9ina walo 🦊 Jarreb kelma okhra.", "Nothing found 🦊 Try another word.", "Rien trouvé 🦊 Essaie un autre mot.")}
              action={<Btn variant="secondary" onClick={() => setQuery("")}>🗂️ {t(lang, "categories")}</Btn>} />
          )}
          {sortedResults.map((w) => {
            const cat = categories.find((c) => c.id === w.categoryId)!;
            return (
              <Row
                key={w.id}
                onClick={() => onCategory(cat)}
                leading={<span className="text-2xl">{cat.emoji}</span>}
                title={w.fr}
                meta={<>{meaningOf(w, lang)} · {w.exampleFr}</>}
                trailing={(
                  <Pill>
                    {/* level color lives only in this small dot */}
                    <span aria-hidden className="inline-block w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: LEVEL_META[wordLevel(w)].color }} />
                    {wordLevel(w)}
                  </Pill>
                )}
              />
            );
          })}
        </Panel>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5 pb-4">
          {visibleCategories.map((cat) => {
            const seen = categorySeen(state, cat);
            const stars = state.units[cat.id]?.stars ?? 0;
            return (
              <Card key={cat.id} onClick={() => onCategory(cat)} className="min-h-[148px] min-w-0"
                icon={<span className="text-4xl">{cat.emoji}</span>}
                title={cat.titleFr}
                meta={catTitle(cat, lang)}
                pill={<CountPill>{cat.words.length}</CountPill>}>
                <div className="mt-3">
                  <Progress value={seen / cat.words.length} />
                  <Meta className="truncate mt-1.5">
                    {seen}/{cat.words.length} {t(lang, "words")} · 📚 {categoryLessons(cat.id).filter((l) => state.categoryLessons?.[l.id]?.done).length}/4 {L(lang, "doros", "lessons", "leçons")}{stars > 0 ? <> · <Stars n={stars} size="text-xs" /></> : null}
                  </Meta>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------------- category detail ---------------- */

export function CategoryDetail({
  category,
  dialogue,
  lang,
  state,
  onLearn,
  onQuiz,
  onMatch,
  onDialogue,
  onBack,
  onToggleFavorite,
  onLesson,
}: {
  category: Category;
  dialogue?: Dialogue;
  lang: HelpLang;
  state: ProgressState;
  onLearn: () => void;
  onQuiz: () => void;
  onMatch: () => void;
  onDialogue: (d: Dialogue) => void;
  onBack: () => void;
  onToggleFavorite: (wordId: string) => void;
  onLesson?: (step: 1 | 2 | 3 | 4) => void;
}) {
  const [openWord, setOpenWord] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const level = currentLevel(state);
  const orderedWords = sortByLevel(category.words, wordLevel, level);
  const bandWords = orderedWords.filter((w) => wordLevel(w) === level);
  const visibleWords = showAll ? orderedWords : bandWords;
  const seen = categorySeen(state, category);
  const mastered = categoryMastered(state, category);
  const stars = state.units[category.id]?.stars ?? 0;
  const best = state.matchBest[category.id];

  return (
    <div className="pb-6">
      <Btn variant="link" onClick={onBack}>← {t(lang, "categories")}</Btn>
      <Panel className="mt-3">
        <div className="flex items-center gap-4">
          <span className="text-5xl sm:text-6xl anim-wiggle shrink-0" aria-hidden>{category.emoji}</span>
          <div className="flex-1 min-w-0">
            <Heading title={category.titleFr} subtitle={catTitle(category, lang)} />
            <Stars n={stars} />
          </div>
          <CountPill>{category.words.length}</CountPill>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Figure value={`${seen}/${category.words.length}`} label={t(lang, "seen")} />
          <Meta className="truncate">{mastered} {t(lang, "mastered")} 🎯{best !== undefined && <> · ⚡ {t(lang, "bestTime")} {best}s</>}</Meta>
        </div>
        <div className="mt-2"><Progress value={seen / category.words.length} /></div>
      </Panel>

      {onLesson && (
        <Panel className="mt-4" title={<>📚 {L(lang, "Tri9 dyal doros", "Lesson path", "Parcours de leçons")}</>}
          count={`${categoryLessons(category.id).filter((l) => state.categoryLessons?.[l.id]?.done).length}/4`}>
          <div className="divide-y divide-line">
            {categoryLessons(category.id).map((l) => {
              const prog = state.categoryLessons?.[l.id];
              return (
                <Row
                  key={l.id}
                  onClick={() => onLesson(l.step)}
                  leading={<span className="text-2xl">{["🔎", "💬", "🎭", "🎯"][l.step - 1]}</span>}
                  title={<>{l.step}. {L(lang, l.titleDarija, l.titleEn, l.titleFr)}</>}
                  meta={L(lang,
                    ["Kalemat jdad b flashcards", "Phrases tsta3melhom b sah", "Golhom b soutek f situation", "Test sghir bach t2akked"][l.step - 1],
                    ["New words with flashcards", "Phrases you will really use", "Say them aloud in a situation", "Quick test to check"][l.step - 1],
                    ["Nouveaux mots en cartes", "Des phrases à utiliser pour de vrai", "Dis-les à voix haute en situation", "Petit test pour vérifier"][l.step - 1])}
                  trailing={prog?.done ? <Pill tone="ok">✓ {prog.best}%</Pill> : <span aria-hidden className="text-muted">›</span>}
                />
              );
            })}
          </div>
        </Panel>
      )}

      <div className="grid grid-cols-3 gap-2.5 mt-4">
        <Btn variant="primary" onClick={onLearn} className="px-2 py-4 flex-col gap-1">
          <span aria-hidden>🃏</span>{t(lang, "learn")}
        </Btn>
        <Btn variant="secondary" onClick={onQuiz} className="px-2 py-4 flex-col gap-1">
          <span aria-hidden>❓</span>{t(lang, "quiz")}
        </Btn>
        <Btn variant="secondary" onClick={onMatch} className="px-2 py-4 flex-col gap-1">
          <span aria-hidden>⚡</span>{t(lang, "match")}
        </Btn>
      </div>

      {dialogue && (
        <Card onClick={() => onDialogue(dialogue)} className="mt-3"
          icon={<span className="text-5xl">{dialogue.emoji}</span>}
          title={<>💬 {dialogue.titleFr}</>}
          meta={L(lang, dialogue.introDarija, dialogue.introEn, dialogueIntroFr[dialogue.id] ?? dialogue.introEn)} />
      )}

      <div className="flex items-center gap-2 mt-6 mb-3 flex-wrap">
        <PanelTitle className="flex-1" count={`${visibleWords.length}/${category.words.length}`}>
          📖 {t(lang, "words")} · {level}
        </PanelTitle>
        <Btn variant="small" onClick={() => setShowAll(!showAll)}
          className={`min-h-[44px] ${showAll ? "bg-primary text-onPrimary" : ""}`}>
          {showAll ? L(lang, `Ghir ${level}`, `Only ${level}`, `Seulement ${level}`) : L(lang, "Chouf kolchi", "Show all levels", "Tous les niveaux")}
        </Btn>
      </div>
      {visibleWords.length === 0 && <Empty icon="🦊" title={L(lang, `Walo kalemat ${level} f had catégorie — chouf kolchi.`, `No ${level} words in this category — show all levels.`, `Pas de mots ${level} ici — tous les niveaux.`)} />}
      <Panel bodyClassName="divide-y divide-line">
        {visibleWords.map((w) => {
          const wp = state.words[w.id];
          const open = openWord === w.id;
          return (
            <div key={w.id}>
              <Row
                onClick={() => setOpenWord(open ? null : w.id)}
                title={<>{w.fr} <span className="text-muted font-normal">— {meaningOf(w, lang)}</span></>}
                trailing={(
                  <span className="flex items-center gap-2">
                    <Pill>
                      {/* level color lives only in this small dot */}
                      <span aria-hidden className="inline-block w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: LEVEL_META[wordLevel(w)].color }} />
                      {wordLevel(w)}
                    </Pill>
                    <span
                      role="button"
                      aria-label="Favorite"
                      onClick={(e) => { e.stopPropagation(); onToggleFavorite(w.id); }}
                      className={`text-xl cursor-pointer ${state.favorites.includes(w.id) ? "" : "opacity-30 grayscale"}`}
                    >
                      ⭐
                    </span>
                    {wp && wp.box >= 4 ? (
                      <span title="mastered">🎯</span>
                    ) : wp && wp.seen > 0 ? (
                      <span className="text-sm text-muted">{"●".repeat(wp.box)}{"○".repeat(5 - wp.box)}</span>
                    ) : null}
                  </span>
                )}
              />
              {open && (
                <div className="mb-3 bg-surface2 rounded-lg px-3 py-2 anim-slide-up">
                  <span className="block font-medium">🇫🇷 {w.exampleFr}</span>
                  <span className="block text-muted">{w.exampleEn}</span>
                  <Meta className="mt-1">
                    {lang === "francais" ? `🇫🇷 ${w.definitionFr}` : lang === "darija" ? w.english : w.darija}
                  </Meta>
                </div>
              )}
            </div>
          );
        })}
      </Panel>
    </div>
  );
}

/* ---------------- progress ---------------- */

export function ProgressTab({
  categories,
  lang,
  state,
  totalWords,
  onReset,
  onToggleFavorite,
  onImport,
  onExtra,
  notificationsCard,
  profileCard,
  onPickLevel,
}: {
  categories: Category[];
  lang: HelpLang;
  state: ProgressState;
  totalWords: number;
  onReset: () => void;
  onToggleFavorite: (wordId: string) => void;
  onImport: (s: ProgressState) => void;
  onExtra?: (name: string) => void;
  notificationsCard?: React.ReactNode;
  profileCard?: React.ReactNode;
  onPickLevel?: (l: LearnerLevel) => void;
}) {
  const today = dayKey(new Date());
  const level = levelFromXp(state.xp);
  const unlocked = new Set(unlockedAchievements(state).map((a) => a.id));
  const [confirmReset, setConfirmReset] = useState(false);
  const [importCode, setImportCode] = useState("");
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const allWords = categories.flatMap((c) => c.words);
  const wordByIdLocal = new Map(allWords.map((w) => [w.id, w]));
  const favoriteWords = state.favorites.map((id) => wordByIdLocal.get(id)).filter((w): w is Word => !!w);
  const weakWords = weakWordIds(state).map((id) => wordByIdLocal.get(id)).filter((w): w is Word => !!w);

  return (
    <div className="pb-6">
      <div className="flex items-center gap-3 flex-wrap">
        <Heading className="flex-1" title={<>📊 {t(lang, "progress")}</>} />
        {onPickLevel && <LevelBadge lang={lang} state={state} onPick={onPickLevel} big onOpenCurriculum={onExtra ? () => onExtra("curriculum") : undefined} />}
      </div>

      <Panel className="mt-4" bodyClassName="flex items-center gap-3 sm:gap-5">
        <div className="relative w-24 h-24 shrink-0">
          <svg viewBox="0 0 100 100" className="w-24 h-24 -rotate-90">
            <circle cx="50" cy="50" r="42" fill="none" stroke="rgb(var(--control))" strokeWidth="11" />
            <circle
              cx="50" cy="50" r="42" fill="none" stroke="rgb(var(--accent))" strokeWidth="11" strokeLinecap="round"
              strokeDasharray={`${levelProgress(state.xp) * 264} 264`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-semibold">{level}</span>
            <span className="text-xs text-muted">{t(lang, "level")}</span>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <Figure value={<>⭐ {state.xp}</>} label="XP" />
          <Meta className="truncate">
            {L(lang, "Ba9i", "", "Encore")} {xpForLevel(level + 1) - state.xp} XP {L(lang, `l niveau ${level + 1}`, `to level ${level + 1}`, `pour le niveau ${level + 1}`)}
          </Meta>
          <div className="mt-2"><Progress value={levelProgress(state.xp)} /></div>
          <p className="font-medium mt-2">🔥 {currentStreak(state, today)} {t(lang, "streak")}</p>
        </div>
        <div className="text-6xl anim-float hidden sm:block" aria-hidden>🦊</div>
      </Panel>

      <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-3">
        <Card className="text-center">
          <Figure className="justify-center" value={<>{wordsSeenCount(state)}<span className="text-muted text-lg">/{totalWords}</span></>} />
          <Meta className="truncate justify-center">👀 {t(lang, "seen")}</Meta>
        </Card>
        <Card className="text-center">
          <Figure className="justify-center">{wordsMasteredCount(state)}</Figure>
          <Meta className="truncate justify-center">🎯 {t(lang, "mastered")}</Meta>
        </Card>
        <Card className="text-center">
          <Figure className="justify-center">{accuracy(state)}%</Figure>
          <Meta className="truncate justify-center">🎯 {t(lang, "accuracy")}</Meta>
        </Card>
      </div>

      <GuidedProgress lang={lang} state={state} today={dayKey(new Date())} />
      {onExtra && (
        <Card onClick={() => onExtra("curriculum")} className="mt-4 min-h-[72px]"
          icon={<span className="text-4xl">🗺️</span>}
          title={L(lang, "Parcours par niveau", "Level curriculum", "Parcours par niveau")}
          meta={<>A1 → A2 → B1 → B2 · 32 {L(lang, "unités", "units", "unités")}</>} />
      )}

      {profileCard && (
        <>
          <PanelTitle className="mt-7 mb-3">🧭 {L(lang, "Tri9i · profil", "My path · profile", "Mon parcours · profil")}</PanelTitle>
          {profileCard}
          <Panel className="mt-3" bodyClassName="divide-y divide-line">
            {seasons.map((season) => {
              const pr = seasonProgress(season, state);
              const path = PATHS.find((pp) => pp.id === season.path);
              return (
                <div key={season.id} className="py-2.5">
                  <Row className="py-0"
                    leading={<span className="text-xl">{season.emoji}</span>}
                    title={<>{path ? L(lang, path.darija, path.english, path.fr) : season.titleFr}{state.profile?.path === season.path ? " ⭐" : ""}</>}
                    trailing={<CountPill>{pr.done}/{pr.total} · ⭐{pr.stars}</CountPill>} />
                  <div className="mt-1.5"><Progress value={pr.total ? pr.done / pr.total : 0} /></div>
                </div>
              );
            })}
          </Panel>
        </>
      )}

      {notificationsCard && (
        <>
          <PanelTitle className="mt-7 mb-3">🔔 {L(lang, "Notifications", "Notifications", "Notifications")}</PanelTitle>
          {notificationsCard}
        </>
      )}

      <PanelTitle className="mt-7 mb-3">🧪 {L(lang, "Labo des méthodes · analytics", "Methods Lab · analytics", "Labo des méthodes · tes résultats")}</PanelTitle>
      <Panel>
        <div className="grid gap-3">
          {SKILLS.map((skill: Skill) => {
            const acc = skillAccuracy(state, skill);
            const answered = state.skillStats?.[skill]?.answered ?? 0;
            const label = {
              vocabulaire: L(lang, "📚 Vocabulaire", "📚 Vocabulary", "📚 Vocabulaire"),
              grammaire: L(lang, "📐 Grammaire", "📐 Grammar", "📐 Grammaire"),
              oral: "🗣️ Oral",
              conversation: L(lang, "💬 Mohadata", "💬 Conversation", "💬 Conversation"),
              lecture: L(lang, "📖 9raya", "📖 Reading", "📖 Lecture"),
              ecriture: L(lang, "✍️ Ktaba", "✍️ Writing", "✍️ Écriture"),
            }[skill];
            return (
              <div key={skill}>
                <Row className="py-0" title={label}
                  trailing={(
                    <span className="flex items-center gap-2">
                      <Meta>{answered} {L(lang, "jawb", "answers", "réponses")}</Meta>
                      {acc === null ? <CountPill>—</CountPill> : <Pill tone={acc >= 70 ? "ok" : acc >= 45 ? "warning" : "error"}>{acc}%</Pill>}
                    </span>
                  )} />
                <div className="mt-1">
                  <Progress value={(acc ?? 0) / 100} tone={acc === null ? "neutral" : acc >= 70 ? "ok" : acc >= 45 ? "warning" : "error"} />
                </div>
              </div>
            );
          })}
        </div>
        <PanelTitle className="mt-5 mb-2">⭐ XP {L(lang, "akhir 7 iyam", "last 7 days", "les 7 derniers jours")}</PanelTitle>
        <div className="flex items-end gap-2 h-24">
          {(() => {
            const days = xpLastDays(state, today, 7);
            const max = Math.max(10, ...days.map((d) => d.xp));
            return days.map((d) => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                <span className="font-medium text-xs tabular-nums">{d.xp}</span>
                <div
                  className="w-full rounded-t-lg bg-control"
                  style={{ height: `${Math.max(4, (d.xp / max) * 64)}px` }}
                  title={`${d.day}: ${d.xp} XP`}
                />
                <span className="text-muted text-[10px]">{d.day.slice(5)}</span>
              </div>
            ));
          })()}
        </div>
        <div className="grid grid-cols-3 gap-2 mt-4 text-center">
          <Card flat>
            <Figure className="justify-center">⏰ {dueCount(state)}</Figure>
            <Meta className="truncate justify-center">{L(lang, "kalemat due", "words due", "mots à réviser")}</Meta>
          </Card>
          <Card flat>
            <Figure className="justify-center">📓 {state.mistakes.length}</Figure>
            <Meta className="truncate justify-center">{L(lang, "aghlat msajla", "mistakes logged", "erreurs notées")}</Meta>
          </Card>
          <Card flat>
            <Figure className="justify-center">
              🪞 {state.calibration ? `${state.calibration.sureRight + state.calibration.unsureRight}/${state.calibration.sureRight + state.calibration.sureWrong + state.calibration.unsureRight + state.calibration.unsureWrong}` : "—"}
            </Figure>
            <Meta className="truncate justify-center">
              {lang === "darija" ? "calibration" : "calibration"}
              {state.calibration && state.calibration.sureWrong > 0 ? ` · 🚨 ${state.calibration.sureWrong}` : ""}
            </Meta>
          </Card>
        </div>
        {onExtra && (
          <Btn variant="secondary" className="w-full mt-4" onClick={() => onExtra("lab")}>
            🧪 {L(lang, "Dkhol l Labo des méthodes", "Open the Methods Lab", "Ouvrir le Labo des méthodes")}
          </Btn>
        )}
      </Panel>

      <PanelTitle className="mt-7 mb-3">📖 {L(lang, "Apprendre à lire", "Learn to read", "Apprendre à lire")}</PanelTitle>
      <Panel>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Card flat>
            <Figure className="justify-center">{Object.values(state.readingUnits ?? {}).filter((u) => u.done).length}/12</Figure>
            <Meta className="truncate justify-center">{L(lang, "unités", "units", "unités")}</Meta>
          </Card>
          <Card flat>
            <Figure className="justify-center">{Object.values(state.readingTexts ?? {}).filter((u) => u.done).length}/12</Figure>
            <Meta className="truncate justify-center">{L(lang, "textes", "texts", "textes")}</Meta>
          </Card>
          <Card flat>
            <Figure className="justify-center">⭐ {(state.favoriteReading ?? []).length}</Figure>
            <Meta className="truncate justify-center">{L(lang, "kalemat s3iba", "tricky words", "mots difficiles")}</Meta>
          </Card>
        </div>
        <div className="mt-4">
          <Progress value={Object.values(state.readingUnits ?? {}).filter((u) => u.done).length / 12} />
        </div>
        {onExtra && (
          <Btn variant="secondary" className="w-full mt-4" onClick={() => onExtra("reading")}>
            📖 {L(lang, "Kammel l9raya", "Continue reading", "Continuer la lecture")}
          </Btn>
        )}
      </Panel>

      <PanelTitle className="mt-7 mb-3">🏅 {t(lang, "achievements")} ({unlocked.size}/{achievements.length})</PanelTitle>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
        {achievements.map((a) => {
          const has = unlocked.has(a.id);
          return (
            <Card key={a.id} className={`text-center ${has ? "" : "opacity-45 grayscale"}`}>
              <div className="text-4xl" aria-hidden>{has ? a.emoji : "🔒"}</div>
              <div className="font-medium text-xs mt-1 leading-tight">{lang === "darija" ? a.darija : a.english}</div>
              {has && <Pill tone="ok" className="mt-2">✓</Pill>}
            </Card>
          );
        })}
      </div>

      <PanelTitle className="mt-7 mb-3">🗂️ {t(lang, "categories")}</PanelTitle>
      <Panel bodyClassName="divide-y divide-line">
        {categories.map((cat) => {
          const seen = categorySeen(state, cat);
          const mastered = categoryMastered(state, cat);
          return (
            <div key={cat.id} className="py-2.5">
              <Row className="py-0"
                leading={<span>{cat.emoji}</span>}
                title={cat.titleFr}
                trailing={(
                  <span className="flex items-center gap-2">
                    <Stars n={state.units[cat.id]?.stars ?? 0} size="text-sm" />
                    <CountPill>{seen}/{cat.words.length} · 🎯{mastered}</CountPill>
                  </span>
                )} />
              <div className="mt-1.5"><Progress value={seen / cat.words.length} /></div>
            </div>
          );
        })}
      </Panel>

      <PanelTitle className="mt-7 mb-3">⭐ {L(lang, "Kalemat favorites", "Favorite words", "Mots préférés")} ({favoriteWords.length})</PanelTitle>
      {favoriteWords.length === 0 ? (
        <Empty icon="⭐" title={L(lang, "9iss ⭐ hda ay kelma bach tkhaliha hna.", "Tap ⭐ next to any word to keep it here.", "Touche ⭐ à côté d'un mot pour le garder ici.")}
          action={onExtra ? <Btn variant="secondary" onClick={() => onExtra("categories")}>🗂️ {t(lang, "categories")}</Btn> : undefined} />
      ) : (
        <Panel bodyClassName="divide-y divide-line">
          {favoriteWords.map((w) => (
            <Row key={w.id} title={w.fr} meta={meaningOf(w, lang)}
              trailing={<Btn variant="icon" aria-label="Remove favorite" onClick={() => onToggleFavorite(w.id)}>⭐</Btn>} />
          ))}
        </Panel>
      )}

      <PanelTitle className="mt-7 mb-3">🩹 {L(lang, "Kalemat s3iba (weak)", "Weak words", "Mots difficiles")} ({weakWords.length})</PanelTitle>
      {weakWords.length === 0 ? (
        <Empty icon="🎉" title={L(lang, "Walo daba — mzyan! 🎉", "None right now — nice! 🎉", "Aucun pour le moment — bravo ! 🎉")} />
      ) : (
        <div className="flex flex-wrap gap-2">
          {weakWords.map((w) => (
            <Pill key={w.id} tone="error">{w.fr} · {meaningOf(w, lang)}</Pill>
          ))}
        </div>
      )}

      <PanelTitle className="mt-7 mb-3">💾 {L(lang, "Backup dyal taqaddom", "Progress backup", "Sauvegarde de tes progrès")}</PanelTitle>
      <Panel>
        <p className="text-ink2 text-sm">
          {L(lang, "Copier had lcode w khallih 3ndek. Ila bdelti telephone, collih hna bach yrje3 taqaddom dyalek.", "Copy this code and keep it safe. On a new phone, paste it here to restore your progress.", "Copie ce code et garde-le. Sur un nouveau téléphone, colle-le ici pour retrouver tes progrès.")}
        </p>
        <div className="flex gap-2 mt-3">
          <Btn variant="secondary" className="flex-1"
            onClick={async () => {
              try { await navigator.clipboard.writeText(exportProgress(state)); setCopied(true); } catch { setImportCode(exportProgress(state)); }
            }}>
            {copied ? "✓ Copié!" : `📋 ${L(lang, "Copier lcode", "Copy my code", "Copier mon code")}`}
          </Btn>
        </div>
        <textarea
          value={importCode}
          onChange={(e) => setImportCode(e.target.value)}
          rows={3}
          placeholder={L(lang, "Colli lcode dyal backup hna…", "Paste a backup code here…", "Colle ton code de sauvegarde ici…")}
          className="mt-3 w-full rounded-[var(--r)] border border-line bg-surface2 px-4 py-3 font-mono text-ink outline-none focus:border-ink" aria-label="Backup code"
        />
        <Btn variant="secondary" className="mt-2 w-full"
          onClick={() => {
            const imported = importProgress(importCode);
            if (imported) { onImport(imported); setImportMsg(L(lang, "✓ Taqaddom rje3!", "✓ Progress restored!", "✓ Progrès retrouvés !")); }
            else setImportMsg(L(lang, "❌ Had lcode machi s7i7.", "❌ That code is not valid.", "❌ Ce code n'est pas bon."));
          }}
        >
          📥 {L(lang, "Importer", "Import", "Importer")}
        </Btn>
        {importMsg && <p className="mt-2" role="status">{importMsg}</p>}
      </Panel>

      <div className="mt-8 text-center">
        {confirmReset ? (
          <div className="flex flex-wrap gap-3 justify-center">
            <Btn variant="outline" onClick={() => setConfirmReset(false)}>{L(lang, "La, khallih", "No, keep it", "Non, garde tout")}</Btn>
            <Btn variant="danger" onClick={onReset}>
              {L(lang, "Iyeh, msa7 kolchi", "Yes, erase everything", "Oui, tout effacer")}
            </Btn>
          </div>
        ) : (
          <Btn variant="link" onClick={() => setConfirmReset(true)}>
            {t(lang, "reset")}
          </Btn>
        )}
      </div>
    </div>
  );
}
