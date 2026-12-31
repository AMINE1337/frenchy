"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { allWords, categories, categoryById, totalWords, wordById } from "../data/content";
import { dialogues } from "../data/dialogues";
import { grammarLessons, verbTables } from "../data/grammar";
import type { Category, Dialogue, GrammarLesson, HelpLang, Word } from "../lib/types";
import {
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
  withVerbResult,
  withAdjectiveResult,
  withReadingResult,
  withReadingText,
  withReadingUnit,
  toggleFavoriteReading,
  withDecoderHistory,
  withTop30DayDone,
  withTop30PlanStart,
  withProfile,
  withSeasonChapter,
  withSeasonVocabResult,
  type ProgressState,
} from "../lib/storage";
import { generateQuiz, sample, shuffle } from "../lib/evaluate";
import { t } from "../lib/i18n";
import { CategoriesTab, CategoryDetail, ProgressTab } from "../components/Sections";
import { Flashcards, MatchGame, QuizSession } from "../components/PhraseBank";
import { DialogueList, DialoguePlayer } from "../components/Scene";
import { GrammarList, GrammarPlayer } from "../components/Grammar";
import { stories } from "../data/stories";
import dynamic from "next/dynamic";
import type { SearchResult } from "../lib/search";
import { pick } from "../lib/i18n";
import { Btn, Empty, Heading, Row, Segmented, Sheet, SkeletonCards } from "../components/ui";
import { GuidedHome, GuidedReview, SpeakingPractice, TodaySession } from "../components/Guided";
import { enroll } from "../lib/guided";
import { allGrammarLessons } from "../lib/lessons";
import { currentStreak, withCategoryLesson } from "../lib/storage";
import { LevelBadge } from "../components/LevelPicker";
import { Modal } from "../components/Modal";
import { currentLevel, difficultyFor, levelSummary, placementLevel, withLevel, wordLevel, sortByLevel, type LearnerLevel } from "../lib/level";
import { chapterById } from "../data/seasons";
import { NAV_DESTINATIONS, destinationForView } from "../lib/ux";
import { streetTargetForDeepLinkMode, type StreetTarget } from "../lib/home-important";
import { applyAnimeSession, type AnimeSessionResult } from "../lib/anime-city";
import { useCloudSync, type CloudSync } from "../lib/cloud-sync";
import { identityFromState, nameInitial, personalize, setPersonalName } from "../lib/identity";
import {
  markExistingUserOnboarded,
  needsOnboarding,
  shouldShowAccountPrompt,
} from "../lib/onboarding";

// Heavy sections load on demand so the first paint stays light on mobile.
const loading = () => <SkeletonCards />;
const StreetSection = dynamic(() => import("../components/Street").then((m) => m.StreetSection), { loading });
const StoryAudio = dynamic(() => import("../components/StoryAudio").then((m) => m.StoryAudio), { loading });
const DayAudio = dynamic(() => import("../components/StoryAudio").then((m) => m.DayAudio), { loading });
const PronunciationSection = dynamic(() => import("../components/Extras").then((m) => m.PronunciationSection), { loading });
const Phrasebook = dynamic(() => import("../components/Extras").then((m) => m.Phrasebook), { loading });
const StoryPlayer = dynamic(() => import("../components/Extras").then((m) => m.StoryPlayer), { loading });
const MethodsSection = dynamic(() => import("../components/Extras").then((m) => m.MethodsSection), { loading });
const PlacementTest = dynamic(() => import("../components/Extras").then((m) => m.PlacementTest), { loading });
const DelfMock = dynamic(() => import("../components/Extras").then((m) => m.DelfMock), { loading });
const ConjugationDrill = dynamic(() => import("../components/Extras").then((m) => m.ConjugationDrill), { loading });
const MethodsLab = dynamic(() => import("../components/Lab").then((m) => m.MethodsLab), { loading });
const VerbMaster = dynamic(() => import("../components/VerbMaster").then((m) => m.VerbMaster), { loading });
const AdjectiveMaster = dynamic(() => import("../components/AdjectiveMaster").then((m) => m.AdjectiveMaster), { loading });
const ReadingSection = dynamic(() => import("../components/Reading").then((m) => m.ReadingSection), { loading });
const ScrollFeed = dynamic(() => import("../components/ScrollFeed").then((m) => m.ScrollFeed), { loading });
const GamesHub = dynamic(() => import("../components/Games").then((m) => m.GamesHub), { loading });
const AnimeCityArcade = dynamic(() => import("../components/AnimeCity").then((m) => m.AnimeCityArcade), { loading });
const MarcheAnimeGame = dynamic(() => import("../components/AnimeCity").then((m) => m.MarcheAnimeGame), { loading });
const CaisseExpressGame = dynamic(() => import("../components/AnimeCity").then((m) => m.CaisseExpressGame), { loading });
const ChessPuzzleGame = dynamic(() => import("../components/ChessPuzzle").then((m) => m.ChessPuzzleGame), { loading });
const GamePontGame = dynamic(() => import("../components/GamePont").then((m) => m.GamePontGame), { loading });
const GameUsine = dynamic(() => import("../components/GameUsine").then((m) => m.GameUsine), { loading });
const GameAtelier = dynamic(() => import("../components/GameAtelier").then((m) => m.GameAtelier), { loading });
const DarijaSection = dynamic(() => import("../components/Darija").then((m) => m.DarijaSection), { loading });
const SeasonsHub = dynamic(() => import("../components/Seasons").then((m) => m.SeasonsHub), { loading });
const ChapterPlayer = dynamic(() => import("../components/Seasons").then((m) => m.ChapterPlayer), { loading });
const ProfilePicker = dynamic(() => import("../components/Seasons").then((m) => m.ProfilePicker), { loading });
const NotificationSettingsCard = dynamic(
  () => import("../components/Notifications").then((m) => m.NotificationSettingsCard),
  { loading },
);
const CurriculumMap = dynamic(() => import("../components/Curriculum").then((m) => m.CurriculumMap), { loading });
const SpeakingHub = dynamic(() => import("../components/Speaking").then((m) => m.SpeakingHub), { loading });
const EntretienHub = dynamic(() => import("../components/Entretien").then((m) => m.EntretienHub), { loading });
const DictionarySection = dynamic(() => import("../components/Dictionary").then((m) => m.DictionarySection), { loading });
const AccountCard = dynamic(() => import("../components/Account").then((m) => m.AccountCard), { loading });
const Onboarding = dynamic(() => import("../components/Onboarding").then((m) => m.Onboarding), { loading });
const AccountPrompt = dynamic(() => import("../components/Onboarding").then((m) => m.AccountPrompt), { loading });
const BlockedScreen = dynamic(() => import("../components/Onboarding").then((m) => m.BlockedScreen), { loading });
const AdminDashboard = dynamic(() => import("../components/Admin").then((m) => m.AdminDashboard), { loading });
const ScriptPlayer = dynamic(() => import("../components/Speaking").then((m) => m.ScriptPlayer), { loading });
const CategoryLessonPlayer = dynamic(() => import("../components/Lessons").then((m) => m.CategoryLessonPlayer), { loading });
const NotificationScheduler = dynamic(
  () => import("../components/Notifications").then((m) => m.NotificationScheduler),
  { ssr: false },
);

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
  | { name: "oral"; key: number; streetTarget?: StreetTarget }
  | { name: "pronunciation" | "phrasebook" | "stories" | "methods" | "drill" | "placement" | "delf" | "lab" | "verbs" | "adjectives" | "reading" | "decoder" | "games" | "darija"; key: number }
  | { name: "scroll"; key: number; mode?: "story" | "ana" }
  | { name: "story"; id: string; key: number }
  | { name: "chapter"; id: string; key: number }
  | { name: "explore" }
  | { name: "marche" | "caisse" | "echecs" | "pont" | "usine" | "atelier"; key: number }
  | { name: "session" | "guided-review" | "speaking" | "curriculum" | "ana" | "entretien" | "dictionary" | "admin" | "story-audio" | "day-audio"; key: number }
  | { name: "script"; id: string; key: number }
  | { name: "catlesson"; id: string; step: 1 | 2 | 3 | 4; key: number };

