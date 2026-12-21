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
  unlockedAchievements,
  weakWordIds,
  wordsMasteredCount,
  wordsSeenCount,
  xpForLevel,
} from "../lib/storage";
import { meaningOf, normalizeFr } from "../lib/evaluate";
import { darijaAr, pick as L, t } from "../lib/i18n";
import { dialogueIntroFr } from "../data/dialogue-fr";
import { seasons } from "../data/seasons";
import { PATHS } from "../data/seasons-types";
import { seasonProgress } from "../lib/seasons-logic";
import { Btn, Card, CountPill, Empty, Figure, Heading, Meta, Panel, PanelTitle, Pill, Progress, Row, Stars } from "./ui";
import { GuidedProgress } from "./Guided";
import { LevelBadge, LevelEmpty } from "./LevelPicker";
import { LEVEL_META, currentLevel, sortByLevel, wordLevel, type LearnerLevel } from "../lib/level";
import { EXPLORE_GROUPS } from "../lib/ux";
import { categoryLessons } from "../data/lessons-expand";
import { AddToDictionaryButton } from "./Dictionary";
import { stripArticle } from "../lib/evaluate";

export function categorySeen(state: ProgressState, cat: Category): number {
  return cat.words.filter((w) => (state.words[w.id]?.seen ?? 0) > 0).length;
}
export function categoryMastered(state: ProgressState, cat: Category): number {
  return cat.words.filter((w) => (state.words[w.id]?.box ?? 0) >= 4).length;
}

function catTitle(cat: Category, lang: HelpLang): string {
  return lang === "darija" ? darijaAr(cat.titleDarija) : lang === "francais" ? cat.titleFr : cat.titleEn;
}



/* ---------------- explore: grouped rows, title + count only ---------------- */
export function HomeTab({
  lang,
  state,
  onExtra,
  onGoal,
  showAdmin = false,
}: {
  /** admin entry row in أدوات — only for the signed-in admin */
  showAdmin?: boolean;
  categories?: Category[];
  dialogues?: Dialogue[];
  lang: HelpLang;
  state: ProgressState;
  onCategory?: (c: Category) => void;
  onDaily?: () => void;
  onReview?: () => void;
  onDialogue?: (d: Dialogue) => void;
  onExtra: (name: string) => void;
  onGoal?: (xp: number | null) => void;
  onDismissInstall?: () => void;
  onMission?: (missionId: string, xp: number) => void;
}) {
  return (
    <div>
      <Heading title={L(lang, "اكتشف", "Explore", "Explorer")} />
      {!state.onboarded && onGoal && (
        <div className="mt-6">
          <p className="font-medium">{L(lang, "شحال بغيتي تتعلم كل نهار؟", "How much each day?", "Combien chaque jour ?")}</p>
          <div className="grid grid-cols-3 gap-2 mt-3">
            {([[5, 30], [10, 60], [20, 120]] as const).map(([min, xp]) => (
              <Btn key={min} variant="secondary" onClick={() => onGoal(xp)} className="min-h-[52px]">
                {min} min
              </Btn>
            ))}
          </div>
        </div>
      )}
      <div className="md:grid md:grid-cols-2 md:gap-x-14 md:items-start">{EXPLORE_GROUPS.map((group) => (
        <section key={group.id} className="mt-9" aria-label={group.title(lang)}>
          <h2 className="text-sm font-semibold text-muted">{group.title(lang)}</h2>
          <div className="mt-1 divide-y divide-line">
            {(group.id === "tools" && showAdmin
              ? [...group.entries, { view: "admin", title: (l: HelpLang) => L(l, "إدارة", "Admin", "Admin") }]
              : group.entries
            ).map((entry) => (
              <Row
                key={entry.view}
                onClick={() => onExtra(entry.view)}
                title={entry.title(lang)}
                trailing={(
                  <span className="flex items-center gap-2">
                    {entry.count && <Meta>{entry.count}</Meta>}
                    <span aria-hidden className="text-muted">›</span>
                  </span>
                )}
              />
            ))}
          </div>
        </section>
      ))}</div>
    </div>
  );
}

/* ---------------- categories + search ---------------- */

