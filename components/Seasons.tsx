"use client";

/**
 * 🎬 Real-life story seasons + personalization.
 * Connected chapters (emploi, restaurant, hôtel, retail, logistique,
 * étudiant/vie quotidienne) with decisions, typed roleplay, clickable
 * translations, 4-tense highlights, formal↔oral dialogue and TEXT
 * shadowing. Honest limit shown in UI: no native audio model — Adam
 * reads aloud himself; roleplay checking is keyword/structure based.
 */
import { chapterChallengeLevel, chapterLevel, currentLevel, difficultyFor } from "../lib/level";
import { useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import { pick as L, t } from "../lib/i18n";
import { normalizeFr } from "../lib/evaluate";
import { lookupWord, type LookupResult } from "../lib/lookup";
import { decodeWord } from "../lib/decoder";
import { checkRoleplay, orderSeasons, seasonProgress, tenseSpotterQuestions } from "../lib/seasons-logic";
import { seasons, chapterById } from "../data/seasons";
import { stories } from "../data/stories";
import {
  GOALS, PATHS, TENSE_META,
  type GoalId, type LearnerLevel, type PathId, type TenseId,
} from "../data/seasons-types";
import { starsForScore, type LearnerProfile, type ProgressState } from "../lib/storage";
import { Btn, Card, Confetti, Field, Heading, Meta, Panel, PanelTitle, Pill, Progress, Row, Segmented, Stars } from "./ui";
import { Modal } from "./Modal";

type Finish = (r: { pct: number; xp: number }) => void;

/* ---------------- profile picker (onboarding + settings) ---------------- */

export function ProfilePicker({
  lang,
  initial,
  onSave,
  onSkip,
}: {
  lang: HelpLang;
  initial: LearnerProfile | null;
  onSave: (p: LearnerProfile) => void;
  onSkip?: () => void;
}) {
  const [path, setPath] = useState<PathId>(initial?.path ?? "emploi");
  const [level, setLevel] = useState<LearnerLevel>(initial?.level ?? "A1");
  const [goals, setGoals] = useState<GoalId[]>(initial?.goals ?? ["travail"]);
  const toggleGoal = (g: GoalId) =>
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  const chip = (active: boolean) =>
    ` rounded-2xl px-3 py-2.5 min-h-[48px] font-semibold text-sm sm:text-base text-left break-words ${
      active ? "bg-primary text-onPrimary" : "bg-surface text-ink border border-line"
    }`;
  return (
    <Panel>
      <PanelTitle>🧭 {L(lang, "Khtar tri9ek", "Choose your path", "Choisis ton parcours")}</PanelTitle>
      <p className="font-semibold text-muted text-sm mt-1">
        {L(lang,
          "Profession + niveau + objectifs — l'app ghadi t9addem lik les histoires li kaynfa3ouk kter.",
          "Profession + level + goals — the app puts the stories you need most first.",
          "Profession + niveau + objectifs : l'app met d'abord les histoires utiles pour toi.")}
      </p>
      <Field label={L(lang, "Profession / tri9", "Profession / path", "Profession / parcours")}>
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2">
        {PATHS.map((p) => (
          <button key={p.id} type="button" aria-pressed={path === p.id} onClick={() => setPath(p.id)} className={chip(path === p.id)}>
            {p.emoji} {L(lang, p.darija, p.english, p.fr)}
          </button>
        ))}
      </div>
      </Field>
      <Field label={L(lang, "Niveau dyalek", "Your level", "Ton niveau")}>
        <Segmented options={(["A1", "A2", "B1", "B2"] as LearnerLevel[]).map((lv) => ({ value: lv, label: lv }))} value={level} onChange={(v) => setLevel(v as LearnerLevel)} />
      </Field>
      <p className="font-semibold text-muted text-xs mt-1.5">
        {L(lang,
          "Lcontenu l'asasi A1–A2; B1/B2 3ndhom lignes w questions zaydin f koul chapitre (machu cours B2 kamel).",
          "Core content is A1–A2; B1/B2 get extension lines + challenge questions in each chapter (not a full B2 course).",
          "Le contenu principal est A1–A2 ; B1/B2 ont des lignes et questions en plus dans chaque chapitre (pas un cours B2 complet).")}
      </p>
      <Field label={L(lang, "Objectifs", "Goals", "Objectifs")}>
      <div className="flex flex-wrap gap-2">
        {GOALS.map((g) => (
          <button key={g.id} type="button" aria-pressed={goals.includes(g.id)} onClick={() => toggleGoal(g.id)} className={chip(goals.includes(g.id))}>
            {g.emoji} {L(lang, g.darija, g.english, g.fr)}
          </button>
        ))}
      </div>
      </Field>
      <Btn variant="primary"
        className="mt-5 w-full"
        onClick={() =>
          onSave({ path, level, goals, gloss: level === "A1" || level === "A2" ? "full" : "light", setAt: Date.now() })
        }
      >
        ✓ {L(lang, "Sajjel tri9i", "Save my path", "Enregistrer mon parcours")}
      </Btn>
      {onSkip && (
        <Btn variant="link" onClick={onSkip} className="mt-2 w-full">
          {L(lang, "Tkhata daba", "Skip for now", "Plus tard")}
        </Btn>
      )}
    </Panel>
  );
}

/* ---------------- hub ---------------- */

export function SeasonsHub({
  lang,
  state,
  onOpenChapter,
  onOpenOldStory,
  onProfile,
  onExit,
  onOpenAna,
  onOpenStoryMode,
}: {
  lang: HelpLang;
  state: ProgressState;
  onOpenChapter: (chapterId: string) => void;
  onOpenOldStory: (storyId: string) => void;
  onProfile: (p: LearnerProfile | null) => void;
  onExit: () => void;
  onOpenAna?: () => void;
  onOpenStoryMode?: () => void;
}) {
  const [showPicker, setShowPicker] = useState(!state.profile);
  const [openSeason, setOpenSeason] = useState<string | null>(null);
  const [showAllLevels, setShowAllLevels] = useState(false);
  const lvl = currentLevel(state);
  const chapterVisible = (ch: (typeof seasons)[number]["chapters"][number]) =>
    showAllLevels || chapterLevel(ch) === lvl || chapterChallengeLevel(ch) === lvl;
  const visibleChapterCount = seasons.flatMap((s) => s.chapters).filter(chapterVisible).length;
  const ordered = useMemo(() => orderSeasons(seasons, state.profile ?? null), [state.profile]);
  const profilePath = PATHS.find((p) => p.id === state.profile?.path);

  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {t(lang, "home")}</Btn>
      <Heading title={`🎬 ${L(lang, "Histoires dyal hyat b sah", "Real-life story seasons", "Histoires de la vraie vie")}`} />
      <p className="font-semibold text-muted mt-1">
        {L(lang,
          "Saisons mrabtin: CV → appel → entretien → khedma → mochkil → hall. Khtar, jawb b français, w t3allem lfrançais dyal zen9a w lkhedma — machu français académique.",
          "Connected seasons: CV → call → interview → first day → problem → solution. Decide, reply in French, learn the French of the street and the workplace — not academic French.",
          "Des saisons connectées : CV → appel → entretien → premier jour → problème → solution. Décide, réponds en français, apprends le français de la rue et du travail — pas le français académique.")}
      </p>

      {onOpenStoryMode && (
        <Card
          onClick={onOpenStoryMode}
          className="mt-4"
          icon={<span className="text-4xl">📖</span>}
          title={L(lang, "📖 Histoires — 9ra w swipe f Scroll", "📖 Stories — read & swipe in Scroll", "📖 Histoires — lis et swipe dans Scroll")}
          meta={L(lang,
            state.scrollEpisode && !state.scrollEpisode.completedAt
              ? `Kammel l'histoire dyalek mn scène ${state.scrollEpisode.cardIndex + 1} — 9ra, swipe, w l'histoire jaya moraha. Bla quiz, bla blocage.`
              : "Histoires ma kayssaliwch: scène b scène, chat, appel, panneau, décisions khfifa — 9ra bla ma tmel.",
            state.scrollEpisode && !state.scrollEpisode.completedAt
              ? `Resume your story at scene ${state.scrollEpisode.cardIndex + 1} — read, swipe, next story right after. No quiz, no blocking.`
              : "Stories that never end: scene by scene, chat, call, sign, light choices — read without getting bored.",
            state.scrollEpisode && !state.scrollEpisode.completedAt
              ? `Reprends ton histoire à la scène ${state.scrollEpisode.cardIndex + 1} — lis, swipe, la suivante juste après. Sans quiz, sans blocage.`
              : "Des histoires sans fin : scène par scène, chat, appel, panneau, petits choix — lis sans t'ennuyer.")}
          pill={<Pill tone="accent">📱 📖</Pill>}
        />
      )}

      {onOpenAna && (
        <Card
          onClick={onOpenAna}
          className="mt-4"
          icon={<span className="text-4xl">🗣️</span>}
          title={L(lang, "Ana li kandwi — jawabatek nta", "I am the one speaking — your answers", "C'est moi qui parle — tes réponses")}
          meta={L(lang,
            "Appel recruteur, entretien, khedma: scripts b soutek nta bach t7afdhom w t39al 3lihom.",
            "Recruiter call, interview, work: scripts in YOUR voice to memorize.",
            "Appel recruteur, entretien, travail : des scripts avec TA voix, à mémoriser.")}
          pill={<Pill tone="accent">📞 🤝</Pill>}
        />
      )}

      {showPicker ? (
        <div className="mt-4">
          <ProfilePicker
            lang={lang}
            initial={state.profile ?? null}
            onSave={(p) => { onProfile(p); setShowPicker(false); }}
            onSkip={state.profile ? () => setShowPicker(false) : () => setShowPicker(false)}
          />
        </div>
      ) : (
        state.profile && (
          <Row className="mt-4 bg-surface2 rounded-2xl p-4 flex items-center gap-3">
            <span className="text-3xl" aria-hidden>{profilePath?.emoji}</span>
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">
                {L(lang, profilePath?.darija ?? "", profilePath?.english ?? "", profilePath?.fr ?? "")} · {state.profile.level}
              </div>
              <div className="font-semibold text-muted text-sm truncate">
                {state.profile.goals.map((g) => GOALS.find((x) => x.id === g)?.emoji).join(" ")}
              </div>
            </div>
            <Btn variant="secondary" onClick={() => setShowPicker(true)} className="shrink-0">
              ✏️ {L(lang, "Bdel", "Change", "Changer")}
            </Btn>
          </Row>
        )
      )}

      <div className="flex items-center gap-2 mt-4 flex-wrap">
        <Pill>{lvl}</Pill>
        <Meta className="flex-1">{visibleChapterCount} {L(lang, "chapitres", "chapters", "chapitres")}{lvl === "B1" || lvl === "B2" ? L(lang, " (challenge B)", " (B challenge)", " (défi B)") : ""}</Meta>
        <Btn variant={showAllLevels ? "primary" : "secondary"} onClick={() => setShowAllLevels(!showAllLevels)}>
          {showAllLevels ? L(lang, `Ghir ${lvl}`, `Only ${lvl}`, `Seulement ${lvl}`) : L(lang, "Chouf kolchi", "Show all levels", "Tous les niveaux")}
        </Btn>
      </div>
      <div className="grid gap-3 mt-5">
        {ordered.map((season) => {
          const prog = seasonProgress(season, state);
          const open = openSeason === season.id;
          return (
            <Panel key={season.id} className="overflow-hidden">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenSeason(open ? null : season.id)}
                className="w-full text-left p-4 flex items-center gap-4 min-w-0"
                style={{ borderLeft: `2px solid ${season.color}` }}
              >
                <span className="text-5xl shrink-0" aria-hidden>{season.emoji}</span>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-lg leading-tight break-words">
                    {season.titleFr}
                    {state.profile?.path === season.path && (
                      <Pill>⭐ {L(lang, "Tri9ek", "Your path", "Ton parcours")}</Pill>
                    )}
                  </span>
                  <span className="block font-semibold text-muted text-sm truncate">
                    {L(lang, season.titleDarija, season.titleEn, season.characters.join(" · "))}
                  </span>
                  <span className="block mt-2"><Progress value={prog.total ? prog.done / prog.total : 0} /></span>
                  <span className="block font-semibold text-muted text-xs mt-1">
                    {prog.done}/{prog.total} {L(lang, "chapitres", "chapters", "chapitres")} · ⭐ {prog.stars}
                  </span>
                </span>
                <span className="text-2xl shrink-0" aria-hidden>{open ? "▾" : "▶️"}</span>
              </button>
              {open && (
                <div className="px-3 pb-3 grid gap-2">
                  {season.chapters.filter(chapterVisible).map((ch) => {
                    const p = state.seasonChapters?.[ch.id];
                    return (
                      <Row
                        key={ch.id}
                        onClick={() => onOpenChapter(ch.id)}
                        className="text-left bg-surface2 rounded-2xl px-4 py-3 flex items-center gap-3 min-w-0"
                        >
                        <span className="text-3xl shrink-0" aria-hidden>{ch.emoji}</span>
                        <span className="flex-1 min-w-0">
                          <span className="block font-semibold leading-tight break-words">{ch.n}. {ch.titleFr}{" "}
                              <Pill>{chapterLevel(ch)}</Pill>
                              <Pill>🚀 {chapterChallengeLevel(ch)}</Pill>
                            </span>
                          <span className="block font-semibold text-muted text-sm truncate">
                            {L(lang, ch.titleDarija, ch.titleEn, ch.scene.francais)}
                          </span>
                        </span>
                        {p?.done ? <Stars n={p.stars ?? starsForScore(p.best)} size="text-base" /> : <span aria-hidden>▶️</span>}
                      </Row>
                    );
                  })}
                </div>
              )}
            </Panel>
          );
        })}

        {/* Season 1: the original 12 stories (A1/A2 core) */}
        {(showAllLevels || lvl === "A1" || lvl === "A2") && (
        <Panel className="overflow-hidden">
          <button
            type="button"
            aria-expanded={openSeason === "saison-1"}
            onClick={() => setOpenSeason(openSeason === "saison-1" ? null : "saison-1")}
            className="w-full text-left p-4 flex items-center gap-4 min-w-0"
          >
            <span className="text-5xl shrink-0" aria-hidden>🦊</span>
            <span className="flex-1 min-w-0">
              <span className="block font-semibold text-lg leading-tight">
                {L(lang, "Saison 1 — Adam f Paris (histoires fictives)", "Season 1 — Adam in Paris (fictional stories)", "Saison 1 — Adam à Paris (histoires fictives)")}
              </span>
              <span className="block font-semibold text-muted text-sm truncate">
                {L(lang, "12 histoires: khedma, banka, sakan, shab… w Lina!", "12 stories: work, bank, housing, friends… and Lina!", "12 histoires : travail, banque, logement, amis… et Lina !")}
              </span>
              <span className="block font-semibold text-muted text-xs mt-1">
                {stories.filter((s) => state.stories[s.id]?.done).length}/12 {L(lang, "tsalaw", "done", "terminées")}
              </span>
            </span>
            <span className="text-2xl shrink-0" aria-hidden>{openSeason === "saison-1" ? "▾" : "▶️"}</span>
          </button>
          {openSeason === "saison-1" && (
            <div className="px-3 pb-3 grid gap-2">
              {stories.map((s, i) => {
                const p = state.stories[s.id];
                return (
                  <Row
                    key={s.id}
                    onClick={() => onOpenOldStory(s.id)}
                    className="text-left bg-surface2 rounded-2xl px-4 py-3 flex items-center gap-3 min-w-0"
                    >
                    <span className="text-3xl shrink-0" aria-hidden>{s.emoji}</span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-semibold leading-tight break-words">{i + 1}. {s.titleFr}</span>
                      <span className="block font-semibold text-muted text-sm truncate">{L(lang, s.titleDarija, s.titleEn, "Histoire en français facile")}</span>
                    </span>
                    {p?.done ? <Stars n={starsForScore(p.best)} size="text-base" /> : <span aria-hidden>▶️</span>}
                  </Row>
                );
              })}
            </div>
          )}
        </Panel>
        )}
      </div>
    </div>
  );
}

