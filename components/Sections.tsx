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
import { grammarLessons } from "../data/grammar";
import { stories } from "../data/stories";
import { meaningOf, normalizeFr } from "../lib/evaluate";
import { pick as L, t } from "../lib/i18n";
import { dialogueIntroFr } from "../data/dialogue-fr";
import { seasons } from "../data/seasons";
import { PATHS } from "../data/seasons-types";
import { nextChapter, seasonProgress } from "../lib/seasons-logic";
import { ChunkyButton, GhostButton, Mascot, ProgressBar, Stars } from "./ui";
import { GuidedProgress } from "./Guided";
import { LevelBadge } from "./LevelPicker";
import { LEVEL_META, currentLevel, sortByLevel, wordLevel, type LearnerLevel } from "../lib/level";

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

function SectionHeading({ emoji, title, caption }: { emoji: string; title: string; caption?: string }) {
  return (
    <div className="mt-7 mb-3 first:mt-5">
      <h2 className="font-black text-xl sm:text-2xl leading-tight">
        {emoji} {title}
      </h2>
      {caption && <p className="font-semibold text-ink/65 text-sm truncate">{caption}</p>}
    </div>
  );
}

/** Big colored quick-start card: one CTA (the whole card), 1-line subtitle. */
function HubCard({
  emoji,
  title,
  subtitle,
  color,
  onClick,
  className = "",
}: {
  emoji: string;
  title: string;
  subtitle: string;
  color: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`btn-chunky rounded-3xl shadow-card p-4 text-left text-white min-w-0 ${className}`}
      style={{ background: color }}
    >
      <span className="block text-3xl leading-none" aria-hidden>{emoji}</span>
      <span className="block font-black text-lg leading-tight mt-2 break-words">{title}</span>
      <span className="block font-bold text-white/90 text-sm truncate">{subtitle}</span>
    </button>
  );
}