const NAV = NAV_DESTINATIONS;

export default function Page() {
  const [state, setState] = useState<ProgressState>(emptyProgress);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>({ name: "home" });
  const [toast, setToast] = useState<string | null>(null);
  const [dark, setDark] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [updateReady, setUpdateReady] = useState<ServiceWorker | null>(null);
  const [searchFn, setSearchFn] = useState<((q: string, l: HelpLang) => SearchResult[]) | null>(null);
  // Firebase account + progress sync (no-op until configured + signed in).
  const cloud = useCloudSync(state, ready, (merged) => setState(merged));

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
  const pickLevel = (level: LearnerLevel) => {
    update((s) => withLevel(s, level));
    setToast(levelSummary(level));
    setTimeout(() => setToast(null), 5000);
  };
  const prevAchievements = useRef<number | null>(null);

  useEffect(() => {
    // Existing users with progress skip onboarding (marked silently);
    // genuinely new users get نونو's welcome steps below.
    setState(markExistingUserOnboarded(loadProgress()));
    setReady(true);
    // Notification deep links: /?go=verbs|adjectives|dialogues|scroll|…
    import("../lib/notifications")
      .then(({ parseDeepLinkWithMode }) => {
        const parsed = parseDeepLinkWithMode(window.location.search + window.location.hash);
        if (!parsed || parsed.target === "home") return;
        const target = parsed.target;
        if (target === "scroll") {
          setView({ name: "scroll", key: Date.now(), mode: parsed.mode === "story" || parsed.mode === "ana" ? parsed.mode : undefined });
        } else if (target === "oral" && parsed.mode === "story-audio") {
          setView({ name: "story-audio", key: Date.now() });
        } else if (target === "oral" && parsed.mode === "day-audio") {
          setView({ name: "day-audio", key: Date.now() });
        } else if (target === "oral") {
          setView({ name: "oral", key: Date.now(), streetTarget: streetTargetForDeepLinkMode(parsed.mode) ?? undefined });
        } else if (target === "categories" || target === "dialogues" || target === "grammar" || target === "progress") {
          setView({ name: target } as View);
        } else {
          setView({ name: target, key: Date.now() } as View);
        }
        window.history.replaceState(null, "", window.location.pathname);
      })
      .catch(() => {});
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          if (reg.waiting && navigator.serviceWorker.controller) setUpdateReady(reg.waiting);
          reg.addEventListener("updatefound", () => {
            const installing = reg.installing;
            if (!installing) return;
            installing.addEventListener("statechange", () => {
              if (installing.state === "installed" && navigator.serviceWorker.controller) {
                setUpdateReady(reg.waiting ?? installing);
              }
            });
          });
        })
        .catch(() => {
          /* offline support is a bonus, never a blocker */
        });
      let reloading = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (reloading) return;
        reloading = true;
        window.location.reload();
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
      setToast(`${newest.emoji} ${pick(state.helpLang, newest.darija, newest.english, newest.english)}`);
      const id = setTimeout(() => setToast(null), 4000);
      prevAchievements.current = unlocked.length;
      return () => clearTimeout(id);
    }
    prevAchievements.current = unlocked.length;
  }, [state, ready]);

  useEffect(() => {
    if (searchOpen && !searchFn) {
      import("../lib/search").then((m) => setSearchFn(() => m.searchAll)).catch(() => {});
    }
  }, [searchOpen, searchFn]);

  const lang: HelpLang = state.helpLang;
  const today = dayKey(new Date());
  // Identity: signed-in name (or «الاسم ديالي») replaces the fictional
  // protagonist across home/stories/scripts at presentation time.
  const identity = identityFromState(state, cloud.user);
  setPersonalName(identity.isPersonal ? identity.name : null);
  useEffect(() => {
    if (!ready || !cloud.user) return;
    const accountName = cloud.user.name ?? "";
    const accountEmail = cloud.user.email ?? "";
    setState((s) => {
      if (s.accountName === accountName && s.accountEmail === accountEmail) return s;
      const prenom = s.scriptProfile.prenom.trim()
        ? s.scriptProfile.prenom
        : accountName.trim().split(" ")[0] ?? "";
      return { ...s, accountName, accountEmail, scriptProfile: { ...s.scriptProfile, prenom } };
    });
  }, [ready, cloud.user]);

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
    if (name === "curriculum") setView({ name: "curriculum", key: Date.now() });
    else setView({ name } as View);
    window.scrollTo({ top: 0 });
  };
  /** Hub entry points (Home / Learn chips / Progress): plain views take no key. */
  const goExtra = (name: string) => {
    if (name === "home" || name === "explore" || name === "categories" || name === "dialogues" || name === "grammar" || name === "progress") {
      setView({ name } as View);
    } else {
      setView({ name: name as "oral", key: Date.now() });
    }
    window.scrollTo({ top: 0 });
  };

  const openGuided = (name: string, id?: string) => {
    if (name === "chapter" && id) setView({ name: "chapter", id, key: Date.now() });
    else if (name === "lesson" && id) setView({ name: "lesson", id, key: Date.now() });
    else if (name === "story" && id) setView({ name: "story", id, key: Date.now() });
    else if (name === "dialogue" && id) setView({ name: "dialogue", id, key: Date.now(), back: { name: "home" } });
    else if (name === "category" && id) setView({ name: "category", id });
    else if (name === "script" && id) setView({ name: "script", id, key: Date.now() });
    else if (name === "story-audio") setView({ name: "story-audio", key: Date.now() });
    else if (name === "day-audio") setView({ name: "day-audio", key: Date.now() });
    else if (name === "street-listening") setView({ name: "oral", key: Date.now(), streetTarget: { name: "listening" } });
    else goExtra(name);
    window.scrollTo({ top: 0 });
  };
  // Resume exactly: remember the last meaningful activity.
  useEffect(() => {
    if (!ready) return;
    const titles: Record<string, string | undefined> = {
      chapter: "id" in view ? chapterById(view.id)?.chapter.titleFr : undefined,
      story: "id" in view ? stories.find((x) => x.id === view.id)?.titleFr : undefined,
      dialogue: "id" in view ? dialogues.find((x) => x.id === view.id)?.titleFr : undefined,
      lesson: "id" in view ? grammarLessons.find((x) => x.id === view.id)?.titleFr : undefined,
      category: "id" in view ? categoryById.get(view.id)?.titleFr : undefined,
      verbs: "Top 30 verbes", adjectives: "Adjectifs", reading: "Lecture",
      games: "Jeux", marche: "Marché Anime", caisse: "Caisse Express", echecs: "Club d'Échecs", pont: "Pont Néon", usine: "Usine des Temps", atelier: "Atelier Style",
      scroll: view.name === "scroll" && view.mode === "story" ? "Histoires" : "Scroll",
      oral: "Français oral", lab: "Labo", darija: "Français f Darija", ana: "Ana li kandwi", script: "Ana li kandwi",
    };
    const title = titles[view.name];
    if (title) {
      setState((s) => ({ ...s, lastActivity: { view: view.name, id: "id" in view ? view.id : undefined, title, at: Date.now() } }));
    }
  }, [view, ready]);

  const activeTab = destinationForView(view.name);
  const isScroll = view.name === "scroll";

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* header — hidden in Scroll (full-screen feed owns the screen) */}
      {!isScroll && (
      <header className="sticky top-0 z-30 bg-canvas border-b border-line pt-[env(safe-area-inset-top)]">
        <div className="mx-auto max-w-3xl lg:max-w-6xl px-2 min-[400px]:px-3 sm:px-4 py-2 flex flex-wrap items-center gap-x-1 gap-y-1 sm:gap-3 min-w-0">
          <button type="button" onClick={() => goTab("home")} aria-label="Frenchy — Accueil" className="pressable flex items-center gap-1.5 shrink-0 rounded-full">
            <span className="font-semibold text-lg min-[400px]:text-xl sm:text-2xl tracking-tight whitespace-nowrap">
              Frenchy<span aria-hidden>.</span>
            </span>
          </button>
          <LevelBadge lang={lang} state={state} onPick={pickLevel} onOpenCurriculum={() => goExtra("curriculum")} />
          <div className="ml-auto flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={pick(lang, "9alleb f l'app kamla", "Search the whole app", "Chercher dans toute l'app")}
              className="pressable bg-control text-ink rounded-full w-11 h-11 font-medium text-base leading-none shrink-0"
            >
              ⌕
            </button>
            <Segmented
              className="order-3 basis-full justify-center min-[480px]:order-none min-[480px]:basis-auto"
              ariaLabel="Help language"
              value={lang}
              onChange={(l) => update((s) => ({ ...s, helpLang: l as HelpLang }))}
              options={[
                { value: "darija", label: (<><span className="min-[400px]:hidden">Da</span><span className="hidden min-[400px]:inline">Darija</span></>) },
                { value: "english", label: "EN" },
                { value: "francais", label: "FR" },
              ]}
            />
            {cloud.user && identity.isPersonal && (
              <button
                type="button"
                onClick={() => goExtra("progress")}
                aria-label={identity.name}
                title={identity.name}
                className="pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-onPrimary font-semibold"
              >
                {nameInitial(identity.name)}
              </button>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? "Light mode" : "Dark mode"}
              title={dark ? "Light mode" : "Dark mode"}
              className="pressable bg-control text-ink rounded-full w-11 h-11 font-medium text-base leading-none shrink-0"
            >
              {dark ? "☀️" : "🌙"}
            </button>
          </div>
        </div>
        <nav className="hidden md:flex mx-auto max-w-3xl lg:max-w-6xl px-4 gap-1 border-t border-line" aria-label="Main">
          {NAV.map((item) => {
            const active = activeTab === item.name;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => goTab(item.name)}
                aria-current={active ? "page" : undefined}
                className={`pressable relative px-4 py-2.5 min-h-[44px] ${active ? "text-ink font-semibold" : "text-muted font-medium"}`}
              >
                {active && <span aria-hidden className="absolute top-0 left-3 right-3 h-0.5 bg-ink rounded-full" />}
                {item.label(lang)}
              </button>
            );
          })}
        </nav>
      </header>
      )}

      {ready && <NotificationScheduler state={state} update={update} />}

      {(toast || updateReady) && (
        <div className="fixed left-1/2 -translate-x-1/2 z-[60] pointer-events-none flex flex-col items-center gap-2 w-max max-w-[92vw] bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-auto md:top-[7.75rem]">
          {toast && (
            <div role="status" aria-live="polite" className="pointer-events-none bg-surface text-ink border border-line font-medium rounded-[var(--r-xl)] px-5 py-3 shadow-float anim-pop max-w-[92vw] text-center">
              {toast}
            </div>
          )}
          {updateReady && (
            <div role="status" className="pointer-events-none bg-surface text-ink border border-line font-medium rounded-[var(--r-xl)] px-4 py-3 shadow-float anim-pop max-w-[92vw] flex items-center gap-3">
              <span className="text-sm sm:text-base">{pick(lang, "Version jdida! Recharger?", "New version! Reload?", "Nouvelle version ! Recharger ?")}</span>
              <Btn variant="secondary" className="pointer-events-auto shrink-0" onClick={() => updateReady.postMessage({ type: "SKIP_WAITING" })}>
                {pick(lang, "Recharger", "Reload", "Recharger")}
              </Btn>
              <button type="button" aria-label={pick(lang, "Sedd", "Dismiss update", "Ignorer")} className="pointer-events-auto shrink-0 min-w-[44px] min-h-[44px] px-1" onClick={() => setUpdateReady(null)}>✕</button>
            </div>
          )}
        </div>
      )}

      <main className={isScroll ? "min-w-0" : "mx-auto max-w-3xl lg:max-w-6xl min-w-0"}>
        <Sheet className={isScroll ? "" : "px-3 sm:px-4 lg:px-8 pt-5 pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-12"}>
          {!ready ? (
            <SkeletonCards />
          ) : cloud.disabled ? (
            <BlockedScreen lang={lang} cloud={cloud} />
          ) : needsOnboarding(state) && cloud.configured && cloud.status === "loading" ? (
            // wait for a possible cloud merge before onboarding a returning user
            <SkeletonCards />
          ) : needsOnboarding(state) ? (
            <Onboarding
              lang={lang}
              cloud={cloud}
              update={update}
              onDone={() => { setView({ name: "home" }); window.scrollTo({ top: 0 }); }}
              onPlacement={() => { setView({ name: "placement", key: Date.now() }); window.scrollTo({ top: 0 }); }}
            />
          ) : (
            <div key={`${view.name}-${"key" in view ? view.key : ""}-${"id" in view ? view.id : ""}`} className="soul-view">
            {view.name === "home" && shouldShowAccountPrompt(state, {
              configured: cloud.configured,
              signedIn: !!cloud.user,
              authResolved: cloud.status !== "loading",
            }) && (
              <AccountPrompt
                lang={lang}
                cloud={cloud}
                onDismiss={() => update((st) => ({ ...st, accountPromptSeen: true }))}
              />
            )}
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
              goExtra={goExtra}
              openGuided={openGuided}
              onPickLevel={pickLevel}
              cloud={cloud}
            />
            </div>
          )}
        </Sheet>
      </main>


      {searchOpen && (
        <Modal
          label={pick(lang, "9alleb f l'app kamla", "Search the whole app", "Chercher dans toute l'app")}
          onClose={() => setSearchOpen(false)}
          closeLabel={pick(lang, "Sedd recherche", "Close search", "Fermer la recherche")}
          placement="top"
          header={
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={pick(lang, "9alleb: kelma, phrase, leçon, histoire…", "Search: word, phrase, lesson, story…", "Chercher : mot, phrase, leçon, histoire…")}
              aria-label={pick(lang, "9alleb", "Search", "Chercher")}
              className="w-full min-w-0 rounded-[var(--r)] border border-line bg-surface2 px-4 py-3 font-medium text-ink outline-none"
            />
          }
        >
              {searchQuery.trim().length < 2 ? (
                <p className="text-muted py-4 text-center">{pick(lang, "Kteb jouj horof 3la l'a9al", "Type at least two letters", "Écris au moins deux lettres")}</p>
              ) : (searchFn ? searchFn(searchQuery, lang) : []).length === 0 ? (
                <Empty title={pick(lang, "Ma l9ina walo. Jarreb kelma okhra.", "Nothing found. Try another word.", "Rien trouvé. Essaie un autre mot.")}
                  action={(
                    <Btn variant="secondary" onClick={() => setSearchQuery("")}>
                      {pick(lang, "Msa7 w 3awed", "Clear and retry", "Effacer et réessayer")}
                    </Btn>
                  )} />
              ) : (
                <ul className="divide-y divide-line">
                  {(searchFn ? searchFn(searchQuery, lang) : []).map((r: SearchResult) => (
                    <li key={r.id}>
                      <Row
                        title={personalize(r.title)}
                        meta={r.subtitle ? personalize(r.subtitle) : r.subtitle}
                        trailing={<span className="text-xs font-medium text-muted">{r.group}</span>}
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery("");
                          const tg = r.target;
                          if (tg.kind === "category") setView({ name: "category", id: tg.id });
                          else if (tg.kind === "dialogue") { const d = dialogues.find((x) => x.id === tg.id); if (d) openDialogue(d, { name: "home" }); }
                          else if (tg.kind === "lesson") { const l = allGrammarLessons().find((x) => x.id === tg.id); if (l) openLesson(l); }
                          else if (tg.kind === "story") setView({ name: "story", id: tg.id, key: Date.now() });
                          else if (tg.kind === "chapter") setView({ name: "chapter", id: tg.id, key: Date.now() });
                          else if (tg.kind === "script") setView({ name: "script", id: tg.id, key: Date.now() });
                          else setView({ name: tg.name, key: Date.now() } as View);
                          window.scrollTo({ top: 0 });
                        }}
                      />
                    </li>
                  ))}
                </ul>
              )}
        </Modal>
      )}

      {/* bottom nav (mobile) — hidden in Scroll, feed has its own exit */}
      {!isScroll && (
      <nav aria-label="Main" className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-canvas border-t border-line pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-3 px-1 pb-0">
          {NAV.map((item) => {
            const active = activeTab === item.name;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => goTab(item.name)}
                aria-current={active ? "page" : undefined}
                className={`pressable relative min-h-[56px] px-0.5 py-1.5 flex flex-col items-center justify-center gap-0.5 min-w-0 ${active ? "text-ink" : "text-muted"}`}
              >
                {active && <span aria-hidden className="absolute -top-px left-1/2 -translate-x-1/2 w-8 h-0.5 bg-ink rounded-full" />}
                <span className={`max-w-full truncate leading-tight text-sm ${active ? "font-semibold" : "font-medium"}`}>
                  {item.label(lang)}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      )}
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
  goExtra,
  openGuided,
  onPickLevel,
  cloud,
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
  goExtra: (name: string) => void;
  openGuided: (view: string, id?: string) => void;
  onPickLevel: (l: LearnerLevel) => void;
  cloud: CloudSync;
}) {
  const sessionWords = useMemo(() => {
    if (view.name === "learn") {
      const cat = categoryById.get(view.id)!;
      const lvl = currentLevel(state);
      const band = sortByLevel(cat.words, wordLevel, lvl);
      const unseen = band.filter((w) => !(state.words[w.id]?.seen > 0));
      const weak = band.filter((w) => (state.words[w.id]?.seen ?? 0) > 0 && (state.words[w.id]?.box ?? 1) <= 2);
      const rest = band.filter((w) => !unseen.includes(w) && !weak.includes(w));
      return [...unseen, ...shuffle(weak), ...shuffle(rest)].slice(0, difficultyFor(lvl).newPerSession + 4);
    }
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.name === "learn" ? view.key : 0]);

  const quizQuestions = useMemo(() => {
    if (view.name === "quiz") {
      const cat = categoryById.get(view.id)!;
      const band = sortByLevel(cat.words, wordLevel, currentLevel(state));
      return generateQuiz(band.slice(0, 24), band, 10, lang);
    }
    if (view.name === "daily") {
      const seen = allWords.filter((w) => (state.words[w.id]?.seen ?? 0) > 0);
      const lvlWords = sortByLevel(allWords, wordLevel, currentLevel(state)).slice(0, 300);
      const focus = seen.length >= 10 ? seen : lvlWords.slice(0, 80);
      return generateQuiz(focus, lvlWords, 10, lang);
    }
    if (view.name === "review") {
      const ids = reviewWordIds(state, 12);
      const focus = ids.map((id) => wordById.get(id)).filter((w): w is Word => !!w);
      return generateQuiz(focus, allWords, Math.min(10, focus.length), lang);
    }
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.name === "quiz" || view.name === "daily" || view.name === "review" ? view.key : 0, lang]);

  const claimAnime = (result: AnimeSessionResult) => {
    const { state: animeCity, reward } = applyAnimeSession(state.animeCity, result);
    if (!reward.alreadyClaimed) {
      update((st) => {
        let next: ProgressState = {
          ...st,
          animeCity,
          sessionsDone: st.sessionsDone + 1,
          gamesPlayed: (st.gamesPlayed ?? 0) + 1,
        };
        if (result.districtId === "marche") {
          for (const id of [...new Set(result.correctIds)]) next = withWordResult(next, id, true);
          for (const id of [...new Set(result.wrongIds)]) {
            if (!result.correctIds.includes(id)) next = withWordResult(next, id, false);
          }
        }
        return withStreakTouch(withXp(next, reward.xp, today), today);
      });
    }
    return reward;
  };

  switch (view.name) {
    case "home":
      return (
        <GuidedHome lang={lang} state={state} today={today} onOpen={openGuided} onPickLevel={onPickLevel} update={update}
          onExplore={() => setView({ name: "explore" })} />
      );
    case "story-audio":
      return <StoryAudio key={view.key} lang={lang} onExit={() => setView({ name: "home" })} />;
    case "day-audio":
      return <DayAudio key={view.key} lang={lang} onExit={() => setView({ name: "home" })} />;
    case "session":
      return (
        <TodaySession key={view.key} lang={lang} state={state} today={today} update={update}
          onOpen={openGuided} onExit={() => setView({ name: "home" })} />
      );
    case "guided-review":
      return (
        <GuidedReview key={view.key} lang={lang} state={state} update={update}
          onDone={() => setView({ name: "home" })} onExit={() => setView({ name: "home" })} />
      );
    case "speaking":
      return (
        <SpeakingPractice key={view.key} lang={lang} state={state} update={update}
          onDone={() => setView({ name: "home" })} onExit={() => setView({ name: "home" })} />
      );
    case "curriculum":
      return (
        <CurriculumMap key={view.key} lang={lang} state={state} update={update}
          onOpen={openGuided} />
      );
    case "explore":
      return (
        <AnimeCityArcade
          lang={lang}
          state={state}
          today={today}
          onExtra={goExtra}
          showAdmin={cloud.isAdmin}
          onGoal={(xp) => update((st) => ({ ...st, onboarded: true, dailyGoalXp: xp }))}
        />
      );
    case "marche":
      return (
        <MarcheAnimeGame
          key={view.key}
          lang={lang}
          categories={categories}
          today={today}
          onExit={() => setView({ name: "explore" })}
          onNext={() => setView({ name: "caisse", key: Date.now() })}
          onClaim={claimAnime}
        />
      );
    case "caisse":
      return (
        <CaisseExpressGame
          key={view.key}
          lang={lang}
          today={today}
          onExit={() => setView({ name: "explore" })}
          onNext={() => setView({ name: "marche", key: Date.now() })}
          onClaim={claimAnime}
        />
      );
    case "echecs":
      return (
        <ChessPuzzleGame
          key={view.key}
          lang={lang}
          today={today}
          onExit={() => setView({ name: "explore" })}
          onNext={() => setView({ name: "marche", key: Date.now() })}
          onClaim={claimAnime}
        />
      );
    case "pont":
      return <GamePontGame key={view.key} lang={lang} today={today} onExit={() => setView({ name: "explore" })} onNext={() => setView({ name: "usine", key: Date.now() })} onClaim={claimAnime} />;
    case "usine":
      return <GameUsine key={view.key} lang={lang} today={today} onExit={() => setView({ name: "explore" })} onNext={() => setView({ name: "atelier", key: Date.now() })} onClaim={claimAnime} />;
    case "atelier":
      return <GameAtelier key={view.key} lang={lang} today={today} onExit={() => setView({ name: "explore" })} onNext={() => setView({ name: "pont", key: Date.now() })} onClaim={claimAnime} />;
    case "categories":
      return <CategoriesTab categories={categories} lang={lang} state={state} onCategory={openCategory} onExtra={goExtra} />;
    case "dialogues":
      return (
        <DialogueList
          dialogues={dialogues}
          lang={lang}
          level={currentLevel(state)}
          progress={state.dialogues}
          onOpen={(d) => openDialogue(d, { name: "dialogues" })}
        />
      );
    case "grammar":
      return (
        <GrammarList
          lessons={allGrammarLessons()}
          verbTables={verbTables}
          lang={lang}
          level={currentLevel(state)}
          progress={state.grammar}
          onOpen={openLesson}
          onExtra={goExtra}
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
          onExtra={goExtra}
          onPickLevel={onPickLevel}
          accountCard={<AccountCard lang={lang} cloud={cloud} customName={state.customName} onCustomName={(name) => update((st) => ({ ...st, customName: name.slice(0, 40) }))} />}
          notificationsCard={<NotificationSettingsCard lang={lang} state={state} update={update} />}
          profileCard={
            <ProfilePicker
              lang={lang}
              initial={state.profile}
              onSave={(profile) => update((st) => withProfile(st, profile))}
            />
          }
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
          update={update}
          onLearn={() => setView({ name: "learn", id: cat.id, key: Date.now() })}
          onQuiz={() => setView({ name: "quiz", id: cat.id, key: Date.now() })}
          onMatch={() => setView({ name: "match", id: cat.id, key: Date.now() })}
          onDialogue={(d) => openDialogue(d, { name: "category", id: cat.id })}
          onBack={() => setView({ name: "categories" })}
          onToggleFavorite={(wordId) => update((st) => toggleFavorite(st, wordId))}
          onLesson={(step) => setView({ name: "catlesson", id: cat.id, step, key: Date.now() })}
        />
      );
    }
    case "catlesson": {
      const cat = categoryById.get(view.id)!;
      const dialogue = dialogues.find((d) => d.categoryId === cat.id);
      return (
        <CategoryLessonPlayer
          key={view.key}
          category={cat}
          step={view.step}
          dialogue={dialogue}
          lang={lang}
          onWord={(wordId, correct) => update((st) => {
            const w = wordById.get(wordId);
            return w ? withWordResult(st, w.id, correct) : st;
          })}
          onExit={() => setView({ name: "category", id: cat.id })}
          onFinish={(pct) => {
            recordSkillPct("vocabulaire", pct, 8);
            update((st) => withStreakTouch(withXp(withCategoryLesson(st, `${cat.id}-l${view.step}`, pct), Math.max(5, Math.round(pct / 4)), today), today));
          }}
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
          words={sortByLevel(cat.words, wordLevel, currentLevel(state)).slice(0, 24)}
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
          <Heading className="mb-4" title={t(lang, "daily")} />
          <QuizSession
            key={view.key}
            questions={quizQuestions}
            lang={lang}
            color="rgb(var(--ink))"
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
          <Empty title={t(lang, "nothingReview")}
            action={(
              <Btn variant="secondary" onClick={() => setView({ name: "categories" })}>
                {t(lang, "categories")}
              </Btn>
            )} />
        );
      }
      return (
        <div>
          <Heading className="mb-4" title={t(lang, "review")} />
          <QuizSession
            key={view.key}
            questions={quizQuestions}
            lang={lang}
            color="rgb(var(--ink))"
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
          onFinish={({ pct, xp }) => { recordSkillPct("conversation", pct);
            finishWith((s) => ({ ...withDialogue(enroll(s, dialogue.keyPhrases.map((kp, i) => ({ id: `phrase:dlg:${dialogue.id}:${i}`, kind: "phrase" as const, front: kp.fr, back: kp.english, backDarija: kp.darija, source: dialogue.titleFr }))), dialogue.id, pct),
              learnedLog: [...s.learnedLog, { day: today, label: dialogue.titleFr, at: Date.now() }] }), xp, view.back); }}
        />
      );
    }
    case "lesson": {
      const lesson = allGrammarLessons().find((l) => l.id === view.id) ?? grammarLessons[0];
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
        <StreetSection
          key={view.key}
          initialTarget={view.streetTarget}
          lang={lang}
          state={state}
          update={update}
          onExit={() => setView({ name: "explore" })}
          onMistake={(m) => recordMistake(m.prompt, m.yourAnswer, m.correct, "oral")}
        />
      );
    case "pronunciation":
      return (
        <PronunciationSection
          key={view.key}
          lang={lang}
          onOpenReading={() => setView({ name: "reading", key: Date.now() })}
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
        <SeasonsHub
          lang={lang}
          state={state}
          onOpenChapter={(chapterId) => setView({ name: "chapter", id: chapterId, key: Date.now() })}
          onOpenOldStory={(storyId) => setView({ name: "story", id: storyId, key: Date.now() })}
          onProfile={(profile) => update((st) => withProfile(st, profile))}
          onExit={() => setView({ name: "home" })}
          onOpenAna={() => setView({ name: "ana", key: Date.now() })}
          onOpenStoryMode={() => setView({ name: "scroll", key: Date.now(), mode: "story" })}
        />
      );
    case "ana":
      return (
        <SpeakingHub
          key={view.key}
          lang={lang}
          state={state}
          update={update}
          onOpenScript={(id) => setView({ name: "script", id, key: Date.now() })}
          onExit={() => setView({ name: "stories", key: Date.now() })}
        />
      );
    case "entretien":
      return (
        <EntretienHub
          key={view.key}
          lang={lang}
          state={state}
          update={update}
          onExit={() => setView({ name: "explore" })}
        />
      );
    case "admin":
      return (
        <AdminDashboard
          key={view.key}
          lang={lang}
          cloud={cloud}
          onExit={() => setView({ name: "explore" })}
        />
      );
    case "dictionary":
      return (
        <DictionarySection
          key={view.key}
          lang={lang}
          state={state}
          update={update}
          onExit={() => setView({ name: "explore" })}
        />
      );
    case "script":
      return (
        <ScriptPlayer
          key={view.key}
          scriptId={view.id}
          lang={lang}
          state={state}
          update={update}
          onExit={() => setView({ name: "ana", key: Date.now() })}
        />
      );
    case "chapter":
      return (
        <ChapterPlayer
          key={view.key}
          chapterId={view.id}
          lang={lang}
          state={state}
          update={update}
          favoritePhrases={state.favoritePhrases}
          onTogglePhrase={(fr) => update((st) => toggleFavoritePhrase(st, fr))}
          onVocabResult={(key, correct) => update((st) => withSeasonVocabResult(st, key, correct))}
          onMistake={(m) => recordMistake(m.prompt, m.yourAnswer, m.correct, "conversation")}
          onOpenView={(name) => goExtra(name)}
          onOpenScript={(id) => setView({ name: "script", id, key: Date.now() })}
          onExit={() => setView({ name: "stories", key: Date.now() })}
          onFinish={({ pct, xp }) => {
            recordSkillPct("lecture", pct, 6);
            recordSkillPct("conversation", pct, 6);
            finishWith((st) => {
              const found = chapterById(view.id);
              const enrolled = found ? enroll(st, [
                ...found.chapter.keyPhrases.map((kp, i) => ({ id: `phrase:${view.id}:kp${i}`, kind: "phrase" as const, front: kp.fr, back: kp.english, backDarija: kp.darija, source: found.chapter.titleFr })),
                ...found.chapter.vocab.map((v) => ({ id: `phrase:${view.id}:${v.fr.toLowerCase()}`, kind: "phrase" as const, front: v.fr, back: v.english, backDarija: v.darija, backFr: v.defFr, source: found.chapter.titleFr })),
              ]) : st;
              return { ...withSeasonChapter(enrolled, view.id, pct),
                lastActivity: enrolled.lastActivity ? { ...enrolled.lastActivity, done: true } : null,
                learnedLog: [...enrolled.learnedLog, { day: today, label: found?.chapter.titleFr ?? view.id, at: Date.now() }] };
            }, xp, { name: "home" });
          }}
        />
      );
    case "story": {
      const story = stories.find((x) => x.id === view.id)!;
      return (
        <StoryPlayer
          key={view.key}
          story={story}
          lang={lang}
          state={state}
          update={update}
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
          onFinish={({ correct, total }) => {
            const pct = total ? correct / total : 0;
            const unlock = pct < 0.35 ? 1 : pct < 0.6 ? 6 : pct < 0.8 ? 12 : 18;
            finishWith(
              (s) => ({ ...withLevel(s, placementLevel(correct, total)), placementDone: true, unlockedUpTo: Math.max(s.unlockedUpTo ?? 1, unlock), sessionsDone: s.sessionsDone + 1 }),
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
    case "verbs":
      return (
        <VerbMaster
          key={view.key}
          lang={lang}
          level={currentLevel(state)}
          progress={state.verbProgress ?? {}}
          mistakes={state.mistakes}
          onVerbResult={(verbId, correct) => update((st) => withVerbResult(st, verbId, correct))}
          top30PlanStart={state.top30PlanStart ?? null}
          top30DaysDone={state.top30DaysDone ?? {}}
          todayKey={today}
          onTop30PlanStart={(day) => update((st) => withTop30PlanStart(st, day))}
          onTop30DayDone={(planDay, day) => update((st) => withTop30DayDone(st, planDay, day))}
          appXp={state.xp}
          appStreakDays={currentStreak(state, today)}
          onTop30Xp={(xp) => update((st) => withStreakTouch(withXp(st, xp, today), today))}
          dictionaryState={state}
          onDictionaryUpdate={update}
          onExit={() => setView({ name: "grammar" })}
          onMistake={(m) => recordMistake(m.prompt, m.yourAnswer, m.correct, "grammaire")}
          onFinish={({ pct, xp }) => { recordSkillPct("grammaire", pct, 12); finishWith((st) => withActivity(st, "verb-master", pct), xp, { name: "verbs", key: Date.now() }); }}
        />
      );
    case "adjectives":
      return (
        <AdjectiveMaster
          key={view.key}
          lang={lang}
          progress={state.adjectiveProgress ?? {}}
          onAdjectiveResult={(id, correct) => update((st) => withAdjectiveResult(st, id, correct))}
          dictionaryState={state}
          onDictionaryUpdate={update}
          onExit={() => setView({ name: "grammar" })}
          onMistake={(m) => recordMistake(m.prompt, m.yourAnswer, m.correct, "grammaire")}
          onFinish={({ pct, xp }) => { recordSkillPct("grammaire", pct, 12); finishWith((st) => withActivity(st, "adjective-master", pct), xp, { name: "adjectives", key: Date.now() }); }}
        />
      );
    case "reading":
    case "decoder":
      return (
        <ReadingSection
          key={view.key}
          lang={lang}
          state={state}
          initialMode={view.name === "decoder" ? "universal" : "hub"}
          onDecoderHistory={(entry) => update((st) => withDecoderHistory(st, entry))}
          onOpenPronunciation={() => setView({ name: "pronunciation", key: Date.now() })}
          onExit={() => setView({ name: "home" })}
          onToggleFavorite={(id) => update((st) => toggleFavoriteReading(st, id))}
          onReadingResult={(id, correct) => update((st) => withReadingResult(st, id, correct))}
          onMistake={(m) => recordMistake(m.prompt, m.yourAnswer, m.correct, "lecture")}
          onFinishUnit={(unitId, { pct, xp }) => { recordSkillPct("lecture", pct, 10); finishWith((st) => withReadingUnit(st, unitId, pct), xp, { name: "reading", key: Date.now() }); }}
          onFinishText={(textId, { pct, xp, wpm }) => { recordSkillPct("lecture", pct, 5); finishWith((st) => withReadingText(st, textId, pct, wpm ?? 0), xp, { name: "reading", key: Date.now() }); }}
          onFinishGame={(activityId, { pct, xp }) => { recordSkillPct("lecture", pct, 8); finishWith((st) => withActivity(st, activityId, pct), xp, { name: "reading", key: Date.now() }); }}
        />
      );
    case "darija":
      return (
        <DarijaSection
          key={view.key}
          lang={lang}
          state={state}
          update={update}
          onXp={(xp) => update((s) => withStreakTouch(withXp(s, xp, today), today))}
        />
      );
    case "scroll":
      return (
        <ScrollFeed
          key={view.key}
          lang={lang}
          state={state}
          today={today}
          update={update}
          initialFilter={view.mode === "story" ? "story" : view.mode === "ana" ? "ana" : "all"}
          onExit={() => setView({ name: "home" })}
          onVerbResult={(verbId, correct) => update((st) => withVerbResult(st, verbId, correct))}
          onAdjectiveResult={(id, correct) => update((st) => withAdjectiveResult(st, id, correct))}
          onWordResult={recordWord}
          onReadingResult={(id, correct) => update((st) => withReadingResult(st, id, correct))}
          onMistake={recordMistake}
          onSkill={(skill, correct) => update((st) => withSkillResult(st, skill, correct ? 1 : 0, 1))}
          onEarnXp={(xp) => update((st) => withStreakTouch(withXp(st, xp, today), today))}
        />
      );
    case "games":
      return (
        <GamesHub
          key={view.key}
          lang={lang}
          state={state}
          today={today}
          update={update}
          onExit={() => setView({ name: "home" })}
          onWordResult={recordWord}
          onVerbResult={(id, c) => update((st) => withVerbResult(st, id, c))}
          onAdjectiveResult={(id, c) => update((st) => withAdjectiveResult(st, id, c))}
          onMistake={recordMistake}
          onSkill={(skill, correct) => update((st) => withSkillResult(st, skill, correct ? 1 : 0, 1))}
          onEarnXp={(xp) => update((st) => withStreakTouch(withXp(st, xp, today), today))}
          onOpenCategories={() => setView({ name: "categories" })}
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
          onOpenMethods={() => setView({ name: "methods", key: Date.now() })}
        />
      );
  }
}

// keep tree-shaken helpers referenced for clarity
void sample;
