"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { allWords, categories, categoryById, totalWords, wordById } from "../data/content";
import { dialogues } from "../data/dialogues";
import { grammarLessons, verbTables } from "../data/grammar";
import type { Category, Dialogue, GrammarLesson, HelpLang, Word } from "../lib/types";
import {
  currentStreak,
  dayKey,
  emptyProgress,
  loadProgress,
  reviewWordIds,
  saveProgress,
  toggleFavorite,
  toggleFavoritePhrase,
  unlockedAchievements,
  withActivity,
  withMistake,
  withSkillResult,
  type Skill,
  withDialogue,
  withGrammar,
  withMatchBest,
  withMissionDone,
  withStory,
  withStreakTouch,
  withUnitLearn,
  withUnitQuiz,
  withWordResult,
  withWordSeen,
  withXp,
  type ProgressState,
} from "../lib/storage";
import { generateQuiz, sample, shuffle } from "../lib/evaluate";
import { t } from "../lib/i18n";
import { CategoriesTab, CategoryDetail, HomeTab, ProgressTab } from "../components/Sections";
import { Flashcards, MatchGame, QuizSession } from "../components/PhraseBank";
import { DialogueList, DialoguePlayer } from "../components/Scene";
import { GrammarList, GrammarPlayer } from "../components/Grammar";
import {
  ConjugationDrill,
  DelfMock,
  MethodsSection,
  OralSection,
  Phrasebook,
  PlacementTest,
  PronunciationSection,
  StoriesSection,
  StoryPlayer,
} from "../components/Extras";
import { stories } from "../data/stories";
import { MethodsLab } from "../components/Lab";

type View =
  | { name: "home" }
  | { name: "categories" }
  | { name: "dialogues" }
  | { name: "grammar" }
  | { name: "progress" }
  | { name: "category"; id: string }
  | { name: "learn"; id: string; key: number }
  | { name: "quiz"; id: string; key: number }
  | { name: "match"; id: string; key: number }
  | { name: "daily"; key: number }
  | { name: "review"; key: number }
  | { name: "dialogue"; id: string; key: number; back: View }
  | { name: "lesson"; id: string; key: number }
  | { name: "oral" | "pronunciation" | "phrasebook" | "stories" | "methods" | "drill" | "placement" | "delf" | "lab"; key: number }
  | { name: "story"; id: string; key: number };

const NAV: { name: View["name"]; emoji: string; labelKey: "home" | "categories" | "dialogues" | "grammar" | "progress" }[] = [
  { name: "home", emoji: "🏠", labelKey: "home" },
  { name: "categories", emoji: "🗂️", labelKey: "categories" },
  { name: "dialogues", emoji: "💬", labelKey: "dialogues" },
  { name: "grammar", emoji: "📐", labelKey: "grammar" },
  { name: "progress", emoji: "📊", labelKey: "progress" },
];