/* ---------------- clickable word sheet ---------------- */

function WordSheet({ result, lang, onClose }: { result: LookupResult; lang: HelpLang; onClose: () => void }) {
  const d = result.decode;
  // Portaled Modal (transparent backdrop: the chapter stays readable
  // behind it, tap outside / Esc / ✕ closes). Portaling also escapes
  // any filtered/transformed ancestor in the chapter player.
  return (
    <Modal
      label={result.title}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
      surfaceClassName="bg-primary text-onPrimary"
      backdropClassName="bg-transparent"
      title={
        <span className="block min-w-0">
          <span className="font-semibold text-2xl break-words">{result.title}</span>
          <span className="ml-2 text-xs font-semibold bg-onPrimary/20 text-onPrimary rounded-full px-2 py-0.5">{result.pos}</span>
          {result.detail && <span className="block font-semibold text-onPrimary/85 text-sm mt-0.5 break-words">{result.detail}</span>}
        </span>
      }
    >
        <div className="grid gap-1 font-semibold">
          <div>🇬🇧 {result.english}</div>
          <div>🇲🇦 {result.darija}</div>
          <div>🇫🇷 {result.defFr}</div>
          {result.example && <div className="text-onPrimary/80 italic">« {result.example} »</div>}
        </div>
        <div className="mt-3 bg-onPrimary/10 rounded-2xl px-3 py-2">
          <span className="font-semibold">🔍 {L(lang, "Kifach kat9ra", "How to read it", "Comment le lire")} : </span>
          <span className="font-semibold text-lg">
            {d.chunks.map((c, i) => (
              <span key={i} className={c.silent ? "opacity-40 line-through" : c.nasal ? "underline decoration-wavy underline-offset-4" : ""}>
                {c.text}{i < d.chunks.length - 1 ? "·" : ""}
              </span>
            ))}
          </span>
          <span className="font-semibold text-onPrimary/85"> [{d.ipa}] · {d.syllables.join("-")}</span>
        </div>
    </Modal>
  );
}