export function CategoriesTab({
  categories,
  lang,
  state,
  onCategory,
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
      <Heading title={L(lang, "كلمات", "Words", "Mots")} />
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
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t(lang, "searchWords")}
        className="mt-4 w-full min-h-[52px] rounded-[var(--r)] border border-line bg-surface2 px-4 py-3 text-ink outline-none focus:border-ink"
      />

      {q.length >= 2 ? (
        <Panel className="mt-4 mb-4" bodyClassName="divide-y divide-line">
          {results.length === 0 && (
            <Empty title={L(lang, "Ma l9ina walo.", "Nothing found.", "Rien trouvé.")}
              action={<Btn variant="secondary" onClick={() => setQuery("")}>{t(lang, "categories")}</Btn>} />
          )}
          {sortedResults.map((w) => {
            const cat = categories.find((c) => c.id === w.categoryId)!;
            return (
              <Row
                key={w.id}
                onClick={() => onCategory(cat)}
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
        <div className="mt-2 divide-y divide-line pb-4">
          {visibleCategories.map((cat) => {
            const seen = categorySeen(state, cat);
            return (
              <Row key={cat.id} onClick={() => onCategory(cat)}
                title={cat.titleFr}
                meta={`${seen}/${cat.words.length}`}
                trailing={<span aria-hidden className="text-muted">›</span>} />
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
  update,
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
  update?: (fn: (s: ProgressState) => ProgressState) => void;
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
          <div className="flex-1 min-w-0">
            <Heading title={category.titleFr} subtitle={catTitle(category, lang)} />
            <Stars n={stars} />
          </div>
          <CountPill>{category.words.length}</CountPill>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Figure value={`${seen}/${category.words.length}`} label={t(lang, "seen")} />
          <Meta className="truncate">{mastered} {t(lang, "mastered")}{best !== undefined && <> · {t(lang, "bestTime")} {best}s</>}</Meta>
        </div>
        <div className="mt-2"><Progress value={seen / category.words.length} /></div>
      </Panel>

      {onLesson && (
        <Panel className="mt-4" title={<>{L(lang, "Tri9 dyal doros", "Lesson path", "Parcours de leçons")}</>}
          count={`${categoryLessons(category.id).filter((l) => state.categoryLessons?.[l.id]?.done).length}/4`}>
          <div className="divide-y divide-line">
            {categoryLessons(category.id).map((l) => {
              const prog = state.categoryLessons?.[l.id];
              return (
                <Row
                  key={l.id}
                  onClick={() => onLesson(l.step)}
                  leading={<span className="w-8 h-8 rounded-full bg-surface2 flex items-center justify-center font-semibold text-sm shrink-0">{l.step}</span>}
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
          {t(lang, "learn")}
        </Btn>
        <Btn variant="secondary" onClick={onQuiz} className="px-2 py-4 flex-col gap-1">
          {t(lang, "quiz")}
        </Btn>
        <Btn variant="secondary" onClick={onMatch} className="px-2 py-4 flex-col gap-1">
          {t(lang, "match")}
        </Btn>
      </div>

      {dialogue && (
        <Card onClick={() => onDialogue(dialogue)} className="mt-3"
          title={<>{dialogue.titleFr}</>}
          meta={L(lang, dialogue.introDarija, dialogue.introEn, dialogueIntroFr[dialogue.id] ?? dialogue.introEn)} />
      )}

      <div className="flex items-center gap-2 mt-6 mb-3 flex-wrap">
        <PanelTitle className="flex-1" count={`${visibleWords.length}/${category.words.length}`}>
          {t(lang, "words")} · {level}
        </PanelTitle>
        <Btn variant="small" onClick={() => setShowAll(!showAll)}
          className={`min-h-[44px] ${showAll ? "bg-primary text-onPrimary" : ""}`}>
          {showAll ? L(lang, `Ghir ${level}`, `Only ${level}`, `Seulement ${level}`) : L(lang, "Chouf kolchi", "Show all levels", "Tous les niveaux")}
        </Btn>
      </div>
      {visibleWords.length === 0 && <LevelEmpty lang={lang} level={level} items={category.words} levelOf={wordLevel} what="kalemat" onShowAll={() => setShowAll(true)} />}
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
                      <span title="mastered">✓</span>
                    ) : wp && wp.seen > 0 ? (
                      <span className="text-sm text-muted">{"●".repeat(wp.box)}{"○".repeat(5 - wp.box)}</span>
                    ) : null}
                  </span>
                )}
              />
              {open && (
                <div className="mb-3 bg-surface2 rounded-lg px-3 py-2 anim-slide-up grid gap-1">
                  <span dir="rtl" lang="ar" className="block font-semibold">{darijaAr(w.darija)}</span>
                  <span className="block">{w.english}</span>
                  <span className="block text-ink2">{w.definitionFr}</span>
                  <span className="block font-medium italic">« {w.exampleFr} »</span>
                  {update && (
                    <div className="mt-1">
                      <AddToDictionaryButton
                        lang={lang} state={state} update={update}
                        input={{ fr: stripArticle(w.fr), pos: category.id === "verbes" ? "verbe" : category.id === "mots-utiles" ? "adjectif" : "nom", darija: darijaAr(w.darija), english: w.english, defFr: w.definitionFr, example: w.exampleFr, source: category.titleFr }}
                      />
                    </div>
                  )}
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
  accountCard,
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
  accountCard?: React.ReactNode;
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
        <Heading className="flex-1" title={<>{t(lang, "progress")}</>} />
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
          <Meta className="truncate justify-center">{t(lang, "seen")}</Meta>
        </Card>
        <Card className="text-center">
          <Figure className="justify-center">{wordsMasteredCount(state)}</Figure>
          <Meta className="truncate justify-center">{t(lang, "mastered")}</Meta>
        </Card>
        <Card className="text-center">
          <Figure className="justify-center">{accuracy(state)}%</Figure>
          <Meta className="truncate justify-center">{t(lang, "accuracy")}</Meta>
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
          <PanelTitle className="mt-7 mb-3">{L(lang, "Tri9i · profil", "My path · profile", "Mon parcours · profil")}</PanelTitle>
          {profileCard}
          <Panel className="mt-3" bodyClassName="divide-y divide-line">
            {seasons.map((season) => {
              const pr = seasonProgress(season, state);
              const path = PATHS.find((pp) => pp.id === season.path);
              return (
                <div key={season.id} className="py-2.5">
                  <Row className="py-0"
                    
                    title={<>{path ? L(lang, path.darija, path.english, path.fr) : season.titleFr}{state.profile?.path === season.path ? " ⭐" : ""}</>}
                    trailing={<CountPill>{pr.done}/{pr.total} · ⭐{pr.stars}</CountPill>} />
                  <div className="mt-1.5"><Progress value={pr.total ? pr.done / pr.total : 0} /></div>
                </div>
              );
            })}
          </Panel>
        </>
      )}

      {accountCard && (
        <>
          <PanelTitle className="mt-7 mb-3">{L(lang, "الحساب", "Account", "Compte")}</PanelTitle>
          {accountCard}
        </>
      )}

      {notificationsCard && (
        <>
          <PanelTitle className="mt-7 mb-3">{L(lang, "Notifications", "Notifications", "Notifications")}</PanelTitle>
          {notificationsCard}
        </>
      )}

      <PanelTitle className="mt-7 mb-3">{L(lang, "Labo des méthodes · analytics", "Methods Lab · analytics", "Labo des méthodes · tes résultats")}</PanelTitle>
      <Panel>
        <div className="grid gap-3">
          {SKILLS.map((skill: Skill) => {
            const acc = skillAccuracy(state, skill);
            const answered = state.skillStats?.[skill]?.answered ?? 0;
            const label = {
              vocabulaire: L(lang, "Vocabulaire", "Vocabulary", "Vocabulaire"),
              grammaire: L(lang, "Grammaire", "Grammar", "Grammaire"),
              oral: "Oral",
              conversation: L(lang, "Mohadata", "Conversation", "Conversation"),
              lecture: L(lang, "9raya", "Reading", "Lecture"),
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
            <Figure className="justify-center">{state.mistakes.length}</Figure>
            <Meta className="truncate justify-center">{L(lang, "aghlat msajla", "mistakes logged", "erreurs notées")}</Meta>
          </Card>
          <Card flat>
            <Figure className="justify-center">
              {state.calibration ? `${state.calibration.sureRight + state.calibration.unsureRight}/${state.calibration.sureRight + state.calibration.sureWrong + state.calibration.unsureRight + state.calibration.unsureWrong}` : "—"}
            </Figure>
            <Meta className="truncate justify-center">
              {lang === "darija" ? "calibration" : "calibration"}
              {state.calibration && state.calibration.sureWrong > 0 ? ` · ${state.calibration.sureWrong}` : ""}
            </Meta>
          </Card>
        </div>
        {onExtra && (
          <Btn variant="secondary" className="w-full mt-4" onClick={() => onExtra("lab")}>
            {L(lang, "Dkhol l Labo des méthodes", "Open the Methods Lab", "Ouvrir le Labo des méthodes")}
          </Btn>
        )}
      </Panel>

      <PanelTitle className="mt-7 mb-3">{L(lang, "Apprendre à lire", "Learn to read", "Apprendre à lire")}</PanelTitle>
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
            {L(lang, "Kammel l9raya", "Continue reading", "Continuer la lecture")}
          </Btn>
        )}
      </Panel>

      <PanelTitle className="mt-7 mb-3">{t(lang, "achievements")} ({unlocked.size}/{achievements.length})</PanelTitle>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
        {achievements.map((a) => {
          const has = unlocked.has(a.id);
          return (
            <Card key={a.id} className={`text-center ${has ? "" : "opacity-45 grayscale"}`}>
              <div className="text-4xl" aria-hidden>{has ? a.emoji : "🔒"}</div>
              <div className="font-medium text-xs mt-1 leading-tight">{lang === "darija" ? darijaAr(a.darija) : a.english}</div>
              {has && <Pill tone="ok" className="mt-2">✓</Pill>}
            </Card>
          );
        })}
      </div>

      <PanelTitle className="mt-7 mb-3">{t(lang, "categories")}</PanelTitle>
      <Panel bodyClassName="divide-y divide-line">
        {categories.map((cat) => {
          const seen = categorySeen(state, cat);
          const mastered = categoryMastered(state, cat);
          return (
            <div key={cat.id} className="py-2.5">
              <Row className="py-0"
                
                title={cat.titleFr}
                trailing={(
                  <span className="flex items-center gap-2">
                    <Stars n={state.units[cat.id]?.stars ?? 0} size="text-sm" />
                    <CountPill>{seen}/{cat.words.length} · ✓{mastered}</CountPill>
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
          action={onExtra ? <Btn variant="secondary" onClick={() => onExtra("categories")}>{t(lang, "categories")}</Btn> : undefined} />
      ) : (
        <Panel bodyClassName="divide-y divide-line">
          {favoriteWords.map((w) => (
            <Row key={w.id} title={w.fr} meta={meaningOf(w, lang)}
              trailing={<Btn variant="icon" aria-label="Remove favorite" onClick={() => onToggleFavorite(w.id)}>⭐</Btn>} />
          ))}
        </Panel>
      )}

      <PanelTitle className="mt-7 mb-3">{L(lang, "Kalemat s3iba (weak)", "Weak words", "Mots difficiles")} ({weakWords.length})</PanelTitle>
      {weakWords.length === 0 ? (
        <Empty icon="🎉" title={L(lang, "Walo daba — mzyan! 🎉", "None right now — nice! 🎉", "Aucun pour le moment — bravo ! 🎉")} />
      ) : (
        <div className="flex flex-wrap gap-2">
          {weakWords.map((w) => (
            <Pill key={w.id} tone="error">{w.fr} · {meaningOf(w, lang)}</Pill>
          ))}
        </div>
      )}

      <PanelTitle className="mt-7 mb-3">{L(lang, "Backup dyal taqaddom", "Progress backup", "Sauvegarde de tes progrès")}</PanelTitle>
      <Panel>
        <p className="text-ink2 text-sm">
          {L(lang, "Copier had lcode w khallih 3ndek. Ila bdelti telephone, collih hna bach yrje3 taqaddom dyalek.", "Copy this code and keep it safe. On a new phone, paste it here to restore your progress.", "Copie ce code et garde-le. Sur un nouveau téléphone, colle-le ici pour retrouver tes progrès.")}
        </p>
        <div className="flex gap-2 mt-3">
          <Btn variant="secondary" className="flex-1"
            onClick={async () => {
              try { await navigator.clipboard.writeText(exportProgress(state)); setCopied(true); } catch { setImportCode(exportProgress(state)); }
            }}>
            {copied ? "✓ Copié!" : `${L(lang, "Copier lcode", "Copy my code", "Copier mon code")}`}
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
          {L(lang, "Importer", "Import", "Importer")}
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
