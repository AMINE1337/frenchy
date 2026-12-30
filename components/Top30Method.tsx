"use client";

import { useEffect, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { verbById, type MasterVerb } from "../data/verb-master";
import {
  TOP30_GROUPS,
  TOP30_PRONOUNS,
  TOP30_TENSE_MARKERS,
  advanceCurrent,
  beginTop30Battle,
  currentTop30Step,
  gradeCurrent,
  isTop30VerbMastered,
  revealCurrent,
  revealGate,
  tapBuildRow,
  top30DarijaMeaning,
  top30ExampleSentence,
  top30HiddenCue,
  top30Monster,
  top30PatternParts,
  top30PresentLadder,
  top30Pronoun,
  top30PronounForm,
  top30Timeline,
  type Top30MethodState,
  type Top30PronounId,
  type Top30Step,
} from "../lib/top30-method";
import {
  loadTop30SoundMuted,
  playTop30Sound,
  saveTop30SoundMuted,
  type Top30SoundKind,
} from "../lib/top30-sound";
import { Btn } from "./ui";
import { SoulFox } from "./SoulFox";
import { VoiceRecorder } from "./VoiceRecorder";

function copy(lang: HelpLang, darija: string, english: string, francais: string): string {
  return lang === "darija" ? darija : lang === "francais" ? francais : english;
}

export function Top30MeaningBlock({ verb, big = true }: { verb: MasterVerb; big?: boolean }) {
  return (
    <div className="min-w-0 text-center">
      <p dir="rtl" lang="ar" className={`${big ? "text-4xl" : "text-2xl"} font-bold leading-snug break-words`}>
        {top30DarijaMeaning(verb)}
      </p>
      <p lang="en" className="mt-1 text-sm font-semibold text-muted break-words">{verb.english}</p>
    </div>
  );
}

/* ---------------- monster art (pure SVG, no assets) ---------------- */

export function Top30MonsterAvatar({
  verbId,
  size = 132,
  state = "idle",
  boss = false,
  locked = false,
}: {
  verbId: string;
  size?: number;
  state?: "idle" | "hit" | "attack" | "captured";
  boss?: boolean;
  locked?: boolean;
}) {
  const monster = top30Monster(verbId);
  const body = locked ? "#8A8F98" : monster.color;
  const accent = locked ? "#B8BDC4" : monster.accent;
  const eyeXs = monster.eyes === 1 ? [60] : monster.eyes === 2 ? [45, 75] : [36, 60, 84];
  const teeth = Array.from({ length: monster.teeth }, (_, i) => 42 + i * (36 / Math.max(1, monster.teeth - 1)));
  const stateClass = state === "hit"
    ? "top30-monster-hit"
    : state === "attack"
      ? "top30-monster-attack"
      : state === "captured"
        ? "top30-monster-captured"
        : "top30-monster";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={boss ? `${monster.name} boss` : monster.name}
      className={`${stateClass} shrink-0 ${locked ? "opacity-45 grayscale" : ""}`}
    >
      {monster.wings && (
        <>
          <path d="M28 58 Q2 42 8 22 Q28 28 38 46 Z" fill={accent} opacity=".82" />
          <path d="M92 58 Q118 42 112 22 Q92 28 82 46 Z" fill={accent} opacity=".82" />
        </>
      )}
      {monster.horns >= 1 && <path d="M34 34 Q24 10 42 18 Q38 30 44 38 Z" fill={accent} />}
      {monster.horns >= 2 && <path d="M86 34 Q96 10 78 18 Q82 30 76 38 Z" fill={accent} />}
      {boss && (
        <path d="M38 24 L46 8 L58 20 L68 6 L76 20 L86 10 L84 28 Q60 20 38 24 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
      )}
      {monster.variant === 0 && <ellipse cx="60" cy="68" rx="38" ry="36" fill={body} />}
      {monster.variant === 1 && <rect x="24" y="34" width="72" height="68" rx="24" fill={body} />}
      {monster.variant === 2 && <path d="M60 24 L96 58 L84 102 L36 102 L24 58 Z" fill={body} />}
      {monster.variant === 3 && <path d="M28 96 Q20 42 60 28 Q100 42 92 96 Q60 108 28 96 Z" fill={body} />}
      {monster.variant === 4 && <ellipse cx="60" cy="66" rx="42" ry="32" fill={body} />}
      {monster.variant === 5 && <path d="M34 34 Q60 18 86 34 L94 82 Q60 108 26 82 Z" fill={body} />}
      <ellipse cx="60" cy="82" rx="25" ry="17" fill="#FFF7ED" opacity=".92" />
      <circle cx="34" cy="70" r="6" fill={accent} opacity=".55" />
      <circle cx="86" cy="70" r="6" fill={accent} opacity=".55" />
      {eyeXs.map((x) => (
        <g key={x}>
          <circle cx={x} cy="55" r="8" fill="#FFF7ED" />
          <circle cx={x} cy="56" r="3.6" fill="#1F2937" />
          <circle cx={x + 1.3} cy="54.5" r="1.2" fill="#FFF7ED" />
        </g>
      ))}
      <path d="M42 82 Q60 94 78 82 Q72 98 60 98 Q48 98 42 82 Z" fill="#431407" />
      {teeth.map((x) => <path key={x} d={`M${x - 3} 85 L${x} 92 L${x + 3} 85 Z`} fill="#FFF7ED" />)}
      <path d="M30 98 Q18 104 24 112" stroke={body} strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M90 98 Q102 104 96 112" stroke={body} strokeWidth="8" strokeLinecap="round" fill="none" />
      {state === "captured" && (
        <g>
          <circle cx="92" cy="28" r="14" fill="#178A4C" stroke="#FFF7ED" strokeWidth="3" />
          <path d="M85 28 L90 33 L100 21" stroke="#FFF7ED" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

function HealthBar({ value, max = 100, label }: { value: number; max?: number; label: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="w-full" role="img" aria-label={`${label} ${value}/${max}`}>
      <div className="h-3 overflow-hidden rounded-full border border-line bg-surface2">
        <div
          className="top30-health h-full rounded-full"
          style={{ width: `${pct}%`, background: pct > 50 ? "#178A4C" : pct > 25 ? "#D97706" : "#D63A3A" }}
        />
      </div>
    </div>
  );
}

function PatternForm({ verb, pronoun, tense = "present", className = "" }: {
  verb: MasterVerb;
  pronoun: Top30PronounId;
  tense?: "present" | "passeCompose" | "imparfait" | "futurSimple";
  className?: string;
}) {
  const parts = top30PatternParts(verb, pronoun, tense);
  const full = top30PronounForm(verb, pronoun, tense);
  const subject = full.slice(0, Math.max(0, full.length - parts.form.length));
  return (
    <span lang="fr" className={className}>
      <span className="text-muted">{subject}</span>
      {parts.stem && <span className="rounded-md bg-sky/15 px-0.5">{parts.stem}</span>}
      <span className="rounded-md bg-accent/20 px-0.5 font-black">{parts.ending}</span>
    </span>
  );
}

/* ---------------- quiet reference pieces (not in battle) ---------------- */

export function Top30PresentLadder({
  verb,
  lang,
  selected,
  onSelect,
}: {
  verb: MasterVerb;
  lang: HelpLang;
  selected?: Top30PronounId;
  onSelect?: (pronoun: Top30PronounId) => void;
}) {
  return (
    <ol className="grid gap-1.5" aria-label={copy(lang, "سلم الضمائر", "Pronoun ladder", "Échelle des pronoms")}>
      {top30PresentLadder(verb).map(({ pronoun }) => {
        const active = selected === pronoun.id;
        const row = (
          <>
            <span lang="fr" className="min-w-[104px] font-bold text-muted">{pronoun.label}</span>
            <PatternForm verb={verb} pronoun={pronoun.id} className="text-xl font-bold break-words" />
            <span dir="rtl" lang="ar" className="ms-auto text-sm font-semibold text-muted">{pronoun.darija}</span>
          </>
        );
        return (
          <li key={pronoun.id}>
            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(pronoun.id)}
                aria-pressed={active}
                className={`flex min-h-[52px] w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border px-3 py-2 text-start ${active ? "border-accent bg-accent/10" : "border-line bg-surface2"}`}
              >
                {row}
              </button>
            ) : (
              <div className="flex min-h-[52px] flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-surface2 px-3 py-2">{row}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function Top30PronounSelector({
  lang,
  value,
  onChange,
}: {
  lang: HelpLang;
  value: Top30PronounId;
  onChange: (pronoun: Top30PronounId) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar" role="group" aria-label={copy(lang, "اختار الضمير", "Choose a pronoun", "Choisis un pronom")}>
      {TOP30_PRONOUNS.map((pronoun) => (
        <button
          key={pronoun.id}
          type="button"
          onClick={() => onChange(pronoun.id)}
          aria-pressed={value === pronoun.id}
          className={`min-h-[48px] shrink-0 rounded-full border px-4 font-bold ${value === pronoun.id ? "border-primary bg-primary text-onPrimary" : "border-line bg-surface2 text-ink"}`}
        >
          <span lang="fr">{pronoun.label}</span>
        </button>
      ))}
    </div>
  );
}

export function Top30PronounTimeline({
  verb,
  lang,
  pronoun,
}: {
  verb: MasterVerb;
  lang: HelpLang;
  pronoun: Top30PronounId;
}) {
  void lang;
  return (
    <ol className="grid gap-2">
      {top30Timeline(verb, pronoun).map((row) => (
        <li key={row.tense} className="rounded-2xl bg-surface2 px-4 py-3">
          <p lang="fr" className="text-sm font-black uppercase tracking-wide text-muted">{row.marker}</p>
          <p lang="fr" className="mt-1 text-xl font-bold leading-snug break-words">{row.sentence}</p>
        </li>
      ))}
    </ol>
  );
}

/* ---------------- game map for the hub ---------------- */

export function Top30GameMap({
  lang,
  state,
  currentGroupIndex,
  onOpenGroup,
  onOpenReview,
  onOpenFinal,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  currentGroupIndex: number;
  onOpenGroup: (groupIndex: number) => void;
  onOpenReview: () => void;
  onOpenFinal: () => void;
}) {
  const reviewUnlocked = [0, 1, 2].every((index) => state.completedGroups.includes(index)) || state.day2ReviewDone;
  const finalUnlocked = state.day2ReviewDone && state.completedGroups.length >= 6 || state.finalDone;
  return (
    <div className="grid gap-4" aria-label={copy(lang, "خريطة العوالم", "World map", "Carte des mondes")}>
      {TOP30_GROUPS.map((group) => {
        const done = state.completedGroups.includes(group.index);
        const unlocked = group.index === 0
          || done
          || (state.completedGroups.includes(group.index - 1) && (group.index !== 3 || state.day2ReviewDone));
        const current = unlocked && !done && group.index === currentGroupIndex;
        const stars = state.groupStars[String(group.index)] ?? 0;
        return (
          <section
            key={group.index}
            className={`top30-game-scene rounded-[28px] border p-4 ${current ? "border-accent" : "border-line"} ${unlocked ? "" : "opacity-60"}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-black uppercase tracking-wide text-muted">
                  {copy(lang, `العالم ${group.index + 1} · النهار ${group.day}`, `World ${group.index + 1} · Day ${group.day}`, `Monde ${group.index + 1} · Jour ${group.day}`)}
                </p>
                <h3 dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="text-2xl font-black break-words">
                  {copy(lang, group.worldDarija, group.worldEnglish, group.worldFrancais)}
                </h3>
              </div>
              <span className="rounded-full bg-surface px-3 py-1 font-black" aria-label={`${stars}/3`}>
                {"★".repeat(stars)}{"☆".repeat(3 - stars)}
              </span>
            </div>

            <div className="relative mt-4">
              <svg className="absolute inset-x-0 top-9 h-8 w-full" viewBox="0 0 320 32" preserveAspectRatio="none" aria-hidden>
                <path d="M16 22 C70 2 105 30 160 14 S255 2 304 20" fill="none" stroke={group.color} strokeWidth="4" strokeLinecap="round" className="top30-path-line" opacity=".65" />
              </svg>
              <ol className="relative grid grid-cols-6 gap-1">
                {group.verbs.map((verb, verbIndex) => {
                  const captured = state.capturedVerbIds.includes(verb.id) || isTop30VerbMastered(state, verb.id);
                  const isCurrentStop = current && !captured && group.verbs.findIndex((item) => !state.capturedVerbIds.includes(item.id)) === verbIndex;
                  return (
                    <li key={verb.id} className="min-w-0 text-center">
                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onOpenGroup(group.index)}
                        aria-label={`${verb.infinitive} ${captured ? "captured" : unlocked ? "open" : "locked"}`}
                        className={`relative mx-auto grid min-h-[64px] w-full place-items-center rounded-3xl border px-1 py-1 ${isCurrentStop ? "top30-node-current border-accent bg-surface" : "border-line bg-surface/85"}`}
                      >
                        <Top30MonsterAvatar verbId={verb.id} size={46} locked={!unlocked} state={captured ? "captured" : "idle"} />
                      </button>
                      <span lang="fr" className="mt-1 block truncate text-[11px] font-black">{verb.infinitive}</span>
                      {captured && (
                        <span dir="rtl" lang="ar" className="block truncate text-[11px] font-semibold text-muted">{top30DarijaMeaning(verb)}</span>
                      )}
                    </li>
                  );
                })}
                <li className="min-w-0 text-center">
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onOpenGroup(group.index)}
                    aria-label={copy(lang, group.bossDarija, group.bossEnglish, group.bossFrancais)}
                    className={`relative mx-auto grid min-h-[64px] w-full place-items-center rounded-3xl border px-1 py-1 ${done ? "border-ok bg-good" : "border-line bg-surface/85"}`}
                  >
                    <Top30MonsterAvatar verbId={group.verbs[4].id} size={50} boss locked={!unlocked} state={done ? "captured" : "idle"} />
                  </button>
                  <span className="mt-1 block text-[11px] font-black">{done ? "✓ BOSS" : "BOSS"}</span>
                </li>
              </ol>
            </div>
            {!unlocked && (
              <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-3 font-semibold text-muted">
                {copy(lang, "مسدود حتى تكمل العالم اللي قبلو.", "Locked until you clear the previous world.", "Verrouillé jusqu'au monde précédent.")}
              </p>
            )}
          </section>
        );
      })}

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          disabled={!reviewUnlocked}
          onClick={onOpenReview}
          className={`min-h-[76px] rounded-[24px] border p-4 text-start ${reviewUnlocked ? "top30-portal border-accent bg-surface" : "border-line bg-surface2 opacity-60"}`}
        >
          <span dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="block text-xl font-black">
            {copy(lang, "بوابة مراجعة النهار الثاني", "Day 2 review portal", "Portail de révision du jour 2")}
          </span>
          <span className="mt-1 block font-semibold text-muted">{state.day2ReviewDone ? "✓ 15" : "15"}</span>
        </button>
        <button
          type="button"
          disabled={!finalUnlocked}
          onClick={onOpenFinal}
          className={`min-h-[76px] rounded-[24px] border p-4 text-start ${finalUnlocked ? "top30-portal border-accent bg-surface" : "border-line bg-surface2 opacity-60"}`}
        >
          <span dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="block text-xl font-black">
            {copy(lang, "الوحش الأخير ديال ثلاثين فعل", "Final boss of 30 verbs", "Boss final des 30 verbes")}
          </span>
          <span className="mt-1 block font-semibold text-muted">{state.finalDone ? "✓ 30" : "30"}</span>
        </button>
      </div>
    </div>
  );
}


/* ---------------- battle session ---------------- */

function missionTitle(lang: HelpLang, step: Top30Step): string {
  if (step.miniBoss) return copy(lang, "وحش صغير رجع", "Mini-boss returns", "Mini-boss de retour");
  switch (step.kind) {
    case "anchor": return copy(lang, "قابل الوحش", "Meet the monster", "Rencontre le monstre");
    case "buildLadder": return copy(lang, "بني سلم الضمائر", "Build the pronoun ladder", "Construis l'échelle des pronoms");
    case "hideLadder": return copy(lang, "خبي وقول", "Hide and say", "Cache et dis");
    case "meaning": return copy(lang, "تعويذة المعنى", "Meaning spell", "Sort du sens");
    case "flip": return copy(lang, "بوابة الضمير", "Pronoun portal", "Portail du pronom");
    case "timeJourney": return copy(lang, "بوابات الزمن", "Time gates", "Portes du temps");
    case "useIt": return copy(lang, "تعويذة الحوار", "Dialogue spell", "Sort du dialogue");
    case "error": return copy(lang, "صلح وحش الغلط", "Fix the error monster", "Corrige le monstre d'erreur");
    case "story": return copy(lang, "قصة الوحش الكبير", "Boss story", "Histoire du boss");
    case "bossMeaning": return copy(lang, "ضربة الوحش الكبير", "Boss strike", "Frappe du boss");
  }
}

function missionInstruction(lang: HelpLang, step: Top30Step): string {
  switch (step.kind) {
    case "anchor":
      return copy(lang, "شوف الفعل والمعنى، وقول الجملة بصوت عالي.", "Look at the verb and meaning, then say the sentence aloud.", "Regarde le verbe et le sens, puis dis la phrase à voix haute.");
    case "buildLadder":
      return copy(lang, "ضغط على الضمائر بالترتيب، وقول كل صيغة بصوت عالي.", "Tap the pronouns in ladder order and say each form aloud.", "Touche les pronoms dans l'ordre et dis chaque forme à voix haute.");
    case "hideLadder":
      return copy(lang, "قول السلم كامل بصوت عالي قبل ما تبين الجواب.", "Say the whole ladder aloud before revealing.", "Dis toute l'échelle à voix haute avant de révéler.");
    case "meaning":
      return step.meaningDirection === "meaningToVerb"
        ? copy(lang, "قول الفعل بالفرنسية بصوت عالي.", "Say the French verb aloud.", "Dis le verbe en français à voix haute.")
        : copy(lang, "قول المعنى بصوت عالي.", "Say the meaning aloud.", "Dis le sens à voix haute.");
    case "flip":
      return copy(lang, "دوز من البوابة: قول الجملة بالضمير الجديد بصوت عالي.", "Go through the portal: say the sentence with the new pronoun aloud.", "Traverse le portail : dis la phrase avec le nouveau pronom à voix haute.");
    case "timeJourney":
      return copy(lang, "قول الجملة، من بعد ضغط على بوابة الزمن باش تبان.", "Say each sentence, then tap its time gate to reveal it.", "Dis chaque phrase, puis touche sa porte du temps pour la révéler.");
    case "useIt":
      return copy(lang, "جاوب بجملة كاملة بصوت عالي قبل ما تبين الجواب.", "Answer with a full sentence aloud before revealing.", "Réponds par une phrase complète à voix haute avant de révéler.");
    case "error":
      return copy(lang, "الوحش قالها غلاطة. قول الجملة الصحيحة بصوت عالي.", "The monster said it wrong. Say the correct sentence aloud.", "Le monstre l'a dit faux. Dis la phrase correcte à voix haute.");
    case "story":
      return copy(lang, "كمل سطر القصة بصوت عالي قبل ما يبان.", "Complete the story line aloud before it appears.", "Complète la ligne de l'histoire à voix haute avant qu'elle apparaisse.");
    case "bossMeaning":
      return copy(lang, "قول الفعل بالفرنسية بصوت عالي باش تضرب الوحش الكبير.", "Say the French verb aloud to hit the boss.", "Dis le verbe en français à voix haute pour frapper le boss.");
  }
}

function FlipCard({ revealed, front, back }: { revealed: boolean; front: React.ReactNode; back: React.ReactNode }) {
  return (
    <div className="top30-flip-scene">
      <div className={`top30-flip-card grid ${revealed ? "is-revealed" : ""}`}>
        <div className="top30-flip-face col-start-1 row-start-1">{front}</div>
        <div className="top30-flip-face top30-flip-back col-start-1 row-start-1">{back}</div>
      </div>
    </div>
  );
}

function LadderRows({ verb, hidden }: { verb: MasterVerb; hidden: boolean }) {
  return (
    <ol className="grid gap-1.5 text-start">
      {TOP30_PRONOUNS.map((pronoun) => (
        <li key={pronoun.id} className="flex min-h-[50px] flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-surface2 px-3 py-2">
          <span lang="fr" className="min-w-[104px] font-black text-muted">{pronoun.label}</span>
          {hidden ? (
            <span lang="fr" className="text-2xl font-black tracking-wide">{top30HiddenCue(verb, pronoun.id)}</span>
          ) : (
            <PatternForm verb={verb} pronoun={pronoun.id} className="text-2xl font-black break-words" />
          )}
        </li>
      ))}
    </ol>
  );
}

export function Top30MethodSession({
  lang,
  state,
  onStateChange,
  onVerbResult,
  onBack,
  onNextRecommended,
  onOpenCv,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  onStateChange: (next: Top30MethodState) => void;
  onVerbResult: (verbId: string, correct: boolean) => void;
  onBack: () => void;
  onNextRecommended: () => void;
  onOpenCv: (groupIndex: number | null) => void;
}) {
  const session = state.session;
  const step = currentTop30Step(state);
  const [muted, setMuted] = useState(false);
  const [wrongTap, setWrongTap] = useState<string | null>(null);
  const swipeStartX = useRef<number | null>(null);

  useEffect(() => {
    setMuted(loadTop30SoundMuted());
  }, []);

  if (!session) return null;

  const sound = (kind: Top30SoundKind) => playTop30Sound(kind, muted);
  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    saveTop30SoundMuted(next);
    if (!next) playTop30Sound("tap", false);
  };

  const group = session.groupIndex !== null ? TOP30_GROUPS[session.groupIndex] : null;
  const worldTitle = session.kind === "group" && group
    ? copy(lang, group.worldDarija, group.worldEnglish, group.worldFrancais)
    : session.kind === "day2Review"
      ? copy(lang, "بوابة مراجعة النهار الثاني", "Day 2 review portal", "Portail de révision du jour 2")
      : copy(lang, "الوحش الأخير", "Final boss", "Boss final");
  const progress = session.steps.length ? Math.min(1, session.index / session.steps.length) : 0;

  const header = (
    <div className="mb-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onBack} aria-label={copy(lang, "رجع", "Back", "Retour")} className="min-h-[48px] min-w-[48px] rounded-full bg-surface2 text-2xl font-black">←</button>
        <div className="min-w-0 flex-1">
          <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="truncate text-xl font-black">{worldTitle}</p>
          <p className="text-sm font-bold text-muted">
            {copy(lang, `أيام متتابعة ${state.streakDays}`, `Streak ${state.streakDays} days`, `Série ${state.streakDays} jours`)}
          </p>
        </div>
        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={muted}
          aria-label={muted ? copy(lang, "شعل الصوت", "Unmute game sounds", "Activer les sons du jeu") : copy(lang, "سكت الصوت", "Mute game sounds", "Couper les sons du jeu")}
          className="min-h-[48px] min-w-[48px] rounded-full bg-surface2 px-3 font-black"
        >
          {muted ? "🔇" : "🔊"}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 font-black" aria-label="XP combo hearts">
        <span className="rounded-full bg-surface2 px-3 py-2">XP {state.totalXp}</span>
        <span key={session.combo} className={`rounded-full bg-surface2 px-3 py-2 ${session.combo >= 2 ? "top30-combo-pop" : ""}`}>
          {copy(lang, "سلسلة", "Combo", "Combo")} ×{session.combo}
        </span>
        <span className="rounded-full bg-surface2 px-3 py-2" aria-label={`${session.hearts} hearts`}>
          {"♥".repeat(session.hearts)}{"♡".repeat(3 - session.hearts)}
        </span>
        <span className="ms-auto rounded-full bg-surface2 px-3 py-2 tabular-nums">
          {Math.min(session.index + 1, session.steps.length)}/{session.steps.length}
        </span>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full border border-line bg-surface2" role="img" aria-label={`${Math.round(progress * 100)}%`}>
        <div className="top30-journey-fill h-full rounded-full bg-accent" style={{ width: `${progress * 100}%` }} />
      </div>
      {group && (
        <ol className="mt-3 grid grid-cols-6 gap-1" aria-label={copy(lang, "طريق الوحوش", "Monster path", "Chemin des monstres")}>
          {group.verbs.map((verb, index) => {
            const captured = state.capturedVerbIds.includes(verb.id) || (session.monsterHealth[verb.id] ?? 100) <= 0;
            const current = step?.verbId === verb.id && !step.boss;
            return (
              <li key={verb.id} className={`relative grid min-h-[54px] place-items-center rounded-2xl border px-1 ${current ? "top30-node-current border-accent bg-surface" : "border-line bg-surface/80"}`}>
                <Top30MonsterAvatar verbId={verb.id} size={38} state={captured ? "captured" : "idle"} locked={!captured && !current && index > (step?.verbIndex ?? 0) && session.phase !== "done"} />
                <span lang="fr" className="max-w-full truncate text-[10px] font-black">{verb.infinitive}</span>
              </li>
            );
          })}
          <li className={`relative grid min-h-[54px] place-items-center rounded-2xl border px-1 ${session.phase === "boss" ? "top30-node-current border-accent bg-surface" : "border-line bg-surface/80"}`}>
            <Top30MonsterAvatar verbId={group.verbs[4].id} size={42} boss state={session.phase === "done" ? "captured" : "idle"} />
            <span className="text-[10px] font-black">BOSS</span>
          </li>
        </ol>
      )}
    </div>
  );

  const sticky = (children: React.ReactNode) => (
    <div className="fixed inset-x-0 bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))] z-20 border-t border-line bg-canvas px-3 py-3 md:bottom-4 md:border-0 md:bg-transparent md:px-0">
      <div className="mx-auto flex w-full max-w-2xl gap-3">{children}</div>
    </div>
  );

  if (session.phase === "intro") {
    const verbs = group?.verbs ?? [];
    return (
      <div className="anim-slide-up mx-auto w-full max-w-2xl pb-44 md:pb-36">
        {header}
        <section className="top30-game-scene rounded-[32px] border border-line p-5 text-center">
          <div className="flex items-end justify-center gap-2">
            <SoulFox mood="thinking" size={76} />
            {verbs[0] && <Top30MonsterAvatar verbId={verbs[0].id} size={118} />}
          </div>
          <h2 dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-3 text-3xl font-black break-words">
            {worldTitle}
          </h2>
          <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mx-auto mt-3 max-w-xl text-lg font-semibold leading-relaxed break-words">
            {copy(
              lang,
              "نونو معاك. كل وحش هو فعل. ما غاديش يطيح بالقراية: خاصك تقول الصيغة المخبية بصوت عالي باش تضربو وتشدو.",
              "Nounou is with you. Every monster is a verb. Reading will not defeat it: say the hidden form aloud to hit and capture it.",
              "Nounou est avec toi. Chaque monstre est un verbe. Lire ne le battra pas : dis la forme cachée à voix haute pour le frapper et le capturer.",
            )}
          </p>
          {verbs.length > 0 && (
            <ol className="mt-5 grid grid-cols-5 gap-1">
              {verbs.map((verb) => (
                <li key={verb.id} className="min-w-0 rounded-2xl bg-surface/85 px-1 py-2">
                  <Top30MonsterAvatar verbId={verb.id} size={52} />
                  <span lang="fr" className="block truncate text-xs font-black">{verb.infinitive}</span>
                </li>
              ))}
            </ol>
          )}
          {group && (
            <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-4 font-black">
              {copy(lang, `في الأخير: ${group.bossDarija}`, `At the end: ${group.bossEnglish}`, `À la fin : ${group.bossFrancais}`)}
            </p>
          )}
        </section>
        {sticky(
          <Btn
            variant="primary"
            className="min-h-[68px] flex-1 text-xl"
            onClick={() => { sound("unlock"); onStateChange(beginTop30Battle(state)); }}
          >
            {copy(lang, "دخل للمعركة", "Enter the battle", "Entrer dans le combat")}
          </Btn>,
        )}
      </div>
    );
  }

  if (session.phase === "done") {
    const collected = group?.verbs ?? Object.keys(session.verbResults).map((id) => verbById[id]).filter(Boolean);
    return (
      <div className="anim-slide-up mx-auto w-full max-w-2xl pb-44 md:pb-36">
        {header}
        <section className="top30-game-scene relative overflow-hidden rounded-[32px] border border-line p-5 text-center">
          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center gap-2" aria-hidden>
            {["#178A4C", "#F59E0B", "#12809A", "#C026D3", "#D63A3A", "#2563EB"].map((color, i) => (
              <span key={color} className="confetti-piece" style={{ background: color, animationDelay: `${i * 90}ms` }} />
            ))}
          </div>
          <div className="flex items-end justify-center gap-3">
            <SoulFox mood="celebrating" size={92} />
            <svg className="top30-chest" width="104" height="92" viewBox="0 0 120 104" role="img" aria-label="reward chest">
              <path d="M18 48 Q60 8 102 48 L102 58 L18 58 Z" fill="#92400E" />
              <rect x="16" y="56" width="88" height="38" rx="8" fill="#B45309" />
              <rect x="16" y="56" width="88" height="10" fill="#F59E0B" />
              <rect x="52" y="48" width="16" height="24" rx="4" fill="#FDE68A" stroke="#92400E" strokeWidth="3" />
              <circle cx="60" cy="60" r="4" fill="#92400E" />
              <path d="M30 38 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="#FDE68A" />
              <path d="M88 28 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" fill="#FDE68A" />
            </svg>
          </div>
          <h2 dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-2 text-3xl font-black">
            {copy(lang, "فتحتي صندوق الكنز", "You opened the reward chest", "Tu as ouvert le coffre")}
          </h2>
          <p className="mt-3 text-4xl tracking-[0.18em]" aria-label={`${session.starsEarned}/3 stars`}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={i < session.starsEarned ? "top30-star-pop inline-block" : "inline-block opacity-30"} style={{ animationDelay: `${i * 160}ms` }}>
                {i < session.starsEarned ? "★" : "☆"}
              </span>
            ))}
          </p>
          <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-3 text-lg font-bold">
            {copy(lang, `ربحتي ${session.xpEarned} نقطة · أحسن سلسلة ${session.bestCombo}`, `Earned ${session.xpEarned} XP · best combo ${session.bestCombo}`, `${session.xpEarned} XP gagnés · meilleur combo ${session.bestCombo}`)}
          </p>
          <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-2 font-semibold text-muted">
            {copy(lang, "العالم اللي جاي تحل. الوحوش اللي شديتي ولات بطاقات عندك.", "The next world is unlocked. Captured monsters are now your cards.", "Le prochain monde est débloqué. Les monstres capturés sont tes cartes.")}
          </p>
          <ol className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {collected.slice(0, 6).map((verb) => (
              <li key={verb.id} className="rounded-3xl border border-line bg-surface p-3">
                <Top30MonsterAvatar verbId={verb.id} size={62} state="captured" />
                <p lang="fr" className="text-xl font-black break-words">{verb.infinitive}</p>
                <p dir="rtl" lang="ar" className="text-xl font-bold leading-snug break-words">{top30DarijaMeaning(verb)}</p>
                <p lang="en" className="text-xs font-semibold text-muted break-words">{verb.english}</p>
              </li>
            ))}
          </ol>
          <Btn variant="secondary" className="mt-5 min-h-[56px] w-full" onClick={() => { sound("tap"); onOpenCv(session.groupIndex); }}>
            {copy(lang, "بوابة السيرة الذاتية بهاد الأفعال", "CV portal with these verbs", "Portail CV avec ces verbes")}
          </Btn>
        </section>
        {sticky(
          <Btn variant="primary" className="min-h-[68px] flex-1 text-xl" onClick={() => { sound("chest"); onNextRecommended(); }}>
            {copy(lang, "العالم اللي جاي", "Next world", "Monde suivant")}
          </Btn>,
        )}
      </div>
    );
  }

  if (!step) return null;
  const verb = verbById[step.verbId];
  if (!verb) return null;
  const monster = top30Monster(verb.id);
  const feedback = session.feedback;
  const monsterState = feedback ? (feedback.known ? (feedback.captured ? "captured" : "hit") : "attack") : "idle";
  const health = step.boss ? session.bossHealth : session.monsterHealth[verb.id] ?? 100;
  const healthMax = step.boss ? session.bossMaxHealth : 100;
  const patternPronoun = step.pronoun ?? "je";
  const pattern = top30PatternParts(verb, patternPronoun, step.tense ?? "present");

  const grade = (known: boolean) => {
    if (!session.revealed || feedback) return;
    sound(known ? (step.boss ? "bossHit" : session.combo + 1 >= 3 ? "critical" : "success") : "wrong");
    onVerbResult(verb.id, known);
    onStateChange(gradeCurrent(state, known));
  };

  const reveal = () => {
    sound("reveal");
    onStateChange(revealCurrent(state));
  };

  const advance = () => {
    sound(session.index + 1 >= session.steps.length ? "chest" : "tap");
    onStateChange(advanceCurrent(state));
  };

  const answerBlock = (
    <div className="rounded-[28px] border border-ok bg-good p-5 text-center">
      <p lang="fr" className="text-3xl font-black leading-tight break-words sm:text-4xl">{step.answerFr}</p>
      <div className="mt-3"><Top30MeaningBlock verb={verb} big={false} /></div>
    </div>
  );

  let mission: React.ReactNode = null;
  if (step.kind === "anchor") {
    mission = (
      <div className="text-center">
        <p lang="fr" className="text-6xl font-black leading-none break-words sm:text-7xl">{verb.infinitive}</p>
        <div className="mt-3"><Top30MeaningBlock verb={verb} /></div>
        <p lang="fr" className="mx-auto mt-5 max-w-xl rounded-[24px] bg-surface2 px-4 py-4 text-2xl font-bold leading-snug break-words">
          {top30ExampleSentence(verb)}
        </p>
        <p className="mt-4 text-lg font-bold">
          <PatternForm verb={verb} pronoun="je" className="text-3xl font-black" />
        </p>
        <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-2 font-semibold text-muted break-words">
          {copy(lang, pattern.cueDarija, pattern.cueEnglish, pattern.cueFrancais)}
        </p>
      </div>
    );
  } else if (step.kind === "buildLadder") {
    const tokenOrder: Top30PronounId[] = ["nous", "je", "ilsElles", "tu", "vous", "ilElleOn"];
    mission = (
      <div>
        <div className="text-center">
          <p lang="fr" className="text-5xl font-black break-words">{verb.infinitive}</p>
          <div className="mt-2"><Top30MeaningBlock verb={verb} big={false} /></div>
        </div>
        <ol className="mt-5 grid gap-1.5">
          {TOP30_PRONOUNS.map((pronoun, index) => (
            <li key={pronoun.id} className={`flex min-h-[52px] flex-wrap items-center gap-x-3 rounded-2xl px-3 py-2 ${index < session.buildReveal ? "bg-good" : "bg-surface2"}`}>
              <span lang="fr" className="min-w-[104px] font-black text-muted">{pronoun.label}</span>
              {index < session.buildReveal ? (
                <PatternForm verb={verb} pronoun={pronoun.id} className="anim-pop text-2xl font-black break-words" />
              ) : (
                <span className="text-2xl font-black text-muted">…</span>
              )}
              <span dir="rtl" lang="ar" className="ms-auto text-sm font-semibold text-muted">{pronoun.darija}</span>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex flex-wrap justify-center gap-2" role="group" aria-label={copy(lang, "بطاقات الضمائر", "Pronoun tokens", "Jetons des pronoms")}>
          {tokenOrder.map((pronounId) => {
            const pronoun = top30Pronoun(pronounId);
            const used = TOP30_PRONOUNS.findIndex((item) => item.id === pronounId) < session.buildReveal;
            return (
              <button
                key={pronounId}
                type="button"
                disabled={used}
                onClick={() => {
                  const expected = TOP30_PRONOUNS[session.buildReveal]?.id;
                  if (pronounId === expected) {
                    sound("build");
                    setWrongTap(null);
                    onStateChange(tapBuildRow(state, pronounId));
                  } else {
                    sound("wrong");
                    setWrongTap(pronounId);
                  }
                }}
                className={`min-h-[56px] rounded-full border px-4 text-lg font-black ${used ? "border-line bg-surface2 opacity-35" : "border-accent bg-surface"} ${wrongTap === pronounId ? "anim-shake" : ""}`}
              >
                <span lang="fr">{pronoun.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  } else if (step.kind === "hideLadder") {
    mission = (
      <div>
        <div className="mb-4 text-center">
          <p lang="fr" className="text-5xl font-black break-words">{verb.infinitive}</p>
          <div className="mt-2"><Top30MeaningBlock verb={verb} big={false} /></div>
        </div>
        <FlipCard
          revealed={session.revealed}
          front={<LadderRows verb={verb} hidden />}
          back={<LadderRows verb={verb} hidden={false} />}
        />
      </div>
    );
  } else if (step.kind === "meaning" || step.kind === "bossMeaning") {
    const meaningFirst = step.meaningDirection === "meaningToVerb";
    mission = (
      <FlipCard
        revealed={session.revealed}
        front={(
          <div className="rounded-[28px] border border-line bg-surface2 p-6 text-center">
            {meaningFirst ? (
              <>
                <p dir="rtl" lang="ar" className="text-5xl font-black leading-snug break-words">{top30DarijaMeaning(verb)}</p>
                <p lang="en" className="mt-2 font-semibold text-muted">{verb.english}</p>
              </>
            ) : (
              <p lang="fr" className="text-6xl font-black break-words">{verb.infinitive}</p>
            )}
            <p className="mt-5 text-4xl" aria-hidden>?</p>
          </div>
        )}
        back={(
          <div className="rounded-[28px] border border-ok bg-good p-6 text-center">
            <p lang="fr" className="text-6xl font-black break-words">{verb.infinitive}</p>
            <div className="mt-3"><Top30MeaningBlock verb={verb} /></div>
          </div>
        )}
      />
    );
  } else if (step.kind === "flip") {
    const source = step.sourcePronoun ?? "je";
    const target = step.pronoun ?? "nous";
    mission = (
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          <div className="top30-portal grid min-h-[112px] min-w-[112px] place-items-center rounded-full border border-line bg-surface2 p-3">
            <div>
              <p lang="fr" className="text-sm font-black text-muted">{top30Pronoun(source).label}</p>
              <p lang="fr" className="text-xl font-black break-words">{top30PronounForm(verb, source)}</p>
            </div>
          </div>
          <span className="text-4xl font-black" aria-hidden>→</span>
          <button
            type="button"
            onClick={session.revealed ? undefined : reveal}
            aria-label={copy(lang, "بين الجواب من بعد ما تقولو", "Reveal after saying it", "Révéler après l'avoir dit")}
            className="top30-portal grid min-h-[112px] min-w-[112px] place-items-center rounded-full border border-accent bg-surface p-3"
          >
            <div>
              <p lang="fr" className="text-sm font-black text-muted">{top30Pronoun(target).label}</p>
              <p lang="fr" className="text-2xl font-black">{session.revealed ? top30PronounForm(verb, target) : "?"}</p>
            </div>
          </button>
        </div>
        {session.revealed && <div className="mt-5">{answerBlock}</div>}
      </div>
    );
  } else if (step.kind === "timeJourney") {
    const pronoun = step.pronoun ?? "je";
    const rows = top30Timeline(verb, pronoun);
    mission = (
      <div>
        <div className="mb-4 text-center">
          <p lang="fr" className="text-4xl font-black break-words">
            {step.timeMode === "timeAcrossPronouns" ? "Aujourd'hui" : `${top30Pronoun(pronoun).label} · ${verb.infinitive}`}
          </p>
          <div className="mt-2"><Top30MeaningBlock verb={verb} big={false} /></div>
        </div>
        {step.timeMode === "timeAcrossPronouns" ? (
          <ol className="grid gap-2 sm:grid-cols-2">
            {TOP30_PRONOUNS.map((item, index) => {
              const open = index < session.gateReveal;
              const nextGate = index === session.gateReveal;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={open || Boolean(feedback)}
                    onClick={() => {
                      if (nextGate) {
                        sound(index === 5 ? "reveal" : "build");
                        setWrongTap(null);
                        onStateChange(revealGate(state));
                      } else {
                        sound("wrong");
                        setWrongTap(item.id);
                      }
                    }}
                    className={`min-h-[104px] w-full rounded-[24px] border p-4 text-start ${open ? "top30-gate-open border-ok bg-good" : "top30-gate border-accent bg-surface2"} ${wrongTap === item.id ? "anim-shake" : ""}`}
                    style={{ animationDelay: `${index * 140}ms` }}
                  >
                    <span lang="fr" className="block text-sm font-black uppercase tracking-wide text-muted">Aujourd&apos;hui · {item.label}</span>
                    <span lang="fr" className="mt-2 block text-xl font-black leading-snug break-words">
                      {open ? top30PronounForm(verb, item.id) : `${item.label} …`}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        ) : (
          <ol className="grid gap-2 sm:grid-cols-2">
            {rows.map((row, index) => {
              const open = index < session.gateReveal;
              const nextGate = index === session.gateReveal;
              return (
                <li key={row.tense}>
                  <button
                    type="button"
                    disabled={open || Boolean(feedback)}
                    onClick={() => {
                      if (nextGate) {
                        sound(index === 3 ? "reveal" : "build");
                        setWrongTap(null);
                        onStateChange(revealGate(state));
                      } else {
                        sound("wrong");
                        setWrongTap(row.tense);
                      }
                    }}
                    className={`min-h-[118px] w-full rounded-[24px] border p-4 text-start ${open ? "top30-gate-open border-ok bg-good" : "top30-gate border-accent bg-surface2"} ${wrongTap === row.tense ? "anim-shake" : ""}`}
                    style={{ animationDelay: `${index * 180}ms` }}
                  >
                    <span lang="fr" className="block text-sm font-black uppercase tracking-wide text-muted">{TOP30_TENSE_MARKERS[row.tense]}</span>
                    <span lang="fr" className="mt-2 block text-xl font-black leading-snug break-words">
                      {open ? row.sentence : `${top30Pronoun(pronoun).label} …`}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    );
  } else {
    mission = (
      <FlipCard
        revealed={session.revealed}
        front={(
          <div className="rounded-[28px] border border-line bg-surface2 p-6 text-center">
            <p lang="fr" className="text-3xl font-black leading-tight break-words sm:text-4xl">{step.promptFr}</p>
            <p className="mt-5 text-4xl" aria-hidden>?</p>
          </div>
        )}
        back={answerBlock}
      />
    );
  }

  const isReading = step.kind === "anchor" || step.kind === "buildLadder";
  const canAdvanceReading = step.kind === "anchor" || session.buildReveal >= 6;

  return (
    <div className="anim-slide-up mx-auto w-full max-w-2xl pb-44 md:pb-36">
      {header}
      <section
        className="top30-game-scene top30-swipe-card rounded-[32px] border border-line p-4 sm:p-6"
        onPointerDown={(event) => { swipeStartX.current = event.clientX; }}
        onPointerUp={(event) => {
          if (swipeStartX.current === null || !session.revealed || feedback || isReading) return;
          const delta = event.clientX - swipeStartX.current;
          swipeStartX.current = null;
          if (delta > 72) grade(true);
          else if (delta < -72) grade(false);
        }}
      >
        <div className="flex items-start gap-3">
          <div className="relative shrink-0 text-center">
            <Top30MonsterAvatar verbId={verb.id} size={step.boss ? 138 : 112} boss={step.boss} state={monsterState} />
            {feedback?.known && (
              <span className="top30-damage-float absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-badTint px-3 py-1 font-black text-bad">
                -{feedback.damage}
              </span>
            )}
            <p lang="fr" className="font-black">{step.boss && group ? group.bossFrancais : monster.name}</p>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-2">
              <SoulFox mood={feedback ? (feedback.known ? "happy" : "thinking") : "thinking"} size={54} />
              <div className="min-w-0 rounded-2xl rounded-ss-sm border border-line bg-surface px-3 py-2">
                <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="font-black break-words">
                  {missionTitle(lang, step)}
                </p>
                <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-1 font-semibold leading-relaxed break-words">
                  {feedback
                    ? feedback.known
                      ? feedback.captured
                        ? copy(lang, "شديتي الوحش. ولى بطاقة عندك.", "Monster captured. It is your card now.", "Monstre capturé. C'est ta carte maintenant.")
                        : feedback.critical
                          ? copy(lang, "ضربة قوية. كمل هاكا.", "Critical hit. Keep going.", "Coup critique. Continue comme ça.")
                          : copy(lang, "ضربة مزيانة.", "Good hit.", "Bon coup.")
                      : copy(lang, "الوحش هجم، ولكن باقي عندك فرصة. غادي يرجع كوحش صغير.", "The monster attacked, but you still have a chance. It will return as a mini-boss.", "Le monstre a attaqué, mais tu as encore une chance. Il reviendra en mini-boss.")
                    : missionInstruction(lang, step)}
                </p>
              </div>
            </div>
            <div className="mt-3">
              <HealthBar value={health} max={healthMax} label={step.boss ? "Boss health" : `${monster.name} health`} />
              <p className="mt-1 text-sm font-black text-muted tabular-nums">{health}/{healthMax}</p>
            </div>
          </div>
        </div>

        <div className="mt-5">{mission}</div>

        {feedback && (
          <div className={`mt-5 rounded-[24px] border p-4 text-center anim-pop ${feedback.known ? "border-ok bg-good" : "border-line bg-badTint"}`} role="status">
            <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="text-xl font-black break-words">
              {feedback.known
                ? copy(lang, `صحيح · +${feedback.xpEarned} نقطة · سلسلة ${feedback.comboAfter}`, `Correct · +${feedback.xpEarned} XP · combo ${feedback.comboAfter}`, `Correct · +${feedback.xpEarned} XP · combo ${feedback.comboAfter}`)
                : copy(lang, "باقي صعيبة. شوف النمط وعاود قولها بصوت عالي.", "Still hard. Look at the pattern and say it aloud again.", "Encore difficile. Regarde le modèle et redis-la à voix haute.")}
            </p>
            {!feedback.known && (
              <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-2 font-semibold break-words">
                {copy(lang, pattern.cueDarija, pattern.cueEnglish, pattern.cueFrancais)}
              </p>
            )}
            {feedback.heartsRefilled && (
              <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-2 font-bold">
                {copy(lang, "القلوب تعمرات. اللعبة ما كتوقفش.", "Hearts refilled. The game never blocks you.", "Les cœurs sont remplis. Le jeu ne te bloque jamais.")}
              </p>
            )}
            {feedback.miniBossIn !== null && (
              <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-2 font-bold">
                {copy(lang, `الوحش الصغير غادي يرجع من بعد ${feedback.miniBossIn} مهمة.`, `Mini-boss returns in ${feedback.miniBossIn} mission(s).`, `Le mini-boss revient dans ${feedback.miniBossIn} mission(s).`)}
              </p>
            )}
          </div>
        )}

        {session.revealed && !feedback && !isReading && (
          <div className="mt-4">
            <VoiceRecorder key={step.id} lang={lang} resetKey={step.id} bare />
          </div>
        )}
      </section>

      {sticky(
        feedback ? (
          <Btn variant="primary" className="min-h-[68px] flex-1 text-xl" onClick={advance}>
            {copy(lang, "كمل المعركة", "Continue the battle", "Continuer le combat")}
          </Btn>
        ) : isReading ? (
          <Btn variant="primary" className="min-h-[68px] flex-1 text-xl" disabled={!canAdvanceReading} onClick={advance}>
            {step.kind === "anchor"
              ? copy(lang, "قريتها بصوت عالي، بدا المهمة", "I said it aloud, start the mission", "Je l'ai dit à voix haute, commencer")
              : copy(lang, "بنيت السلم، خبيه عليا", "Ladder built, hide it from me", "Échelle construite, cache-la")}
          </Btn>
        ) : !session.revealed ? (
          <Btn
            variant="primary"
            className="min-h-[68px] flex-1 text-xl"
            disabled={step.kind === "timeJourney" && session.gateReveal < (step.timeMode === "timeAcrossPronouns" ? 6 : 4)}
            onClick={reveal}
          >
            {copy(lang, "قلت الجواب بصوت عالي", "I said the answer aloud", "J'ai dit la réponse à voix haute")}
          </Btn>
        ) : (
          <>
            <Btn variant="secondary" className="min-h-[68px] flex-1 text-lg" onClick={() => grade(false)}>
              {copy(lang, "باقي صعيبة", "Still hard", "Encore difficile")}
            </Btn>
            <Btn variant="primary" className="min-h-[68px] flex-[1.35] text-xl" onClick={() => grade(true)}>
              {copy(lang, "عرفتها", "I knew it", "Je savais")}
            </Btn>
          </>
        ),
      )}
    </div>
  );
}