/** Paper learn-grid card with a colored emoji chip; 1-line subtitle. */
function LearnCard({
  emoji,
  title,
  subtitle,
  chip,
  onClick,
}: {
  emoji: string;
  title: string;
  subtitle: string;
  chip: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="pressable bg-paper rounded-3xl shadow-card p-3.5 text-left min-w-0 min-h-[104px] flex flex-col"
    >
      <span
        className="inline-flex items-center justify-center w-11 h-11 rounded-2xl text-2xl shrink-0"
        style={{ backgroundColor: chip }}
        aria-hidden
      >
        {emoji}
      </span>
      <span className="block font-black leading-tight mt-2 break-words">{title}</span>
      <span className="block font-semibold text-ink/65 text-[13px] truncate">{subtitle}</span>
    </button>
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

  const rowBtn =
    "btn-chunky shrink-0 rounded-2xl px-3.5 py-2 min-h-[44px] font-extrabold text-white text-sm";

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
      <section
        aria-label={L(lang, "Lyoum", "Today", "Aujourd'hui")}
        className="bg-paper rounded-3xl shadow-card p-4"
      >
        <div className="divide-y divide-ink/5">
          {/* daily goal / onboarding goal picker */}
          {!state.onboarded ? (
            <div className="pb-3">
              <h3 className="font-black text-lg leading-tight">
                🎯 {L(lang, "Chhal bghiti tt3allem koul nhar?", "How much do you want to learn each day?", "Tu veux apprendre combien chaque jour ?")}
              </h3>
              <div className="grid grid-cols-3 gap-2 mt-3">
                {([[5, 30], [10, 60], [20, 120]] as const).map(([min, xp]) => (
                  <button key={min} type="button" onClick={() => onGoal(xp)} className="btn-chunky rounded-2xl bg-leaf text-white font-black py-2.5 min-h-[52px]">
                    {min} min<br /><span className="text-sm text-white/85">{xp} XP</span>
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => onGoal(null)} className="mt-2 font-bold text-ink/70 underline min-h-[44px]">
                {L(lang, "Tkhata daba", "Skip for now", "Plus tard")}
              </button>
            </div>
          ) : state.dailyGoalXp ? (
            <div className="flex items-center gap-3 pb-3">
              <div className="relative w-14 h-14 shrink-0" aria-hidden>
                <svg viewBox="0 0 100 100" className="w-14 h-14 -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="rgb(var(--ink) / 0.1)" strokeWidth="12" />
                  <circle
                    cx="50" cy="50" r="42" fill="none" stroke="#9A7200" strokeWidth="12" strokeLinecap="round"
                    strokeDasharray={`${goalPct * 264} 264`}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xl">
                  {xpToday >= state.dailyGoalXp ? "🏆" : "🎯"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-black truncate">
                  {L(lang, "Hadaf lyoum", "Today's goal", "Objectif du jour")} : {xpToday}/{state.dailyGoalXp} XP
                </div>
                <div className="mt-1.5">
                  <ProgressBar value={goalPct} color="#9A7200" height={10} />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 pb-3 flex-wrap">
              <span className="font-black flex-1 min-w-[140px]">
                🎯 {L(lang, "Hadaf lyoum?", "Today's goal?", "Objectif du jour ?")}
              </span>
              {[30, 60, 120].map((xp) => (
                <button
                  key={xp}
                  type="button"
                  onClick={() => onGoal(xp)}
                  className="btn-chunky rounded-full bg-leaf text-white font-black px-3 py-1.5 min-h-[40px] text-sm"
                >
                  {xp} XP
                </button>
              ))}
            </div>
          )}

          {/* review due */}
          <div className="flex items-center gap-3 py-3">
            <span className="text-2xl shrink-0" aria-hidden>↺</span>
            <div className="flex-1 min-w-0">
              <div className="font-black truncate">{t(lang, "review")}</div>
              <div className="font-semibold text-ink/65 text-sm truncate">
                {due > 0
                  ? `⏰ ${due} ${L(lang, "kalemat due daba (SRS)", "words due now (SRS)", "mots à réviser maintenant")}`
                  : reviewCount > 0
                    ? `${reviewCount} ${L(lang, "kalemat s3iba", "weak words", "mots difficiles")}`
                    : L(lang, "Walo due daba — mzyan!", "Nothing due now — nice!", "Rien à réviser — bravo !")}
              </div>
            </div>
            <button type="button" onClick={onReview} className={`${rowBtn} bg-grape`}>
              {due > 0 || reviewCount > 0 ? `${Math.max(due, reviewCount)} ↺` : "✓"}
            </button>
          </div>

          {/* Top 30 day verbs */}
          <button
            type="button"
            onClick={() => onExtra("verbs")}
            className="pressable w-full flex items-center gap-3 py-3 text-left min-w-0"
          >
            <span className="text-2xl shrink-0" aria-hidden>⭐</span>
            <span className="flex-1 min-w-0">
              <span className="block font-black truncate">
                Top 30 verbes · {planDay > 6
                  ? L(lang, "moraja3a", "review time", "révision")
                  : `${L(lang, "Nhar", "Day", "Jour")} ${Math.max(planDay, 1)}/6`}
                {state.top30DaysDone?.[String(planDay)] ? " ✅" : ""}
              </span>
              <span className="block font-semibold text-ink/65 text-sm truncate">
                {todayVerbs.map((v) => v.infinitive).join(" · ")} — {top30Mastered}/30 {L(lang, "t7afdou", "mastered", "appris")}
              </span>
            </span>
            <span className="text-xl shrink-0" aria-hidden>▶️</span>
          </button>

          {/* daily mission */}
          {mission && (
            <div className="flex items-center gap-3 py-3">
              <span className="text-2xl shrink-0" aria-hidden>{mission.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="font-black truncate">
                  🎯 {L(lang, "Mission dyal lyoum", "Today's mission", "Mission du jour")} : {L(lang, mission.titleDarija, mission.titleEn, mission.titleEn)}
                </div>
                <div className="font-semibold text-ink/65 text-sm truncate">
                  {L(lang, mission.detailDarija, mission.detailEn, mission.detailEn)}
                </div>
              </div>
              <button
                type="button"
                disabled={missionDone}
                onClick={() => onMission(mission.id, mission.xp)}
                className={`${rowBtn} bg-leaf disabled:opacity-60`}
              >
                {missionDone ? "✓" : `+${mission.xp} XP`}
              </button>
            </div>
          )}

          {/* daily challenge */}
          <div className="flex items-center gap-3 py-3">
            <span className="text-2xl shrink-0" aria-hidden>🎯</span>
            <div className="flex-1 min-w-0">
              <div className="font-black truncate">{t(lang, "daily")}</div>
              <div className="font-semibold text-ink/65 text-sm truncate">
                {dailyDone
                  ? t(lang, "dailyDone")
                  : L(lang, "10 as2ila · +50 XP bonus", "10 questions · +50 XP bonus", "10 questions · +50 XP")}
              </div>
            </div>
            <button
              type="button"
              disabled={dailyDone}
              onClick={onDaily}
              className={`${rowBtn} disabled:opacity-60`}
              style={{ backgroundColor: "#C75B12" }}
            >
              {dailyDone ? "✓" : L(lang, "Bda!", "Start!", "Go !")}
            </button>
          </div>

          {/* conversation of the day */}
          {nextDialogue && (
            <button
              type="button"
              onClick={() => onDialogue(nextDialogue)}
              className="pressable w-full flex items-center gap-3 py-3 text-left min-w-0"
            >
              <span className="text-2xl shrink-0" aria-hidden>{nextDialogue.emoji}</span>
              <span className="flex-1 min-w-0">
                <span className="block font-black truncate">
                  💬 {L(lang, "Mohadata dyal lyoum", "Conversation of the day", "Conversation du jour")} : {nextDialogue.titleFr}
                </span>
                <span className="block font-semibold text-ink/65 text-sm truncate">
                  {L(lang, nextDialogue.introDarija, nextDialogue.introEn, dialogueIntroFr[nextDialogue.id] ?? nextDialogue.introEn)}
                </span>
              </span>
              <span className="text-xl shrink-0" aria-hidden>▶️</span>
            </button>
          )}

          {/* next story chapter for the chosen path */}
          {(() => {
            const next = nextChapter(seasons, state);
            if (!next) return null;
            const path = PATHS.find((pp) => pp.id === next.season.path);
            return (
              <button
                type="button"
                onClick={() => onExtra("stories")}
                className="pressable w-full flex items-center gap-3 py-3 text-left min-h-[56px]"
              >
                <span className="text-2xl shrink-0" aria-hidden>{next.season.emoji}</span>
                <span className="flex-1 min-w-0">
                  <span className="block font-black truncate">
                    {L(lang, "Chapitre jay", "Next chapter", "Prochain chapitre")} : {next.chapter.titleFr}
                  </span>
                  <span className="block font-semibold text-ink/65 text-sm truncate">
                    {path ? L(lang, path.darija, path.english, path.fr) : ""} · {next.season.titleFr} · {L(lang, "tap bach tkammel", "tap to continue", "touche pour continuer")}
                  </span>
                </span>
                <span className="text-xl shrink-0" aria-hidden>▶️</span>
              </button>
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
                  <div className="bg-bubble rounded-2xl px-3.5 py-3">
                    <div className="font-black text-sm text-ink/70">🇫🇷 Français facile · ⭐ Le mot du jour</div>
                    <div className="font-black text-xl break-words">{mot.fr}</div>
                    <div className="font-semibold text-ink/75 text-sm">{mot.definitionFr}</div>
                    <div className="font-semibold text-ink/70 text-sm italic truncate">« {mot.exampleFr} »</div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* install hint */}
          {!state.installDismissed && (
            <div className="flex items-start gap-3 pt-3">
              <span className="text-2xl shrink-0" aria-hidden>📱</span>
              <div className="flex-1 min-w-0 font-semibold text-sm">
                <span className="font-black block truncate">
                  {L(lang, "Installi Frenchy f telephonek", "Install Frenchy on your phone", "Installe Frenchy sur ton téléphone")}
                </span>
                <span className="block text-ink/65">
                  {L(
                    lang,
                    "Menu dyal navigateur → Ajouter à l'écran d'accueil. Ghadi tkhdem hta bla internet!",
                    "Browser menu → Add to Home Screen. It even works offline!",
                    "Menu du navigateur → Ajouter à l'écran d'accueil. Ça marche même sans internet !",
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={onDismissInstall}
                aria-label={L(lang, "Sedd", "Dismiss", "Fermer")}
                className="pressable font-black text-ink/70 w-11 h-11 shrink-0 rounded-full"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </section>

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
          subtitle={`${L(lang, "T3allem w nta kat scrolli", "Learn while you scroll", "Apprends en scrollant")}${(state.scrollTotal ?? 0) > 0 ? ` · ${state.scrollTotal}` : ""}`}
          color="linear-gradient(135deg, #8338EC, #C62F3B)"
          onClick={() => onExtra("scroll")}
          className="col-span-2 sm:col-span-1"
        />
        <HubCard
          emoji="🇲🇦"
          title={L(lang, "Nta deja kat3raf français!", "You already speak French!", "Tu parles déjà français !")}
          subtitle={L(lang, "Tomobil, biro, lconji… 300+ kalemat f Darija dyalek", "Tomobil, biro, lconji… 300+ French words in your Darija", "Tomobil, biro, lconji… 300+ mots dans ta darija")}
          color="linear-gradient(135deg, #9A3412, #C1272D)"
          onClick={() => onExtra("darija")}
          className="col-span-2 sm:col-span-1"
        />
        <HubCard
          emoji="🔍"
          title={L(lang, "Décodeur", "Decoder", "Décodeur")}
          subtitle={L(lang, "Ay kelma jdida → n9raha lik", "Any new word → read it", "Un mot nouveau → lis-le")}
          color="#118AB2"
          onClick={() => onExtra("decoder")}
        />
        <HubCard
          emoji="⭐"
          title="Top 30 verbes"
          subtitle={`Hier · Aujourd'hui · Demain · ${top30Mastered}/30`}
          color="#C62F3B"
          onClick={() => onExtra("verbs")}
        />
      </div>

      {/* ---------- 📚 Learn grid ---------- */}
      <SectionHeading
        emoji="📚"
        title={L(lang, "T3allem", "Learn", "Apprendre")}
        caption={L(lang, "Kolchi m9ad b categories", "Everything, organized by category", "Tout, organisé par catégories")}
      />
      <button type="button" onClick={() => onExtra("curriculum")}
        className="pressable w-full text-left rounded-3xl shadow-card p-4 mb-3 bg-paper flex items-center gap-3 min-h-[72px]">
        <span className="text-4xl shrink-0" aria-hidden>🗺️</span>
        <span className="flex-1 min-w-0">
          <span className="block font-black text-lg break-words">{L(lang, "Parcours par niveau A1 → B2", "Level curriculum A1 → B2", "Parcours par niveau A1 → B2")}</span>
          <span className="block font-semibold text-ink/70 text-sm break-words">{L(lang, "32 unités: chnou t9ra, b ay tartib, w exit check", "32 units: what to study, in what order, exit checks", "32 unités : quoi étudier, dans quel ordre, tests de fin")}</span>
        </span>
        <span aria-hidden>→</span>
      </button>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <LearnCard
          emoji="🗂️"
          title={t(lang, "categories")}
          subtitle={`${categories.length} · ${totalCategoryWords} ${t(lang, "words")}`}
          chip="#FFE3B3"
          onClick={() => onExtra("categories")}
        />
        <LearnCard
          emoji="📐"
          title={t(lang, "grammar")}
          subtitle={`${grammarLessons.length} ${L(lang, "leçons · passé composé…", "lessons · passé composé…", "leçons · passé composé…")}`}
          chip="#D9F7E3"
          onClick={() => onExtra("grammar")}
        />
        <LearnCard
          emoji="🗣️"
          title={L(lang, "Français oral", "Spoken French", "Français oral")}
          subtitle={L(lang, "Chuis, chais pas, argot…", "Chuis, chais pas, slang…", "Chuis, chais pas, argot…")}
          chip="#FFE0E0"
          onClick={() => onExtra("oral")}
        />
        <LearnCard
          emoji="📖"
          title={L(lang, "Lecture · 9raya", "Reading", "Lecture")}
          subtitle={`${L(lang, "Carte des sons · mots pièges", "Sound map · tricky words", "Carte des sons · mots pièges")} · ${readingUnitsDone}/12`}
          chip="#D6F0F7"
          onClick={() => onExtra("reading")}
        />
        <LearnCard
          emoji="📚"
          title={L(lang, "Histoires", "Stories", "Histoires")}
          subtitle={`36 ${L(lang, "chapitres · 6 saisons + Saison 1", "chapters · 6 seasons + Season 1", "chapitres · 6 saisons + Saison 1")} (${stories.length})`}
          chip="#EFE6FF"
          onClick={() => onExtra("stories")}
        />
        <LearnCard
          emoji="🧪"
          title={L(lang, "Labo des méthodes", "Methods Lab", "Labo des méthodes")}
          subtitle={`16 ${L(lang, "théories wllaw jeux", "theories turned into games", "idées en jeux")}${due > 0 ? ` · ⏰ ${due}` : ""}${state.mistakes.length > 0 ? ` · 📓 ${state.mistakes.length}` : ""}`}
          chip="#D6F0F7"
          onClick={() => onExtra("lab")}
        />
        <LearnCard
          emoji="💬"
          title="Phrasebook"
          subtitle={L(lang, "Phrases l lhayat lyoumiya", "Phrases for daily life", "Phrases pour la vie de tous les jours")}
          chip="#FFE3F1"
          onClick={() => onExtra("phrasebook")}
        />
        <LearnCard
          emoji="🎙️"
          title={L(lang, "Prononciation", "Pronunciation", "Prononciation")}
          subtitle={L(lang, "Sons: ou · u · eu · nasales", "Sounds: ou · u · eu · nasals", "Sons : ou · u · eu · nasales")}
          chip="#FFF3C4"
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
          <button
            key={name}
            type="button"
            onClick={() => onExtra(name)}
            className="pressable bg-paper rounded-3xl shadow-card py-3 px-1 flex flex-col items-center gap-1 font-extrabold text-[11px] sm:text-xs min-h-[72px] min-w-0"
          >
            <span className="text-2xl" aria-hidden>{emoji}</span>
            <span className="max-w-full truncate">{label}</span>
          </button>
        ))}
      </div>

      {/* ---------- 🏆 Masters row ---------- */}
      <SectionHeading
        emoji="🏆"
        title="Masters"
        caption={L(lang, "7fed b l3ab w tamrin", "Memorize by playing and practicing", "Mémorise en jouant et en t'entraînant")}
      />
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => onExtra("verbs")}
          className="btn-chunky rounded-3xl shadow-card p-3.5 text-left text-white min-w-0"
          style={{ backgroundColor: "#C62F3B" }}
        >
          <span className="block text-3xl leading-none" aria-hidden>🔤</span>
          <span className="block font-black leading-tight mt-2 truncate">{L(lang, "Verbes", "Verbs", "Verbes")}</span>
          <span className="block font-bold text-white/90 text-[13px] truncate">{masterVerbs.length} · 3 temps</span>
        </button>
        <button
          type="button"
          onClick={() => onExtra("adjectives")}
          className="btn-chunky rounded-3xl shadow-card p-3.5 text-left text-white min-w-0"
          style={{ backgroundColor: "#7C5CBF" }}
        >
          <span className="block text-3xl leading-none" aria-hidden>🎨</span>
          <span className="block font-black leading-tight mt-2 truncate">{L(lang, "Adjectifs", "Adjectives", "Adjectifs")}</span>
          <span className="block font-bold text-white/90 text-[13px] truncate">
            {L(lang, "Accord · place", "Agreement · place", "Accord · place")}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onExtra("games")}
          className="btn-chunky rounded-3xl shadow-card p-3.5 text-left text-white min-w-0"
          style={{ background: "linear-gradient(135deg, #C2187A, #8338EC)" }}
        >
          <span className="block text-3xl leading-none" aria-hidden>🎮</span>
          <span className="block font-black leading-tight mt-2 truncate">{L(lang, "Jeux", "Games", "Jeux")}</span>
          <span className="block font-bold text-white/90 text-[13px] truncate">
            {L(lang, "L3ab w t3allem", "Play and learn", "Joue et apprends")}
          </span>
        </button>
      </div>

      {/* ---------- 🗺️ Parcours (existing path logic / locks / stars) ---------- */}
      <SectionHeading
        emoji="🗺️"
        title={L(lang, "Parcours · Tri9 dyal ta3allom", "Parcours · Learning path", "Parcours")}
        caption={t(lang, "freeBrowse")}
      />

      <div className="relative py-2">
        {categories.map((cat, i) => {
          const unlocked = isUnlocked(i);
          const stars = state.units[cat.id]?.stars ?? 0;
          const seen = categorySeen(state, cat);
          const offset = [0, 34, 52, 34, 0, -34, -52, -34][i % 8];
          return (
            <div key={cat.id} className="flex justify-center my-3">
              <div style={{ transform: `translateX(${offset}px)` }} className="flex flex-col items-center w-36 sm:w-44 max-w-full">
                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onCategory(cat)}
                  className="btn-chunky relative w-24 h-24 rounded-full text-5xl flex items-center justify-center border-b-8 disabled:grayscale disabled:opacity-50"
                  style={{ backgroundColor: unlocked ? cat.color : "#94A3B8", borderBottomColor: cat.dark }}
                  aria-label={cat.titleFr}
                >
                  {unlocked ? cat.emoji : "🔒"}
                  {stars > 0 && (
                    <span className="absolute -bottom-2 bg-paper rounded-full px-1.5 shadow-card">
                      <Stars n={stars} size="text-xs" />
                    </span>
                  )}
                </button>
                <div className="font-black text-center leading-tight mt-2">{cat.titleFr}</div>
                <div className="text-sm font-bold text-ink/70 text-center">
                  {catTitle(cat, lang)} · {seen}/{cat.words.length} {t(lang, "seen")}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="text-center text-6xl py-4 anim-float">🏆</div>
      <p className="text-center font-black text-ink/70 pb-4">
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
      <h2 className="text-3xl font-black">🗂️ {t(lang, "learn")}</h2>
      <p className="font-semibold text-ink/65 text-sm mt-1 truncate">
        {categories.length} {t(lang, "categories").toLowerCase()} · {L(lang, "wla bda b ay section", "or jump into any section", "ou commence par une section")}
      </p>
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <span className="rounded-full text-white font-black px-3 py-1.5" style={{ backgroundColor: LEVEL_META[level].color }}>{level}</span>
        <span className="font-bold text-ink/70 flex-1 text-sm">{visibleCategories.length}/{categories.length} {t(lang, "categories").toLowerCase()} · {categories.flatMap((c) => c.words).filter((w) => wordLevel(w) === level).length} {t(lang, "words")}</span>
        <button type="button" aria-pressed={showAllLevels} onClick={() => setShowAllLevels(!showAllLevels)}
          className={`pressable rounded-full px-4 py-2 min-h-[44px] font-extrabold text-sm ${showAllLevels ? "bg-ink text-cream" : "bg-paper shadow-card"}`}>
          {showAllLevels ? L(lang, `Ghir ${level}`, `Only ${level}`, `Seulement ${level}`) : L(lang, "Chouf kolchi", "Show all levels", "Tous les niveaux")}
        </button>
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
            <button
              key={name}
              type="button"
              onClick={() => onExtra(name)}
              className="pressable shrink-0 bg-paper rounded-full shadow-card px-4 py-2.5 min-h-[44px] font-extrabold text-sm"
            >
              {emoji} {label}
            </button>
          ))}
        </div>
      )}
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`🔎 ${t(lang, "searchWords")}`}
        className="mt-4 w-full rounded-2xl border-[3px] border-ink/15 bg-paper px-5 py-3.5 text-lg font-bold outline-none focus:border-sky2"
      />

      {q.length >= 2 ? (
        <div className="grid gap-2 mt-4 pb-4">
          {results.length === 0 && (
            <div className="text-center py-6">
              <p className="font-bold text-ink/70">
                {L(lang, "Ma l9ina walo 🦊 Jarreb kelma okhra.", "Nothing found 🦊 Try another word.", "Rien trouvé 🦊 Essaie un autre mot.")}
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="btn-chunky mt-4 rounded-2xl px-5 py-3 min-h-[48px] font-extrabold text-white bg-leaf"
              >
                🗂️ {t(lang, "categories")}
              </button>
            </div>
          )}
          {sortedResults.map((w) => {
            const cat = categories.find((c) => c.id === w.categoryId)!;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => onCategory(cat)}
                className="pressable text-left bg-paper rounded-2xl shadow-card px-4 py-3 flex items-center gap-3"
              >
                <span className="text-2xl">{cat.emoji}</span>
                <span className="flex-1 min-w-0">
                  <span className="block font-black">{w.fr} <span className="text-xs rounded-full text-white px-2 py-0.5 align-middle" style={{ backgroundColor: LEVEL_META[wordLevel(w)].color }}>{wordLevel(w)}</span></span>
                  <span className="block font-semibold text-ink/70 truncate">
                    {meaningOf(w, lang)} · {w.exampleFr}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5 pb-4">
          {visibleCategories.map((cat) => {
            const seen = categorySeen(state, cat);
            const bandCount = cat.words.filter((w) => wordLevel(w) === level).length;
            const stars = state.units[cat.id]?.stars ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategory(cat)}
                className="btn-chunky rounded-3xl p-3 sm:p-4 text-left text-white min-h-[148px] flex flex-col min-w-0"
                style={{ backgroundColor: cat.color }}
              >
                <div className="flex items-start justify-between">
                  <span className="text-4xl">{cat.emoji}</span>
                  {stars > 0 && <Stars n={stars} size="text-sm" />}
                </div>
                <div className="font-black leading-tight mt-2 break-words">{cat.titleFr}</div>
                <div className="font-bold text-white/90 text-sm break-words">{catTitle(cat, lang)}</div>
                <div className="mt-auto pt-2">
                  <div className="h-2.5 rounded-full bg-black/20 overflow-hidden">
                    <div className="h-full bg-white rounded-full" style={{ width: `${(seen / cat.words.length) * 100}%` }} />
                  </div>
                  <div className="text-xs font-extrabold mt-1">
                    {seen}/{cat.words.length} {t(lang, "words")} · {level}: {bandCount}
                  </div>
                </div>
              </button>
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
      <button onClick={onBack} className="font-black text-ink/70 text-lg">← {t(lang, "categories")}</button>
      <div className="rounded-4xl p-5 mt-3 text-white shadow-card" style={{ backgroundColor: category.color }}>
        <div className="flex items-center gap-4">
          <span className="text-5xl sm:text-6xl anim-wiggle shrink-0">{category.emoji}</span>
          <div className="flex-1 min-w-0">
            <h2 className="font-black text-xl sm:text-2xl leading-tight break-words">{category.titleFr}</h2>
            <div className="font-bold text-white/85">{catTitle(category, lang)}</div>
            <Stars n={stars} />
          </div>
        </div>
        <div className="mt-4">
          <div className="h-3.5 rounded-full bg-black/20 overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all" style={{ width: `${(seen / category.words.length) * 100}%` }} />
          </div>
          <div className="font-extrabold text-sm mt-1.5">
            {seen}/{category.words.length} {t(lang, "seen")} · {mastered} {t(lang, "mastered")} 🎯
            {best !== undefined && <> · ⚡ {t(lang, "bestTime")} {best}s</>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5 mt-4">
        <ChunkyButton color={category.color} onClick={onLearn} className="px-2 py-4">
          🃏<br />{t(lang, "learn")}
        </ChunkyButton>
        <ChunkyButton color="#C75B12" onClick={onQuiz} className="px-2 py-4">
          ❓<br />{t(lang, "quiz")}
        </ChunkyButton>
        <ChunkyButton color="#C2187A" onClick={onMatch} className="px-2 py-4">
          ⚡<br />{t(lang, "match")}
        </ChunkyButton>
      </div>

      {dialogue && (
        <button
          type="button"
          onClick={() => onDialogue(dialogue)}
          className="btn-chunky w-full mt-3 rounded-3xl p-4 text-left bg-paper shadow-card flex items-center gap-4"
        >
          <span className="text-5xl">{dialogue.emoji}</span>
          <span className="flex-1">
            <span className="block font-black text-lg">💬 {dialogue.titleFr}</span>
            <span className="block font-semibold text-ink/70">
              {L(lang, dialogue.introDarija, dialogue.introEn, dialogueIntroFr[dialogue.id] ?? dialogue.introEn)}
            </span>
          </span>
          <span className="text-2xl">▶️</span>
        </button>
      )}

      <div className="flex items-center gap-2 mt-6 mb-3 flex-wrap">
        <h3 className="font-black text-xl flex-1">
          📖 {visibleWords.length}/{category.words.length} {t(lang, "words")} · {level}
        </h3>
        <button type="button" aria-pressed={showAll} onClick={() => setShowAll(!showAll)}
          className={`pressable rounded-full px-4 py-2 min-h-[44px] font-extrabold text-sm ${showAll ? "bg-ink text-cream" : "bg-paper shadow-card"}`}>
          {showAll ? L(lang, `Ghir ${level}`, `Only ${level}`, `Seulement ${level}`) : L(lang, "Chouf kolchi", "Show all levels", "Tous les niveaux")}
        </button>
      </div>
      {visibleWords.length === 0 && <p className="font-bold text-ink/70 text-center py-8">🦊 {L(lang, `Walo kalemat ${level} f had catégorie — chouf kolchi.`, `No ${level} words in this category — show all levels.`, `Pas de mots ${level} ici — tous les niveaux.`)}</p>}
      <div className="grid gap-2">
        {visibleWords.map((w) => {
          const wp = state.words[w.id];
          const open = openWord === w.id;
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => setOpenWord(open ? null : w.id)}
              className="pressable text-left bg-paper rounded-2xl shadow-card px-4 py-3"
            >
              <span className="flex items-center gap-3">
                <span className="flex-1 min-w-0">
                  <span className="font-black text-lg break-words">{w.fr}{" "}
                    <span className="text-[11px] rounded-full text-white px-2 py-0.5 align-middle" style={{ backgroundColor: LEVEL_META[wordLevel(w)].color }}>{wordLevel(w)}</span>
                  </span>
                  <span className="font-semibold text-ink/65 break-words"> — {meaningOf(w, lang)}</span>
                </span>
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
                  <span className="text-sm font-black text-ink/70">{"●".repeat(wp.box)}{"○".repeat(5 - wp.box)}</span>
                ) : null}
              </span>
              {open && (
                <span className="block mt-2 bg-bubble rounded-xl px-3 py-2 anim-slide-up">
                  <span className="block font-extrabold">🇫🇷 {w.exampleFr}</span>
                  <span className="block font-semibold text-ink/70">{w.exampleEn}</span>
                  <span className="block font-semibold text-ink/70 text-sm mt-1">
                    {lang === "francais" ? `🇫🇷 ${w.definitionFr}` : lang === "darija" ? w.english : w.darija}
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>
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
        <h2 className="text-3xl font-black flex-1">📊 {t(lang, "progress")}</h2>
        {onPickLevel && <LevelBadge lang={lang} state={state} onPick={onPickLevel} big onOpenCurriculum={onExtra ? () => onExtra("curriculum") : undefined} />}
      </div>

      <div className="bg-paper rounded-4xl shadow-card p-4 sm:p-5 mt-4 flex items-center gap-3 sm:gap-5">
        <div className="relative w-24 h-24 shrink-0">
          <svg viewBox="0 0 100 100" className="w-24 h-24 -rotate-90">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#F1E4C8" strokeWidth="11" />
            <circle
              cx="50" cy="50" r="42" fill="none" stroke="#9A7200" strokeWidth="11" strokeLinecap="round"
              strokeDasharray={`${levelProgress(state.xp) * 264} 264`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-black">{level}</span>
            <span className="text-xs font-extrabold text-ink/70">{t(lang, "level")}</span>
          </div>
        </div>
        <div className="flex-1">
          <div className="font-black text-2xl">⭐ {state.xp} XP</div>
          <div className="font-semibold text-ink/70">
            {L(lang, "Ba9i", "", "Encore")} {xpForLevel(level + 1) - state.xp} XP {L(lang, `l niveau ${level + 1}`, `to level ${level + 1}`, `pour le niveau ${level + 1}`)}
          </div>
          <div className="font-black text-lg mt-2">🔥 {currentStreak(state, today)} {t(lang, "streak")}</div>
        </div>
        <div className="text-6xl anim-float hidden sm:block">🦊</div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-3">
        <div className="bg-paper rounded-3xl shadow-card p-4 text-center">
          <div className="text-3xl font-black">{wordsSeenCount(state)}<span className="text-ink/70 text-lg">/{totalWords}</span></div>
          <div className="font-bold text-ink/70 text-sm">👀 {t(lang, "seen")}</div>
        </div>
        <div className="bg-paper rounded-3xl shadow-card p-4 text-center">
          <div className="text-3xl font-black">{wordsMasteredCount(state)}</div>
          <div className="font-bold text-ink/70 text-sm">🎯 {t(lang, "mastered")}</div>
        </div>
        <div className="bg-paper rounded-3xl shadow-card p-4 text-center">
          <div className="text-3xl font-black">{accuracy(state)}%</div>
          <div className="font-bold text-ink/70 text-sm">🎯 {t(lang, "accuracy")}</div>
        </div>
      </div>

      <GuidedProgress lang={lang} state={state} today={dayKey(new Date())} />
      {onExtra && (
        <button type="button" onClick={() => onExtra("curriculum")}
          className="pressable w-full text-left rounded-3xl shadow-card p-4 mt-4 bg-paper flex items-center gap-3 min-h-[72px]">
          <span className="text-4xl shrink-0" aria-hidden>🗺️</span>
          <span className="flex-1 min-w-0">
            <span className="block font-black text-lg break-words">{L(lang, "Parcours par niveau", "Level curriculum", "Parcours par niveau")}</span>
            <span className="block font-semibold text-ink/70 text-sm break-words">A1 → A2 → B1 → B2 · 32 {L(lang, "unités", "units", "unités")}</span>
          </span>
          <span aria-hidden>→</span>
        </button>
      )}

      {profileCard && (
        <>
          <h3 className="font-black text-xl mt-6 mb-3">🧭 {L(lang, "Tri9i · profil", "My path · profile", "Mon parcours · profil")}</h3>
          {profileCard}
          <div className="bg-paper rounded-4xl shadow-card p-4 mt-3 grid gap-2.5">
            {seasons.map((season) => {
              const pr = seasonProgress(season, state);
              const path = PATHS.find((pp) => pp.id === season.path);
              return (
                <div key={season.id} className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xl shrink-0" aria-hidden>{season.emoji}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-black text-sm truncate">
                      {path ? L(lang, path.darija, path.english, path.fr) : season.titleFr}
                      {state.profile?.path === season.path ? " ⭐" : ""}
                    </span>
                    <ProgressBar value={pr.total ? pr.done / pr.total : 0} color={season.color} height={8} />
                  </span>
                  <span className="font-black text-sm shrink-0">{pr.done}/{pr.total} · ⭐{pr.stars}</span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {notificationsCard && (
        <>
          <h3 className="font-black text-xl mt-6 mb-3">🔔 {L(lang, "Notifications", "Notifications", "Notifications")}</h3>
          {notificationsCard}
        </>
      )}

      <h3 className="font-black text-xl mt-6 mb-3">🧪 {L(lang, "Labo des méthodes · analytics", "Methods Lab · analytics", "Labo des méthodes · tes résultats")}</h3>
      <div className="bg-paper rounded-4xl shadow-card p-5">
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
                <div className="flex items-center font-extrabold">
                  <span className="flex-1">{label}</span>
                  <span className="text-ink/70 text-sm mr-2">{answered} {L(lang, "jawb", "answers", "réponses")}</span>
                  <span>{acc === null ? "—" : `${acc}%`}</span>
                </div>
                <div className="mt-1">
                  <ProgressBar value={(acc ?? 0) / 100} color={acc === null ? "#94A3B8" : acc >= 70 ? "#178A4C" : acc >= 45 ? "#9A7200" : "#D63A3A"} height={10} />
                </div>
              </div>
            );
          })}
        </div>
        <p className="font-black mt-5 mb-2">⭐ XP {L(lang, "akhir 7 iyam", "last 7 days", "les 7 derniers jours")}</p>
        <div className="flex items-end gap-2 h-24">
          {(() => {
            const days = xpLastDays(state, today, 7);
            const max = Math.max(10, ...days.map((d) => d.xp));
            return days.map((d) => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                <span className="font-black text-xs">{d.xp}</span>
                <div
                  className="w-full rounded-t-xl bg-leaf"
                  style={{ height: `${Math.max(4, (d.xp / max) * 64)}px` }}
                  title={`${d.day}: ${d.xp} XP`}
                />
                <span className="font-bold text-ink/70 text-[10px]">{d.day.slice(5)}</span>
              </div>
            ));
          })()}
        </div>
        <div className="grid grid-cols-3 gap-2 mt-4 text-center">
          <div className="bg-cream/70 rounded-2xl py-3">
            <div className="font-black text-xl">⏰ {dueCount(state)}</div>
            <div className="font-bold text-ink/70 text-xs">{L(lang, "kalemat due", "words due", "mots à réviser")}</div>
          </div>
          <div className="bg-cream/70 rounded-2xl py-3">
            <div className="font-black text-xl">📓 {state.mistakes.length}</div>
            <div className="font-bold text-ink/70 text-xs">{L(lang, "aghlat msajla", "mistakes logged", "erreurs notées")}</div>
          </div>
          <div className="bg-cream/70 rounded-2xl py-3">
            <div className="font-black text-xl">
              🪞 {state.calibration ? `${state.calibration.sureRight + state.calibration.unsureRight}/${state.calibration.sureRight + state.calibration.sureWrong + state.calibration.unsureRight + state.calibration.unsureWrong}` : "—"}
            </div>
            <div className="font-bold text-ink/70 text-xs">
              {lang === "darija" ? "calibration" : "calibration"}
              {state.calibration && state.calibration.sureWrong > 0 ? ` · 🚨 ${state.calibration.sureWrong}` : ""}
            </div>
          </div>
        </div>
        {onExtra && (
          <button
            type="button"
            onClick={() => onExtra("lab")}
            className="btn-chunky w-full mt-4 rounded-2xl py-3.5 font-black text-white"
            style={{ backgroundColor: "#118AB2" }}
          >
            🧪 {L(lang, "Dkhol l Labo des méthodes", "Open the Methods Lab", "Ouvrir le Labo des méthodes")}
          </button>
        )}
      </div>

      <h3 className="font-black text-xl mt-6 mb-3">📖 {L(lang, "Apprendre à lire", "Learn to read", "Apprendre à lire")}</h3>
      <div className="bg-paper rounded-4xl shadow-card p-5">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-cream/70 rounded-2xl py-3">
            <div className="font-black text-xl">{Object.values(state.readingUnits ?? {}).filter((u) => u.done).length}/12</div>
            <div className="font-bold text-ink/70 text-xs">{L(lang, "unités", "units", "unités")}</div>
          </div>
          <div className="bg-cream/70 rounded-2xl py-3">
            <div className="font-black text-xl">{Object.values(state.readingTexts ?? {}).filter((u) => u.done).length}/12</div>
            <div className="font-bold text-ink/70 text-xs">{L(lang, "textes", "texts", "textes")}</div>
          </div>
          <div className="bg-cream/70 rounded-2xl py-3">
            <div className="font-black text-xl">⭐ {(state.favoriteReading ?? []).length}</div>
            <div className="font-bold text-ink/70 text-xs">{L(lang, "kalemat s3iba", "tricky words", "mots difficiles")}</div>
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar value={Object.values(state.readingUnits ?? {}).filter((u) => u.done).length / 12} color="#118AB2" height={12} />
        </div>
        {onExtra && (
          <button
            type="button"
            onClick={() => onExtra("reading")}
            className="btn-chunky w-full mt-4 rounded-2xl py-3.5 font-black text-white"
            style={{ backgroundColor: "#118AB2" }}
          >
            📖 {L(lang, "Kammel l9raya", "Continue reading", "Continuer la lecture")}
          </button>
        )}
      </div>

      <h3 className="font-black text-xl mt-6 mb-3">🏅 {t(lang, "achievements")} ({unlocked.size}/{achievements.length})</h3>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
        {achievements.map((a) => {
          const has = unlocked.has(a.id);
          return (
            <div
              key={a.id}
              className={`rounded-3xl p-3 text-center shadow-card ${has ? "bg-sun/25 border-2 border-sun" : "bg-paper opacity-45 grayscale"}`}
            >
              <div className="text-4xl">{has ? a.emoji : "🔒"}</div>
              <div className="font-extrabold text-xs mt-1 leading-tight">{lang === "darija" ? a.darija : a.english}</div>
            </div>
          );
        })}
      </div>

      <h3 className="font-black text-xl mt-6 mb-3">🗂️ {t(lang, "categories")}</h3>
      <div className="grid gap-2">
        {categories.map((cat) => {
          const seen = categorySeen(state, cat);
          const mastered = categoryMastered(state, cat);
          return (
            <div key={cat.id} className="bg-paper rounded-2xl shadow-card px-4 py-3">
              <div className="flex items-center gap-2 font-extrabold">
                <span>{cat.emoji}</span>
                <span className="flex-1 min-w-0 break-words">{cat.titleFr}</span>
                <Stars n={state.units[cat.id]?.stars ?? 0} size="text-sm" />
                <span className="text-ink/70 text-sm">{seen}/{cat.words.length} · 🎯{mastered}</span>
              </div>
              <div className="mt-2"><ProgressBar value={seen / cat.words.length} color={cat.color} height={10} /></div>
            </div>
          );
        })}
      </div>

      <h3 className="font-black text-xl mt-6 mb-3">⭐ {L(lang, "Kalemat favorites", "Favorite words", "Mots préférés")} ({favoriteWords.length})</h3>
      {favoriteWords.length === 0 ? (
        <div>
          <p className="font-semibold text-ink/70">{L(lang, "9iss ⭐ hda ay kelma bach tkhaliha hna.", "Tap ⭐ next to any word to keep it here.", "Touche ⭐ à côté d'un mot pour le garder ici.")}</p>
          {onExtra && (
            <button
              type="button"
              onClick={() => onExtra("categories")}
              className="btn-chunky mt-3 rounded-2xl px-5 py-3 min-h-[48px] font-extrabold text-white bg-leaf"
            >
              🗂️ {t(lang, "categories")}
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-2">
          {favoriteWords.map((w) => (
            <div key={w.id} className="bg-paper rounded-2xl shadow-card px-4 py-3 flex items-center gap-3">
              <div className="flex-1"><span className="font-black">{w.fr}</span><span className="font-semibold text-ink/65 break-words"> — {meaningOf(w, lang)}</span></div>
              <button type="button" aria-label="Remove favorite" onClick={() => onToggleFavorite(w.id)} className="text-xl">⭐</button>
            </div>
          ))}
        </div>
      )}

      <h3 className="font-black text-xl mt-6 mb-3">🩹 {L(lang, "Kalemat s3iba (weak)", "Weak words", "Mots difficiles")} ({weakWords.length})</h3>
      {weakWords.length === 0 ? (
        <p className="font-semibold text-ink/70">{L(lang, "Walo daba — mzyan! 🎉", "None right now — nice! 🎉", "Aucun pour le moment — bravo ! 🎉")}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {weakWords.map((w) => (
            <span key={w.id} className="bg-bad rounded-full px-3 py-1.5 font-extrabold text-sm">{w.fr} · {meaningOf(w, lang)}</span>
          ))}
        </div>
      )}

      <h3 className="font-black text-xl mt-6 mb-3">💾 {L(lang, "Backup dyal taqaddom", "Progress backup", "Sauvegarde de tes progrès")}</h3>
      <div className="bg-paper rounded-3xl shadow-card p-4">
        <p className="font-semibold text-ink/70 text-sm">
          {L(lang, "Copier had lcode w khallih 3ndek. Ila bdelti telephone, collih hna bach yrje3 taqaddom dyalek.", "Copy this code and keep it safe. On a new phone, paste it here to restore your progress.", "Copie ce code et garde-le. Sur un nouveau téléphone, colle-le ici pour retrouver tes progrès.")}
        </p>
        <div className="flex gap-2 mt-3">
          <button
            type="button"
            className="btn-chunky flex-1 rounded-2xl bg-leaf text-white font-extrabold py-3"
            onClick={async () => {
              try { await navigator.clipboard.writeText(exportProgress(state)); setCopied(true); } catch { setImportCode(exportProgress(state)); }
            }}
          >
            {copied ? "✓ Copié!" : `📋 ${L(lang, "Copier lcode", "Copy my code", "Copier mon code")}`}
          </button>
        </div>
        <textarea
          value={importCode}
          onChange={(e) => setImportCode(e.target.value)}
          rows={3}
          placeholder={L(lang, "Colli lcode dyal backup hna…", "Paste a backup code here…", "Colle ton code de sauvegarde ici…")}
          className="mt-3 w-full rounded-2xl border-[3px] border-ink/15 bg-cream/60 px-4 py-3 font-mono outline-none focus:border-sky2" aria-label="Backup code"
        />
        <button
          type="button"
          className="btn-chunky mt-2 w-full rounded-2xl bg-sky2 text-white font-extrabold py-3"
          onClick={() => {
            const imported = importProgress(importCode);
            if (imported) { onImport(imported); setImportMsg(L(lang, "✓ Taqaddom rje3!", "✓ Progress restored!", "✓ Progrès retrouvés !")); }
            else setImportMsg(L(lang, "❌ Had lcode machi s7i7.", "❌ That code is not valid.", "❌ Ce code n'est pas bon."));
          }}
        >
          📥 {L(lang, "Importer", "Import", "Importer")}
        </button>
        {importMsg && <p className="font-bold mt-2">{importMsg}</p>}
      </div>

      <div className="mt-8 text-center">
        {confirmReset ? (
          <div className="flex flex-wrap gap-3 justify-center">
            <GhostButton onClick={() => setConfirmReset(false)}>{L(lang, "La, khallih", "No, keep it", "Non, garde tout")}</GhostButton>
            <ChunkyButton color="#D63A3A" onClick={onReset}>
              {L(lang, "Iyeh, msa7 kolchi", "Yes, erase everything", "Oui, tout effacer")}
            </ChunkyButton>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmReset(true)} className="font-bold text-ink/70 underline">
            {t(lang, "reset")}
          </button>
        )}
      </div>
    </div>
  );
}