/* ---------------- chapter player ---------------- */

type Phase = "read" | "dialogue" | "decisions" | "roleplay" | "shadow" | "vocab" | "tense" | "quiz" | "done";
const PHASES: Phase[] = ["read", "dialogue", "decisions", "roleplay", "shadow", "vocab", "tense", "quiz", "done"];

export function ChapterPlayer({
  chapterId,
  lang,
  state,
  favoritePhrases,
  onTogglePhrase,
  onVocabResult,
  onMistake,
  onOpenView,
  onOpenScript,
  onFinish,
  onExit,
}: {
  chapterId: string;
  lang: HelpLang;
  state: ProgressState;
  favoritePhrases: string[];
  onTogglePhrase: (fr: string) => void;
  onVocabResult: (key: string, correct: boolean) => void;
  onMistake: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
  onOpenView: (name: string) => void;
  onOpenScript?: (scriptId: string) => void;
  onFinish: Finish;
  onExit: () => void;
}) {
  const found = chapterById(chapterId);
  const [phase, setPhase] = useState<Phase>("read");
  const [tapped, setTapped] = useState<LookupResult | null>(null);
  const [showTenses, setShowTenses] = useState(true);
  const [oral, setOral] = useState(false);
  const [decisionIdx, setDecisionIdx] = useState(0);
  const [decisionPick, setDecisionPick] = useState<number | null>(null);
  const [decisionGood, setDecisionGood] = useState(0);
  const [roleText, setRoleText] = useState("");
  const [roleResult, setRoleResult] = useState<ReturnType<typeof checkRoleplay> | null>(null);
  const [shadowStep, setShadowStep] = useState(0);
  const [shadowStart, setShadowStart] = useState<number | null>(null);
  const [shadowWpm, setShadowWpm] = useState<number | null>(null);
  const [shadowMarks, setShadowMarks] = useState(false);
  const [vocabIdx, setVocabIdx] = useState(0);
  const [vocabFlip, setVocabFlip] = useState(false);
  const [vocabKnown, setVocabKnown] = useState(0);
  const [vocabQuizIdx, setVocabQuizIdx] = useState<number | null>(null);
  const [vocabQuizPick, setVocabQuizPick] = useState<string | null>(null);
  const [vocabQuizCorrect, setVocabQuizCorrect] = useState(0);
  const [tenseIdx, setTenseIdx] = useState(0);
  const [tensePick, setTensePick] = useState<TenseId | null>(null);
  const [tenseCorrect, setTenseCorrect] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [qPick, setQPick] = useState<number | null>(null);
  const [qCorrect, setQCorrect] = useState(0);

  const tenseQs = useMemo(() => (found ? tenseSpotterQuestions(found.chapter, () => 0.42) : []), [found]);
  if (!found) return null;
  const { season, chapter: ch } = found;
  const level = currentLevel(state);
  const gloss = difficultyFor(level).gloss;
  const phaseIdx = PHASES.indexOf(phase);
  const next = () => setPhase(PHASES[Math.min(PHASES.length - 1, phaseIdx + 1)]);

  const vocabKey = (fr: string) => `${ch.id}:${normalizeFr(fr)}`;

  /* clickable + tense-highlighted paragraph renderer */
  const renderText = (text: string, key: string) => {
    const highlights = [
      ...ch.expressions.map((e) => ({ text: e.text, kind: "expr" as const })),
      ...(showTenses ? ch.tenses.map((tn) => ({ text: tn.form, kind: tn.tense })) : []),
    ].sort((a, b) => b.text.length - a.text.length);
    const pattern = highlights.length
      ? new RegExp(`(${highlights.map((h) => h.text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi")
      : null;
    const segments = pattern ? text.split(pattern) : [text];
    return (
      <p key={key} className="text-[17px] sm:text-lg leading-[1.8] font-medium break-words">
        {segments.map((seg, si) => {
          const hl = highlights.find((h) => h.text.toLowerCase() === seg.toLowerCase());
          if (hl) {
            const color = hl.kind === "expr" ? "#C2185B" : TENSE_META[hl.kind as TenseId].color;
            return (
              <button
                key={si}
                type="button"
                onClick={() => setTapped(lookupWord(seg, ch))}
                className="tense-hl font-semibold rounded-md px-0.5 underline decoration-2 underline-offset-4"
                style={{ backgroundColor: `${color}33`, textDecorationColor: color }}
              >
                {seg}
              </button>
            );
          }
          return seg.split(/(\s+)/).map((token, ti) => {
            if (!token.trim()) return <span key={`${si}-${ti}`}>{token}</span>;
            const isVocab = (gloss === "full" || gloss === "medium") && ch.vocab.some((v) => normalizeFr(v.fr).split(" ").pop() === normalizeFr(token));
            return (
              <button
                key={`${si}-${ti}`}
                type="button"
                onClick={() => setTapped(lookupWord(token, ch))}
                className={isVocab ? "font-semibold underline decoration-dotted decoration-sky2 decoration-2 underline-offset-4" : ""}
              >
                {token}
              </button>
            );
          });
        })}
      </p>
    );
  };

  const header = (
    <div>
      <Btn variant="link" onClick={onExit}>← {season.emoji} {season.titleFr}</Btn>
      <Panel className="mt-2">
        <span className="text-5xl" aria-hidden>{ch.emoji}</span><span aria-hidden className="ml-2 inline-block h-2 w-2 rounded-full align-middle" style={{ backgroundColor: season.color }} />
        <h2 className="font-semibold text-2xl sm:text-3xl mt-2 break-words">{ch.n}. {ch.titleFr}{" "}
          <Pill>{chapterLevel(ch)} · 🚀{chapterChallengeLevel(ch)}</Pill>
        </h2>
        <div className="font-semibold text-ink2">{L(lang, ch.titleDarija, ch.titleEn, ch.scene.francais)}</div>
        <Meta>{L(lang, ch.scene.darija, ch.scene.english, ch.scene.francais)}</Meta>
      </Panel>
      <div className="flex items-center gap-3 mt-4">
        <div className="flex-1"><Progress value={phaseIdx / (PHASES.length - 1)} /></div>
        <span className="font-semibold text-muted text-sm">{phaseIdx + 1}/{PHASES.length}</span>
      </div>
      {onOpenScript && (
        <Card
          onClick={() => onOpenScript(
            season.path === "emploi" ? (ch.n <= 2 ? "appel-recruteur" : "entretien-general")
            : season.path === "restaurant" ? "entretien-plongeur"
            : season.path === "hotel" ? "entretien-housekeeping"
            : season.path === "retail" ? "entretien-retail"
            : season.path === "logistique" ? "entretien-logistique"
            : "entretien-etudiant-dev",
          )}
          className="mt-3"
          icon={<span className="text-3xl">🗣️</span>}
          title={L(lang, "Ana li kandwi — t7afad jawabatek", "I speak — memorize your answers", "C'est moi qui parle — mémorise tes réponses")}
          meta={L(lang, "Script b soutek nta: appel, entretien, khedma.", "A script in your voice: call, interview, work.", "Un script avec ta voix : appel, entretien, travail.")}
        />
      )}
    </div>
  );

  const continueBtn = (label?: string) => (
    <Btn variant="primary" className="mt-6 w-full" onClick={next}>
      {label ?? `${t(lang, "continue")} →`}
    </Btn>
  );

  let body: React.ReactNode = null;

  if (phase === "read") {
    body = (
      <div>
        <div className="flex flex-wrap items-center gap-2 mt-4">
          <Btn variant={showTenses ? "primary" : "secondary"} onClick={() => setShowTenses(!showTenses)}>
            🎨 {L(lang, "Les 4 temps", "4 tenses", "Les 4 temps")}
          </Btn>
          {(Object.keys(TENSE_META) as TenseId[]).map((tn) => (
            <span key={tn} className="font-semibold text-xs rounded-full px-2 py-1" style={{ backgroundColor: `${TENSE_META[tn].color}33` }}>
              {TENSE_META[tn].emoji} {TENSE_META[tn].fr}
            </span>
          ))}
        </div>
        <p className="font-semibold text-muted text-sm mt-3">
          👆 {L(lang, "9iss ay kelma bach tchouf tarjama (EN + Darija + français facile).", "Tap ANY word for its translation (EN + Darija + easy French).", "Touche n'importe quel mot pour l'explication (EN + Darija + français facile).")}
        </p>
        <div className="bg-surface rounded-2xl p-4 sm:p-5 mt-2 space-y-4">
          {ch.paragraphs.map((p, i) => renderText(p, `p${i}`))}
        </div>
        <Panel className="mt-4">
          <PanelTitle>📐 {ch.grammar.title}</PanelTitle>
          <p className="font-semibold mt-1">{L(lang, ch.grammar.note.darija, ch.grammar.note.english, ch.grammar.note.francais)}</p>
          {ch.grammar.linkView && (
            <Btn variant="link" onClick={() => onOpenView(ch.grammar.linkView!)} className="mt-2">
              {L(lang, "Tamrin 3la hadi →", "Practise this →", "S'entraîner →")}
            </Btn>
          )}
        </Panel>
        {(level === "B1" || level === "B2") && (
          <Panel className="mt-3">
            <PanelTitle>🚀 {level} — {L(lang, "Défi principal dyal chapitre", "Main challenge of this chapter", "Défi principal du chapitre")}</PanelTitle>
            <p className="font-semibold mt-1 italic">« {ch.extension.line} »</p>
            <p className="font-semibold mt-2">1. {ch.extension.question}</p>
            <p className="font-semibold text-muted text-sm">{L(lang, ch.extension.answerHint.darija, ch.extension.answerHint.english, ch.extension.answerHint.francais)}</p>
            <p className="font-semibold mt-2">2. {L(lang, "3awed gol l'idée b kalimat okhrin (formel → oral wla l3aks).", "Reformulate the idea in other words (formal → spoken, or the reverse).", "Reformule l'idée avec d'autres mots (formel → oral, ou l'inverse).")}</p>
            <p className="font-semibold mt-1">3. {level === "B2"
              ? L(lang, "Nna9ech: chnou ra2yek? Sta3mel cependant, en revanche, par conséquent.", "Argue: what's your opinion? Use cependant, en revanche, par conséquent.", "Argumente : quel est ton avis ? Utilise cependant, en revanche, par conséquent.")
              : L(lang, "Fassar tajribtek: avant je… , maintenant je… , demain je…", "Explain your experience: avant je…, maintenant je…, demain je…", "Explique ton expérience : avant je…, maintenant je…, demain je…")}</p>
          </Panel>
        )}
        {continueBtn(`💬 ${L(lang, "Dialogue", "Dialogue", "Dialogue")} →`)}
      </div>
    );
  } else if (phase === "dialogue") {
    body = (
      <div>
        <Segmented className="mt-4" options={[{ value: "formal", label: `🎩 ${L(lang, "Formel", "Formal", "Formel")}` }, { value: "oral", label: `🗣️ ${L(lang, "Naturel (oral)", "Natural (spoken)", "Naturel (oral)")}` }]} value={oral ? "oral" : "formal"} onChange={(v) => setOral(v === "oral")} />
        <p className="font-semibold text-muted text-sm mt-2">
          {L(lang,
            "Formel m3a recruteur/client/chef; naturel m3a collègue w shab. 9iss kelma bach tfhemha.",
            "Formal with recruiter/client/boss; natural with colleagues and friends. Tap a word to understand it.",
            "Formel avec recruteur/client/chef ; naturel avec collègues et amis. Touche un mot pour comprendre.")}
        </p>
        <div className="grid gap-3 mt-3">
          {ch.dialogue.map((line, i) => (
            <div key={i} className={`max-w-[92%] rounded-2xl px-4 py-3 ${i % 2 ? "ml-auto bg-surface2 rounded-br-md" : "bg-surface border border-line rounded-bl-md"}`}>
              <div className="font-semibold text-sm text-muted">{line.speaker}</div>
              <div className="mt-0.5">{renderText(oral ? line.oral : line.formal, `d${i}`)}</div>
              <div className="font-semibold text-muted text-sm mt-1">{L(lang, line.darija, line.english, line.formal)}</div>
              <div className="font-semibold text-muted text-xs mt-1">🎭 {L(lang, line.register.darija, line.register.english, line.register.francais)}</div>
            </div>
          ))}
        </div>
        {continueBtn(`🤔 ${L(lang, "Khtar chnou ghadi tdir", "Your decisions", "Tes décisions")} →`)}
      </div>
    );
  } else if (phase === "decisions") {
    const dec = ch.decisions[decisionIdx];
    body = dec ? (
      <div className="bg-surface rounded-2xl p-5 mt-4 anim-slide-up" key={decisionIdx}>
        <div className="font-semibold text-muted text-sm">{decisionIdx + 1}/{ch.decisions.length}</div>
        <p className="font-semibold text-xl mt-1 break-words">{dec.promptFr}</p>
        <p className="font-semibold text-muted">{L(lang, dec.prompt.darija, dec.prompt.english, dec.prompt.francais)}</p>
        <div className="grid gap-2.5 mt-5">
          {dec.options.map((opt, i) => (
            <button
              key={i}
              type="button"
              disabled={decisionPick !== null}
              onClick={() => {
                setDecisionPick(i);
                if (opt.good) setDecisionGood((g) => g + 1);
              }}
              className={`text-left rounded-2xl border px-4 py-3.5 font-semibold break-words min-h-[52px] ${
                decisionPick === i ? (opt.good ? "border-leaf bg-good" : "border-sun bg-surface2") : "border-line bg-surface2"
              }`}
            >
              {opt.text}
            </button>
          ))}
        </div>
        {decisionPick !== null && (
          <>
            <div className="mt-4 rounded-2xl px-4 py-3 font-semibold bg-surface2 anim-pop">
              {dec.options[decisionPick].good ? "✅ " : "🦊 "}
              {L(lang, dec.options[decisionPick].outcome.darija, dec.options[decisionPick].outcome.english, dec.options[decisionPick].outcome.francais)}
            </div>
            <Btn variant="primary"
              className="mt-4 w-full"
              onClick={() => {
                setDecisionPick(null);
                if (decisionIdx + 1 >= ch.decisions.length) next();
                else setDecisionIdx(decisionIdx + 1);
              }}
            >
              {t(lang, "continue")} →
            </Btn>
          </>
        )}
      </div>
    ) : continueBtn();
  } else if (phase === "roleplay") {
    const rp = ch.roleplay;
    body = (
      <div className="mt-4">
        <div className="bg-surface rounded-2xl p-5">
          <div className="font-semibold text-muted text-sm">🎭 Roleplay — {rp.npc}</div>
          <p className="font-semibold text-xl mt-1 break-words">« {rp.npcLine} »</p>
          <p className="font-semibold text-muted mt-2">{L(lang, rp.prompt.darija, rp.prompt.english, rp.prompt.francais)}</p>
          <p className="font-semibold text-sm mt-2">🎚️ {level} · {L(lang, `jawb b ${difficultyFor(level).speakingMinWords}+ kalemat`, `answer in ${difficultyFor(level).speakingMinWords}+ words`, `réponds en ${difficultyFor(level).speakingMinWords}+ mots`)}</p>
          <p className="font-semibold text-muted text-xs mt-1">
            {L(lang,
              "Kteb jawbek b français. L'app katchecki les mots importants w tu/vous — machu prof, walakin ghadi t3awnek.",
              "Type your reply in French. The app checks key words and tu/vous — not a teacher, but it helps.",
              "Écris ta réponse en français. L'app vérifie les mots importants et tu/vous — ce n'est pas un professeur, mais ça aide.")}
          </p>
          <Field label={rp.npcLine}>
          <textarea
            value={roleText}
            onChange={(e) => setRoleText(e.target.value)}
            rows={3}
            placeholder={L(lang, "Kteb hna b français…", "Type here in French…", "Écris ici en français…")}
            className="mt-3 w-full rounded-xl border border-line bg-surface2 px-4 py-3 font-semibold text-base outline-none focus:border-muted"
          />
          </Field>
          <Btn variant="primary"
            className="mt-3 w-full"
            disabled={roleText.trim().length < 2}
            onClick={() => {
              const r = checkRoleplay(roleText, rp);
              setRoleResult(r);
              if (r.score < 70) onMistake({ prompt: `🎭 ${rp.npcLine}`, yourAnswer: roleText, correct: rp.modelFormal });
            }}
          >
            {t(lang, "check")} ✓
          </Btn>
          {roleResult && (
            <div className="mt-4 grid gap-2 anim-pop">
              <div className={`rounded-2xl px-4 py-3 font-semibold ${roleResult.score >= 70 ? "bg-good" : "bg-bad text-bad"}`}>
                {roleResult.score}% · {roleResult.keywordHits}/{roleResult.keywordTotal} {L(lang, "mots importants", "key words", "mots importants")}
                {roleResult.notes.includes("vous") && <div>🎩 {L(lang, "Hna khassak VOUS (adab), machu tu.", "Here you need VOUS (polite), not tu.", "Ici, il faut VOUS (politesse), pas tu.")}</div>}
                {roleResult.notes.includes("tu") && <div>😄 {L(lang, "Hna TU tabi3iya kter (sahbek/collègue).", "Here TU is more natural (friend/colleague).", "Ici, TU est plus naturel (ami/collègue).")}</div>}
                {roleResult.notes.includes("tense") && <div>⏰ {L(lang, "Chouf lwa9t: hier/demain… sta3mel temps sahih.", "Watch the time: hier/demain… use the right tense.", "Attention au temps : hier/demain… utilise le bon temps.")}</div>}
                {roleResult.notes.includes("good") && <div>🎉 {L(lang, "Bravo! Jawb tabi3i.", "Bravo! Natural reply.", "Bravo ! Réponse naturelle.")}</div>}
              </div>
              <div className="bg-surface2 rounded-2xl px-4 py-3 font-semibold">
                <div>🎩 <span className="font-semibold">{rp.modelFormal}</span></div>
                <div>🗣️ <span className="font-semibold">{rp.modelOral}</span></div>
                <div className="text-muted text-sm mt-1">{L(lang, rp.correction.darija, rp.correction.english, rp.correction.francais)}</div>
              </div>
              {continueBtn()}
            </div>
          )}
        </div>
      </div>
    );
  } else if (phase === "shadow") {
    const lines = ch.dialogue.map((d) => d.oral);
    const chunks = lines.flatMap((line) => line.split(/(?<=[,.!?])\s+|\s+\/\s+/).filter(Boolean));
    const totalWords = chunks.join(" ").split(/\s+/).length;
    body = (
      <div className="mt-4">
        <div className="bg-surface2 rounded-2xl p-4">
          <h3 className="font-semibold">🗣️ Shadowing b nass (bla sout)</h3>
          <p className="font-semibold text-sm mt-1">
            {L(lang,
              "Ma kaynach voix native f l'app — nta howa ssout. 9ra koul morceau b sout 3ali, b zerba tabi3iya, w zid li morah.",
              "There's no native voice in the app — you are the voice. Read each chunk aloud, at natural speed, then reveal the next.",
              "Il n'y a pas de voix native dans l'app — c'est toi la voix. Lis chaque morceau à voix haute, à vitesse naturelle, puis révèle le suivant.")}
          </p>
        </div>
        <Btn variant={shadowMarks ? "primary" : "secondary"} onClick={() => setShadowMarks(!shadowMarks)} className="mt-3">
          🔍 {L(lang, "Marques décodeur", "Decoder marks", "Marques du décodeur")} {shadowMarks ? "✓" : ""}
        </Btn>
        <div className="bg-surface rounded-2xl p-5 mt-3 min-h-[180px]">
          {chunks.slice(0, shadowStep + 1).map((c, i) => (
            <p key={i} className={`font-semibold text-xl leading-relaxed break-words ${i === shadowStep ? "" : "text-muted"}`}>
              {shadowMarks
                ? c.split(/(\s+)/).map((tok, ti) =>
                    /^\s+$/.test(tok) ? (
                      <span key={ti}> </span>
                    ) : (
                      <span key={ti}>
                        {decodeWord(tok.replace(/[^A-Za-zÀ-ÿ'-]/g, "") || tok).chunks.map((dc, di, arr) => (
                          <span key={di} className={dc.silent ? "opacity-40 line-through" : dc.nasal ? "underline decoration-wavy underline-offset-4" : ""}>
                            {dc.text}{di < arr.length - 1 ? "·" : ""}
                          </span>
                        ))}
                      </span>
                    ),
                  )
                : c}
            </p>
          ))}
          {shadowStep >= chunks.length - 1 && shadowWpm !== null && (
            <p className="font-semibold mt-3">⚡ {shadowWpm} {L(lang, "kalemat / minute", "words / minute", "mots / minute")}</p>
          )}
        </div>
        {shadowStep < chunks.length - 1 ? (
          <Btn variant="primary"
            className="mt-4 w-full"
            onClick={() => {
              if (shadowStart === null) setShadowStart(Date.now());
              setShadowStep(shadowStep + 1);
            }}
          >
            {L(lang, "9ritou — li morah", "I read it — next chunk", "Je l'ai lu — morceau suivant")} ({shadowStep + 1}/{chunks.length})
          </Btn>
        ) : (
          <>
            {shadowWpm === null && (
              <Btn variant="primary"
                className="mt-4 w-full"
                onClick={() => {
                  const mins = shadowStart ? Math.max(0.1, (Date.now() - shadowStart) / 60000) : 1;
                  setShadowWpm(Math.round(totalWords / mins));
                }}
              >
                ✓ {L(lang, "Salit l9ira2a", "I finished reading", "J'ai fini de lire")}
              </Btn>
            )}
            {shadowWpm !== null && continueBtn()}
          </>
        )}
      </div>
    );
  } else if (phase === "vocab" && vocabQuizIdx !== null) {
    const quizItems = [0, 3, 6, 9].map((i) => ch.vocab[i % ch.vocab.length]);
    const item = quizItems[vocabQuizIdx];
    const options = item
      ? [...new Set([item, ch.vocab[(ch.vocab.indexOf(item) + 1) % ch.vocab.length], ch.vocab[(ch.vocab.indexOf(item) + 4) % ch.vocab.length], ch.vocab[(ch.vocab.indexOf(item) + 7) % ch.vocab.length]]
          .map((x) => x.english))]
          .sort((a, b) => (a.length + vocabQuizIdx) % 3 - ((b.length + vocabQuizIdx) % 3))
      : [];
    body = item ? (
      <div className="bg-surface rounded-2xl p-5 mt-4 anim-slide-up" key={vocabQuizIdx}>
        <div className="font-semibold text-muted text-sm">🎯 Quiz vocab · {vocabQuizIdx + 1}/{quizItems.length} · ✓ {vocabQuizCorrect}</div>
        <p className="font-semibold text-2xl mt-3 break-words">« {item.fr} » — {L(lang, "chnou kat3ni?", "what does it mean?", "ça veut dire quoi ?")}</p>
        <div className="grid gap-2.5 mt-5">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              disabled={vocabQuizPick !== null}
              onClick={() => {
                setVocabQuizPick(opt);
                const ok = opt === item.english;
                onVocabResult(vocabKey(item.fr), ok);
                if (ok) setVocabQuizCorrect((c) => c + 1);
                else onMistake({ prompt: `🃏 « ${item.fr} »`, yourAnswer: opt, correct: item.english });
              }}
              className={`text-left rounded-2xl border px-4 py-3.5 font-semibold min-h-[52px] break-words ${
                vocabQuizPick !== null && opt === item.english ? "border-leaf bg-good" : vocabQuizPick === opt ? "border-coral bg-bad anim-shake" : "border-line bg-surface2"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        {vocabQuizPick !== null && (
          <>
            <p className="font-semibold mt-3">🇲🇦 {item.darija} · 🇫🇷 {item.defFr}</p>
            <Btn variant="primary"
              className="mt-4 w-full"
              onClick={() => {
                setVocabQuizPick(null);
                if (vocabQuizIdx + 1 >= quizItems.length) next(); else setVocabQuizIdx(vocabQuizIdx + 1);
              }}
            >
              {L(lang, "Kammel", "Continue", "Continuer")} →
            </Btn>
          </>
        )}
      </div>
    ) : continueBtn();
  } else if (phase === "vocab") {
    const v = ch.vocab[vocabIdx];
    body = v ? (
      <div className="mt-4">
        <div className="font-semibold text-muted text-sm">🃏 Flashcards · {vocabIdx + 1}/{ch.vocab.length} · ✓ {vocabKnown}</div>
        <Card onClick={() => setVocabFlip(!vocabFlip)} className="w-full mt-3 min-h-[200px] text-center">
          {!vocabFlip ? (
            <>
              <span className="block font-semibold text-3xl break-words">{v.fr}</span>
              <span className="block font-semibold text-muted mt-2">{v.pos} · 👆 {t(lang, "tapToFlip")}</span>
            </>
          ) : (
            <>
              <span className="block font-semibold text-xl break-words">🇬🇧 {v.english}</span>
              <span className="block font-semibold mt-1">🇲🇦 {v.darija}</span>
              <span className="block font-semibold text-muted mt-1">🇫🇷 {v.defFr}</span>
            </>
          )}
        </Card>
        <div className="grid grid-cols-2 gap-3 mt-4">
          <Btn variant="secondary"
            onClick={() => {
              onVocabResult(vocabKey(v.fr), false);
              setVocabFlip(false);
              if (vocabIdx + 1 >= ch.vocab.length) setVocabQuizIdx(0); else setVocabIdx(vocabIdx + 1);
            }}
          >
            ↺ {L(lang, "Mazal", "Still learning", "Pas encore")}
          </Btn>
          <Btn variant="primary"
            onClick={() => {
              onVocabResult(vocabKey(v.fr), true);
              setVocabKnown((k) => k + 1);
              setVocabFlip(false);
              if (vocabIdx + 1 >= ch.vocab.length) setVocabQuizIdx(0); else setVocabIdx(vocabIdx + 1);
            }}
          >
            ✓ {t(lang, "iKnow")}
          </Btn>
        </div>
        <p className="font-semibold text-muted text-sm mt-3 text-center">
          {L(lang, "Had kalemat ghadi yrj3ou lik f moraja3a (SRS).", "These words will come back in your spaced review (SRS).", "Ces mots reviendront dans ta révision espacée (SRS).")}
        </p>
      </div>
    ) : continueBtn();
  } else if (phase === "tense") {
    const q = tenseQs[tenseIdx];
    body = q ? (
      <div className="bg-surface rounded-2xl p-5 mt-4 anim-slide-up" key={tenseIdx}>
        <div className="font-semibold text-muted text-sm">🎨 {L(lang, "Ay temps hada?", "Which tense is this?", "Quel temps est-ce ?")} · {tenseIdx + 1}/{tenseQs.length}</div>
        <p className="font-semibold text-3xl mt-3 break-words">« {q.form} »</p>
        <p className="font-semibold text-muted">{q.infinitive} · {q.person}</p>
        <div className="grid grid-cols-2 gap-2.5 mt-5">
          {q.options.map((opt) => (
            <button
              key={opt}
              type="button"
              disabled={tensePick !== null}
              onClick={() => {
                setTensePick(opt);
                if (opt === q.answer) setTenseCorrect((c) => c + 1);
                else onMistake({ prompt: `🎨 « ${q.form} » (${q.infinitive})`, yourAnswer: TENSE_META[opt].fr, correct: TENSE_META[q.answer].fr });
              }}
              className={`rounded-2xl border px-3 py-3.5 font-semibold min-h-[52px] break-words ${
                tensePick !== null && opt === q.answer ? "border-leaf bg-good" : tensePick === opt ? "border-coral bg-bad anim-shake" : "border-line bg-surface2"
              }`}
            >
              {TENSE_META[opt].emoji} {TENSE_META[opt].fr}
            </button>
          ))}
        </div>
        {tensePick !== null && (
          <Btn variant="primary"
            className="mt-4 w-full"
            onClick={() => {
              setTensePick(null);
              if (tenseIdx + 1 >= tenseQs.length) next(); else setTenseIdx(tenseIdx + 1);
            }}
          >
            {t(lang, "continue")} →
          </Btn>
        )}
      </div>
    ) : continueBtn();
  } else if (phase === "quiz") {
    const q = ch.questions[qIdx];
    body = q ? (
      <div className="bg-surface rounded-2xl p-5 mt-4 anim-slide-up" key={qIdx}>
        <div className="font-semibold text-muted text-sm">❓ {qIdx + 1}/{ch.questions.length}</div>
        <p className="font-semibold text-xl mt-1 break-words">{q.q}</p>
        <div className="grid gap-2.5 mt-5">
          {q.options.map((opt, i) => (
            <button
              key={i}
              type="button"
              disabled={qPick !== null}
              onClick={() => {
                setQPick(i);
                if (i === q.answer) setQCorrect((c) => c + 1);
                else onMistake({ prompt: q.q, yourAnswer: opt, correct: q.options[q.answer] });
              }}
              className={`text-left rounded-2xl border px-4 py-3.5 font-semibold break-words min-h-[52px] ${
                qPick !== null && i === q.answer ? "border-leaf bg-good" : qPick === i ? "border-coral bg-bad anim-shake" : "border-line bg-surface2"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        {qPick !== null && (
          <>
            <div className={`mt-4 rounded-2xl px-4 py-3 font-semibold anim-pop ${qPick === q.answer ? "bg-good" : "bg-bad text-bad"}`}>
              🦊 {L(lang, q.whyDarija, q.whyEn, `La bonne réponse : « ${q.options[q.answer]} ».`)}
            </div>
            <Btn variant="primary"
              className="mt-4 w-full"
              onClick={() => {
                setQPick(null);
                if (qIdx + 1 >= ch.questions.length) next(); else setQIdx(qIdx + 1);
              }}
            >
              {t(lang, "continue")} →
            </Btn>
          </>
        )}
      </div>
    ) : continueBtn();
  } else if (phase === "done") {
    const parts = [
      ch.decisions.length ? decisionGood / ch.decisions.length : 1,
      (roleResult?.score ?? 0) / 100,
      ch.vocab.length ? vocabKnown / ch.vocab.length : 1,
      tenseQs.length ? tenseCorrect / tenseQs.length : 1,
      ch.questions.length ? qCorrect / ch.questions.length : 1,
    ];
    const pct = Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100);
    const xp = 30 + Math.round(pct / 2);
    body = (
      <div className="anim-pop mt-4">
        {pct >= 70 && <Confetti />}
        <div className="text-center py-2">
          <div className="text-8xl anim-bounce-soft">{ch.emoji}</div>
          <h3 className="text-3xl font-semibold mt-3 break-words">{ch.titleFr}</h3>
          <div className="mt-2"><Stars n={starsForScore(pct)} size="text-3xl" /></div>
          <p className="font-semibold text-ink2 mt-2">{pct}% · +{xp} XP ⭐</p>
        </div>
        <Panel className="mt-4"><PanelTitle>📌 {t(lang, "keyPhrases")}</PanelTitle>
        <div className="grid gap-2 mt-3">
          {ch.keyPhrases.map((kp) => (
            <Row key={kp.fr} className="bg-surface2 rounded-2xl px-4 py-3 flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <span className="font-semibold break-words">🇫🇷 {kp.fr}</span>
                {kp.oral && <span className="block font-semibold text-muted break-words">🗣️ {kp.oral}</span>}
                <span className="block font-semibold text-muted break-words">{L(lang, kp.darija, kp.english, kp.fr)}</span>
              </div>
              <button type="button" aria-label="Favorite" onClick={() => onTogglePhrase(kp.fr)} className={`text-2xl min-w-[44px] min-h-[44px] ${favoritePhrases.includes(kp.fr) ? "" : "opacity-30 grayscale"}`}>⭐</button>
            </Row>
          ))}
        </div></Panel>
        <Btn variant="primary" className="mt-6 w-full" onClick={() => onFinish({ pct, xp })}>
          {t(lang, "continue")} →
        </Btn>
      </div>
    );
  }

  return (
    <div className="pb-10">
      {header}
      {body}
      {tapped && <WordSheet result={tapped} lang={lang} onClose={() => setTapped(null)} />}
    </div>
  );
}