export default function Page() {
  const [state, setState] = useState<ProgressState>(emptyProgress);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>({ name: "home" });
  const [toast, setToast] = useState<string | null>(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem("frenchy-theme", next ? "dark" : "light");
    } catch {
      /* private mode: theme just won't persist */
    }
  };
  const prevAchievements = useRef<number | null>(null);

  useEffect(() => {
    setState(loadProgress());
    setReady(true);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* offline support is a bonus, never a blocker */
      });
    }
  }, []);

  useEffect(() => {
    if (ready) saveProgress(state);
  }, [state, ready]);

  useEffect(() => {
    if (!ready) return;
    const unlocked = unlockedAchievements(state);
    if (prevAchievements.current !== null && unlocked.length > prevAchievements.current) {
      const newest = unlocked[unlocked.length - 1];
      setToast(`${newest.emoji} ${state.helpLang === "darija" ? newest.darija : newest.english}`);
      const id = setTimeout(() => setToast(null), 4000);
      prevAchievements.current = unlocked.length;
      return () => clearTimeout(id);
    }
    prevAchievements.current = unlocked.length;
  }, [state, ready]);

  const lang: HelpLang = state.helpLang;
  const today = dayKey(new Date());

  const update = (fn: (s: ProgressState) => ProgressState) => setState((s) => fn(s));
  const recordWord = (word: Word, correct: boolean) => update((s) => withWordResult(s, word.id, correct));
  const seenWord = (word: Word, known: boolean) =>
    update((s) => withWordResult(withWordSeen(s, word.id), word.id, known));

  const recordSkillPct = (skill: Skill, pct: number, total = 10) =>
    update((s) => withSkillResult(s, skill, Math.round((pct / 100) * total), total));
  const recordMistake = (prompt: string, yourAnswer: string, correct: string, skill: Skill, wordId?: string, categoryId?: string) =>
    update((s) => withMistake(s, { prompt, yourAnswer, correct, skill, wordId, categoryId }));

  const finishWith = (fn: (s: ProgressState) => ProgressState, xp: number, next: View) => {
    update((s) => withStreakTouch(withXp(fn(s), xp, today), today));
    setView(next);
    window.scrollTo({ top: 0 });
  };

  const openCategory = (c: Category) => {
    setView({ name: "category", id: c.id });
    window.scrollTo({ top: 0 });
  };
  const openDialogue = (d: Dialogue, back: View) => {
    setView({ name: "dialogue", id: d.id, key: Date.now(), back });
    window.scrollTo({ top: 0 });
  };
  const openLesson = (l: GrammarLesson) => {
    setView({ name: "lesson", id: l.id, key: Date.now() });
    window.scrollTo({ top: 0 });
  };
  const goTab = (name: View["name"]) => {
    setView({ name } as View);
    window.scrollTo({ top: 0 });
  };

  const activeTab = ["home", "categories", "dialogues", "grammar", "progress"].includes(view.name)
    ? view.name
    : view.name === "category" || view.name === "learn" || view.name === "quiz" || view.name === "match"
      ? "categories"
      : view.name === "dialogue"
        ? "dialogues"
        : view.name === "lesson" || view.name === "drill" || view.name === "oral" || view.name === "pronunciation"
          ? "grammar"
          : view.name === "stories" || view.name === "story" || view.name === "phrasebook"
            ? "dialogues"
            : "home";

  return (
    <div className="min-h-screen">
      {/* header */}
      <header className="sticky top-0 z-30 bg-cream/90 backdrop-blur border-b-2 border-ink/5">
        <div className="mx-auto max-w-3xl px-4 py-3 flex items-center gap-3">
          <button type="button" onClick={() => goTab("home")} className="flex items-center gap-2">
            <span className="text-3xl anim-wiggle">🦊</span>
            <span className="font-black text-2xl tracking-tight">
              Frenchy<span className="text-leaf">.</span>
            </span>
            <span className="hidden sm:inline bg-sun rounded-full px-2 py-0.5 text-xs font-black">A1</span>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <span className="bg-paper rounded-full px-2 sm:px-3 py-1.5 font-black shadow-card text-sm sm:text-base">🔥 {currentStreak(state, today)}</span>
            <span className="bg-paper rounded-full px-2 sm:px-3 py-1.5 font-black shadow-card text-sm sm:text-base">⭐ {state.xp}</span>
            <div className="flex bg-paper rounded-full p-1 shadow-card font-black text-sm">
              {(["darija", "english"] as HelpLang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => update((s) => ({ ...s, helpLang: l }))}
                  className={`rounded-full px-2.5 py-1 ${lang === l ? "bg-leaf text-white" : "text-ink/50"}`}
                >
                  {l === "darija" ? "Darija" : "EN"}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? "Light mode" : "Dark mode"}
              title={dark ? "Light mode" : "Dark mode"}
              className="bg-paper rounded-full px-2.5 py-1.5 font-black shadow-card text-base leading-none"
            >
              {dark ? "☀️" : "🌙"}
            </button>
          </div>
        </div>
        <nav className="hidden md:flex mx-auto max-w-3xl px-4 pb-3 gap-2">
          {NAV.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => goTab(item.name)}
              className={`rounded-full px-4 py-2 font-extrabold ${
                activeTab === item.name ? "bg-ink text-cream" : "bg-paper text-ink/70 shadow-card"
              }`}
            >
              {item.emoji} {t(lang, item.labelKey)}
            </button>
          ))}
        </nav>
      </header>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-ink text-cream font-black rounded-full px-5 py-3 shadow-card anim-pop">
          🏅 {toast}
        </div>
      )}

      <main className="mx-auto max-w-3xl px-4 pt-5 pb-28 md:pb-12">
        {!ready ? (
          <div className="text-center py-20 text-7xl anim-bounce-soft">🦊</div>
        ) : (
          <MainView
            view={view}
            lang={lang}
            state={state}
            today={today}
            recordWord={recordWord}
            seenWord={seenWord}
            finishWith={finishWith}
            openCategory={openCategory}
            openDialogue={openDialogue}
            openLesson={openLesson}
            setView={setView}
            update={update}
            recordSkillPct={recordSkillPct}
            recordMistake={recordMistake}
          />
        )}
      </main>

      {/* bottom nav (mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-paper/95 backdrop-blur border-t-2 border-ink/5 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5">
          {NAV.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => goTab(item.name)}
              className={`py-2.5 flex flex-col items-center gap-0.5 font-extrabold text-[11px] ${
                activeTab === item.name ? "text-leafdark" : "text-ink/45"
              }`}
            >
              <span className={`text-2xl leading-none ${activeTab === item.name ? "anim-wiggle" : ""}`}>{item.emoji}</span>
              {t(lang, item.labelKey)}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function MainView({
  view,
  lang,
  state,
  today,
  recordWord,
  seenWord,
  finishWith,
  openCategory,
  openDialogue,
  openLesson,
  setView,
  update,
  recordSkillPct,
  recordMistake,
}: {
  view: View;
  lang: HelpLang;
  state: ProgressState;
  today: string;
  recordWord: (w: Word, correct: boolean) => void;
  seenWord: (w: Word, known: boolean) => void;
  finishWith: (fn: (s: ProgressState) => ProgressState, xp: number, next: View) => void;
  openCategory: (c: Category) => void;
  openDialogue: (d: Dialogue, back: View) => void;
  openLesson: (l: GrammarLesson) => void;
  setView: (v: View) => void;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  recordSkillPct: (skill: Skill, pct: number, total?: number) => void;
  recordMistake: (prompt: string, yourAnswer: string, correct: string, skill: Skill, wordId?: string, categoryId?: string) => void;
}) {
  const sessionWords = useMemo(() => {
    if (view.name === "learn") {
      const cat = categoryById.get(view.id)!;
      const unseen = cat.words.filter((w) => !(state.words[w.id]?.seen > 0));
      const weak = cat.words.filter((w) => (state.words[w.id]?.seen ?? 0) > 0 && (state.words[w.id]?.box ?? 1) <= 2);
      const rest = cat.words.filter((w) => !unseen.includes(w) && !weak.includes(w));
      return [...shuffle(unseen), ...shuffle(weak), ...shuffle(rest)].slice(0, 10);
    }
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.name === "learn" ? view.key : 0]);

  const quizQuestions = useMemo(() => {
    if (view.name === "quiz") {
      const cat = categoryById.get(view.id)!;
      return generateQuiz(cat.words, cat.words, 10, lang);
    }
    if (view.name === "daily") {
      const seen = allWords.filter((w) => (state.words[w.id]?.seen ?? 0) > 0);
      const focus = seen.length >= 10 ? seen : categories.slice(0, 4).flatMap((c) => c.words);
      return generateQuiz(focus, allWords, 10, lang);
    }
    if (view.name === "review") {
      const ids = reviewWordIds(state, 12);
      const focus = ids.map((id) => wordById.get(id)).filter((w): w is Word => !!w);
      return generateQuiz(focus, allWords, Math.min(10, focus.length), lang);
    }
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.name === "quiz" || view.name === "daily" || view.name === "review" ? view.key : 0, lang]);

  switch (view.name) {
    case "home":
      return (
        <HomeTab
          categories={categories}
          dialogues={dialogues}
          lang={lang}
          state={state}
          onCategory={openCategory}
          onDaily={() => setView({ name: "daily", key: Date.now() })}
          onReview={() => setView({ name: "review", key: Date.now() })}
          onDialogue={(d) => openDialogue(d, { name: "home" })}
          onExtra={(name) => setView({ name: name as "oral", key: Date.now() })}
          onGoal={(xp) => update((st) => ({ ...st, onboarded: true, dailyGoalXp: xp }))}
          onDismissInstall={() => update((st) => ({ ...st, installDismissed: true }))}
          onMission={(missionId, xp) =>
            finishWith((st) => withMissionDone(st, missionId, today), xp, { name: "home" })
          }
        />
      );
    case "categories":
      return <CategoriesTab categories={categories} lang={lang} state={state} onCategory={openCategory} />;
    case "dialogues":
      return (
        <DialogueList
          dialogues={dialogues}
          lang={lang}
          progress={state.dialogues}
          onOpen={(d) => openDialogue(d, { name: "dialogues" })}
        />
      );
    case "grammar":
      return (
        <GrammarList
          lessons={grammarLessons}
          verbTables={verbTables}
          lang={lang}
          progress={state.grammar}
          onOpen={openLesson}
          onExtra={(name) => setView({ name: name as "oral", key: Date.now() })}
        />
      );
    case "progress":
      return (
        <ProgressTab
          categories={categories}
          lang={lang}
          state={state}
          totalWords={totalWords}
          onReset={() => {
            update((s) => ({ ...emptyProgress, helpLang: s.helpLang, onboarded: true }));
            setView({ name: "home" });
          }}
          onToggleFavorite={(wordId) => update((st) => toggleFavorite(st, wordId))}
          onImport={(imported) => update(() => imported)}
          onExtra={(name) => setView({ name: name as "lab", key: Date.now() })}
        />
      );
    case "category": {
      const cat = categoryById.get(view.id)!;
      const dialogue = dialogues.find((d) => d.categoryId === cat.id);
      return (
        <CategoryDetail
          category={cat}
          dialogue={dialogue}
          lang={lang}
          state={state}
          onLearn={() => setView({ name: "learn", id: cat.id, key: Date.now() })}
          onQuiz={() => setView({ name: "quiz", id: cat.id, key: Date.now() })}
          onMatch={() => setView({ name: "match", id: cat.id, key: Date.now() })}
          onDialogue={(d) => openDialogue(d, { name: "category", id: cat.id })}
          onBack={() => setView({ name: "categories" })}
          onToggleFavorite={(wordId) => update((st) => toggleFavorite(st, wordId))}
        />
      );
    }
    case "learn": {
      const cat = categoryById.get(view.id)!;
      return (
        <Flashcards
          key={view.key}
          words={sessionWords}
          lang={lang}
          color={cat.color}
          onWord={seenWord}
          onExit={() => setView({ name: "category", id: cat.id })}
          onFinish={({ xp }) => finishWith((s) => withUnitLearn(s, cat.id), xp, { name: "category", id: cat.id })}
        />
      );
    }
    case "quiz": {
      const cat = categoryById.get(view.id)!;
      return (
        <QuizSession
          key={view.key}
          questions={quizQuestions}
          lang={lang}
          color={cat.color}
          onWord={recordWord}
          onMistake={(m) => recordMistake(m.prompt, m.yourAnswer, m.correct, "vocabulaire", m.wordId, m.categoryId)}
          onExit={() => setView({ name: "category", id: cat.id })}
          onFinish={({ correct, total, xp }) => {
            recordSkillPct("vocabulaire", total ? (correct / total) * 100 : 0, total || 10);
            finishWith(
              (s) => withUnitQuiz(s, cat.id, total ? Math.round((correct / total) * 100) : 0),
              xp,
              { name: "category", id: cat.id },
            );
          }}
        />
      );
    }
    case "match": {
      const cat = categoryById.get(view.id)!;
      return (
        <MatchGame
          key={view.key}
          words={cat.words}
          lang={lang}
          color={cat.color}
          best={state.matchBest[cat.id]}
          onWord={recordWord}
          onExit={() => setView({ name: "category", id: cat.id })}
          onFinish={({ seconds, xp }) =>
            finishWith(
              (s) => ({ ...withMatchBest(s, cat.id, seconds), sessionsDone: s.sessionsDone + 1 }),
              xp,
              { name: "category", id: cat.id },
            )
          }
        />
      );
    }
    case "daily":
      return (
        <div>
          <h2 className="text-2xl font-black mb-4">🎯 {t(lang, "daily")}</h2>
          <QuizSession
            key={view.key}
            questions={quizQuestions}
            lang={lang}
            color="#FF8C42"
            bonusXp={50}
            onWord={recordWord}
            onMistake={(m) => recordMistake(m.prompt, m.yourAnswer, m.correct, "vocabulaire", m.wordId, m.categoryId)}
            onExit={() => setView({ name: "home" })}
            onFinish={({ xp }) =>
              finishWith(
                (s) => ({ ...s, dailyDoneDay: today, sessionsDone: s.sessionsDone + 1 }),
                xp,
                { name: "home" },
              )
            }
          />
        </div>
      );
    case "review": {
      if (quizQuestions.length === 0) {
        return (
          <div className="text-center py-14">
            <div className="text-8xl anim-float">🦊</div>
            <p className="font-black text-xl mt-4">{t(lang, "nothingReview")}</p>
            <button
              type="button"
              onClick={() => setView({ name: "categories" })}
              className="btn-chunky mt-6 rounded-2xl px-6 py-3 font-extrabold text-white bg-leaf"
            >
              🗂️ {t(lang, "categories")}
            </button>
          </div>
        );
      }
      return (
        <div>
          <h2 className="text-2xl font-black mb-4">↺ {t(lang, "review")}</h2>
          <QuizSession
            key={view.key}
            questions={quizQuestions}
            lang={lang}
            color="#7C5CBF"
            onWord={recordWord}
            onMistake={(m) => recordMistake(m.prompt, m.yourAnswer, m.correct, "vocabulaire", m.wordId, m.categoryId)}
            onExit={() => setView({ name: "home" })}
            onFinish={({ xp }) =>
              finishWith((s) => ({ ...s, sessionsDone: s.sessionsDone + 1 }), xp, { name: "home" })
            }
          />
        </div>
      );
    }
    case "dialogue": {
      const dialogue = dialogues.find((d) => d.id === view.id)!;
      return (
        <DialoguePlayer
          key={view.key}
          dialogue={dialogue}
          lang={lang}
          onExit={() => setView(view.back)}
          onFinish={({ pct, xp }) => { recordSkillPct("conversation", pct); finishWith((s) => withDialogue(s, dialogue.id, pct), xp, view.back); }}
        />
      );
    }
    case "lesson": {
      const lesson = grammarLessons.find((l) => l.id === view.id)!;
      return (
        <GrammarPlayer
          key={view.key}
          lesson={lesson}
          lang={lang}
          onExit={() => setView({ name: "grammar" })}
          onFinish={({ pct, xp }) => { recordSkillPct("grammaire", pct); finishWith((s) => withGrammar(s, lesson.id, pct), xp, { name: "grammar" }); }}
        />
      );
    }
    case "oral":
      return (
        <OralSection
          key={view.key}
          lang={lang}
          onExit={() => setView({ name: "home" })}
          onMistake={(m) => recordMistake(m.prompt, m.yourAnswer, m.correct, "oral")}
          onFinish={({ pct, xp }) => { recordSkillPct("oral", pct); finishWith((s) => withActivity(s, "oral-quiz", pct), xp, { name: "home" }); }}
        />
      );
    case "pronunciation":
      return (
        <PronunciationSection
          key={view.key}
          lang={lang}
          onExit={() => setView({ name: "home" })}
          onFinish={({ pct, xp }) => { recordSkillPct("oral", pct); finishWith((s) => withActivity(s, "pronunciation", pct), xp, { name: "home" }); }}
        />
      );
    case "phrasebook":
      return (
        <Phrasebook
          lang={lang}
          dialogues={dialogues}
          favoritePhrases={state.favoritePhrases}
          onTogglePhrase={(fr) => update((st) => toggleFavoritePhrase(st, fr))}
          onExit={() => setView({ name: "home" })}
        />
      );
    case "stories":
      return (
        <StoriesSection
          lang={lang}
          progress={state.stories}
          onOpen={(story) => setView({ name: "story", id: story.id, key: Date.now() })}
          onExit={() => setView({ name: "home" })}
        />
      );
    case "story": {
      const story = stories.find((x) => x.id === view.id)!;
      return (
        <StoryPlayer
          key={view.key}
          story={story}
          lang={lang}
          favoritePhrases={state.favoritePhrases}
          onTogglePhrase={(fr) => update((st) => toggleFavoritePhrase(st, fr))}
          onExit={() => setView({ name: "stories", key: Date.now() })}
          onFinish={({ pct, xp }) => {
            recordSkillPct("lecture", pct, 4);
            finishWith((s) => withStory(s, story.id, pct), xp, { name: "stories", key: Date.now() });
          }}
        />
      );
    }
    case "methods":
      return (
        <MethodsSection
          key={view.key}
          lang={lang}
          state={state}
          today={today}
          onExit={() => setView({ name: "home" })}
          onMission={(missionId, xp) =>
            finishWith((s) => withMissionDone(s, missionId, today), xp, { name: "methods", key: view.key })
          }
          onFinish={(id, { pct, xp }) => finishWith((s) => withActivity(s, id, pct), xp, { name: "home" })}
        />
      );
    case "drill":
      return (
        <ConjugationDrill
          key={view.key}
          lang={lang}
          onExit={() => setView({ name: "grammar" })}
          onMistake={(m) => recordMistake(m.prompt, m.yourAnswer, m.correct, "grammaire")}
          onFinish={({ pct, xp }) => { recordSkillPct("grammaire", pct, 12); finishWith((s) => withActivity(s, "conjugation-drill", pct), xp, { name: "grammar" }); }}
        />
      );
    case "placement":
      return (
        <PlacementTest
          key={view.key}
          lang={lang}
          onExit={() => setView({ name: "home" })}
          onFinish={({ correct }) => {
            const unlock = correct <= 5 ? 1 : correct <= 9 ? 6 : correct <= 12 ? 12 : 18;
            finishWith(
              (s) => ({ ...s, placementDone: true, unlockedUpTo: Math.max(s.unlockedUpTo ?? 1, unlock), sessionsDone: s.sessionsDone + 1 }),
              correct * 5 + 10,
              { name: "home" },
            );
          }}
        />
      );
    case "delf":
      return (
        <DelfMock
          key={view.key}
          lang={lang}
          onExit={() => setView({ name: "home" })}
          onFinish={({ pct, xp }) => { recordSkillPct("lecture", pct, 5); recordSkillPct("ecriture", pct, 5); finishWith((s) => withActivity(s, "delf-a1", pct), xp, { name: "home" }); }}
        />
      );
    case "lab":
      return (
        <MethodsLab
          key={view.key}
          lang={lang}
          state={state}
          today={today}
          update={update}
          onExit={() => setView({ name: "home" })}
          onReview={() => setView({ name: "review", key: Date.now() })}
          onOpenStory={(storyId) => setView({ name: "story", id: storyId, key: Date.now() })}
        />
      );
  }
}

// keep tree-shaken helpers referenced for clarity
void sample;
