"use client";

/**
 * Top 30 objective phrase game.
 * Level select: wooden tiles, stars, locks, pagination. Phrase drills and
 * board missions are tapped/built and checked by the app. No speaking,
 * recording, self-grading, typing, TTS or speech recognition in this game.
 */
import { useEffect, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { verbById, type MasterVerb } from "../data/verb-master";
import {
  TOP30_CONTINUE_MOVES,
  TOP30_CONTINUE_PRICE,
  TOP30_LEVELS_PER_PAGE,
  TOP30_LEVEL_NODES,
  TOP30_POWERUP_PRICES,
  TOP30_TENSE_MARKERS,
  top30AdvanceTeach,
  top30DueVerbIds,
  top30SetBuiltTiles,
  top30SetSelectedPos,
  top30AnswerMission,
  top30AnswerTeach,
  top30CurrentTeachStep,
  top30PatternNote,
  top30ScenarioForGroup,
  top30TenseChunk,
  top30AreAdjacent,
  top30BoardGoalMet,
  top30BuyPowerup,
  top30ClaimChest,
  top30CollectedTarget,
  top30ContinueAfterMission,
  top30ContinueWithCoins,
  top30CurrentMission,
  top30CurrentNodeIndex,
  top30DarijaMeaning,
  top30ExitMatch,
  top30FarmFriend,
  top30LevelNode,
  top30MethodCounts,
  top30MissionsMet,
  top30NextNodeId,
  top30PlaySwap,
  top30PosKey,
  top30PresentLadder,
  top30RestartMatch,
  top30Timeline,
  top30UseBlast,
  top30UseHint,
  top30UseShuffle,
  top30UseUndo,
  top30WiltingVerbIds,
  type Top30CascadeStep,
  type Top30MatchSession,
  type Top30MethodState,
  type Top30Mission,
  type Top30ObjectiveFields,
  type Top30Pos,
  type Top30PowerupId,
  type Top30PronounId,
  type Top30Tile,
  type Top30TileKind,
} from "../lib/top30-method";
import {
  loadTop30SoundMuted,
  playTop30Sound,
  saveTop30SoundMuted,
  startTop30Ambience,
  stopTop30Ambience,
  top30Haptic,
  type Top30SoundKind,
} from "../lib/top30-sound";
import { TOP30_PHRASE_CONTEXT_LABELS, top30PhrasesForVerb } from "../data/top30-phrases";

function copy(lang: HelpLang, darija: string, english: string, francais: string): string {
  return lang === "darija" ? darija : lang === "francais" ? francais : english;
}

function dirProps(lang: HelpLang) {
  return lang === "darija" ? { dir: "rtl" as const, lang: "ar" } : {};
}

/** Ambient farm loop after the first tap; stops on mute/unmount. */
function useFarmAmbience(muted: boolean) {
  useEffect(() => {
    if (muted) { stopTop30Ambience(); return; }
    const start = () => startTop30Ambience(false);
    window.addEventListener("pointerdown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      stopTop30Ambience();
    };
  }, [muted]);
}

export function Top30MeaningBlock({ verb, big = true }: { verb: MasterVerb; big?: boolean }) {
  return (
    <div className="min-w-0 text-center">
      <p dir="rtl" lang="ar" className={`${big ? "text-4xl" : "text-2xl"} font-bold leading-snug break-words`}>
        {top30DarijaMeaning(verb)}
      </p>
      <p lang="en" className="mt-1 text-sm font-semibold opacity-70 break-words">{verb.english}</p>
    </div>
  );
}

/* ---------------- glossy crop art (pure SVG) ---------------- */

export const TOP30_CROP_NAMES: Record<Top30TileKind, { darija: string; english: string; francais: string }> = {
  tomato: { darija: "ماطيشة", english: "tomatoes", francais: "tomates" },
  melon: { darija: "دلاح", english: "melons", francais: "pastèques" },
  eggplant: { darija: "دنجال", english: "eggplants", francais: "aubergines" },
  pumpkin: { darija: "يقطين", english: "pumpkins", francais: "citrouilles" },
  carrot: { darija: "خيزو", english: "carrots", francais: "carottes" },
  corn: { darija: "ذرة", english: "corn", francais: "maïs" },
  berry: { darija: "فراولة", english: "strawberries", francais: "fraises" },
};

export function Top30CropArt({ kind }: { kind: Top30TileKind }) {
  const shine = <ellipse cx="38" cy="34" rx="13" ry="8" fill="#FFFFFF" opacity=".55" transform="rotate(-24 38 34)" />;
  switch (kind) {
    case "tomato":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="tomato">
          <circle cx="50" cy="58" r="36" fill="#E63312" />
          <ellipse cx="50" cy="68" rx="29" ry="24" fill="#C81E0A" opacity=".45" />
          <path d="M50 26 Q40 12 26 16 Q38 24 44 30 Q46 16 50 10 Q54 16 56 30 Q62 24 74 16 Q60 12 50 26" fill="#2E9E3B" />
          <path d="M50 24 Q52 14 60 10" stroke="#1E7A28" strokeWidth="5" fill="none" strokeLinecap="round" />
          {shine}
        </svg>
      );
    case "melon":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="melon">
          <circle cx="50" cy="55" r="38" fill="#3FA33F" />
          <path d="M34 22 Q24 55 34 88 M50 17 Q42 55 50 93 M66 22 Q76 55 66 88" stroke="#1E7A28" strokeWidth="7" fill="none" strokeLinecap="round" opacity=".8" />
          <path d="M52 18 Q58 6 70 8 Q62 14 60 20" stroke="#2E9E3B" strokeWidth="4" fill="none" strokeLinecap="round" />
          {shine}
        </svg>
      );
    case "eggplant":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="eggplant">
          <path d="M58 30 Q88 44 82 72 Q76 96 48 94 Q22 92 24 66 Q26 40 58 30" fill="#6D28C9" />
          <path d="M58 30 Q88 44 82 72 Q78 88 62 93 Q80 60 58 30" fill="#4C1D95" opacity=".55" />
          <path d="M44 34 Q48 14 66 12 Q58 22 62 32 Q74 24 82 30 Q68 42 54 40 Q42 42 44 34" fill="#2E9E3B" />
          <ellipse cx="40" cy="56" rx="9" ry="16" fill="#FFFFFF" opacity=".4" transform="rotate(18 40 56)" />
        </svg>
      );
    case "pumpkin":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="pumpkin">
          <ellipse cx="50" cy="60" rx="40" ry="33" fill="#F58A07" />
          <path d="M34 32 Q24 60 34 88 M50 27 Q44 60 50 93 M66 32 Q76 60 66 88" stroke="#D96C02" strokeWidth="5" fill="none" opacity=".8" />
          <path d="M48 28 Q46 12 60 8 Q58 20 56 28 Z" fill="#2E7A28" />
          {shine}
        </svg>
      );
    case "carrot":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="carrot">
          <path d="M50 34 Q62 36 60 50 Q56 74 50 94 Q44 74 40 50 Q38 36 50 34" fill="#F97316" />
          <path d="M43 52 Q50 55 57 52 M45 66 Q50 68 55 66" stroke="#C2410C" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M50 34 Q40 16 26 14 Q38 28 44 34 Q46 14 54 6 Q56 22 54 34 Q64 18 76 16 Q64 30 56 36 Z" fill="#2E9E3B" />
          <ellipse cx="45" cy="48" rx="5" ry="10" fill="#FFFFFF" opacity=".45" transform="rotate(10 45 48)" />
        </svg>
      );
    case "corn":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="corn">
          <ellipse cx="50" cy="50" rx="24" ry="40" fill="#FACC15" />
          {[34, 46, 58, 70].map((y) => (
            <path key={y} d={`M28 ${y} Q50 ${y + 7} 72 ${y}`} stroke="#EAB308" strokeWidth="4" fill="none" />
          ))}
          {[40, 50, 60].map((x) => (
            <path key={x} d={`M${x} 14 Q${x - 3} 50 ${x} 86`} stroke="#EAB308" strokeWidth="4" fill="none" />
          ))}
          <path d="M30 88 Q16 60 24 34 Q34 58 38 84 Z M70 88 Q84 60 76 34 Q66 58 62 84 Z" fill="#2E9E3B" />
          {shine}
        </svg>
      );
    case "berry":
      return (
        <svg viewBox="0 0 100 100" role="img" aria-label="strawberry">
          <path d="M50 94 Q18 66 22 42 Q26 22 50 22 Q74 22 78 42 Q82 66 50 94" fill="#E6334D" />
          <path d="M50 94 Q18 66 22 42 Q24 30 34 25 Q30 58 50 94" fill="#BE123C" opacity=".5" />
          {[[38, 44], [52, 40], [64, 48], [44, 60], [58, 64], [50, 78]].map(([x, y]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="3" ry="4.5" fill="#FDE68A" />
          ))}
          <path d="M50 26 Q38 10 24 14 Q36 24 44 28 Q46 12 54 8 Q56 20 58 28 Q68 16 80 16 Q66 28 56 30 Z" fill="#2E9E3B" />
          {shine}
        </svg>
      );
  }
}

function StarIcon({ filled, size = 22 }: { filled: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        d="M12 2.5 L14.9 8.6 L21.5 9.5 L16.7 14.1 L17.9 20.7 L12 17.5 L6.1 20.7 L7.3 14.1 L2.5 9.5 L9.1 8.6 Z"
        fill={filled ? "#FACC15" : "#9CA3AF"}
        stroke={filled ? "#B45309" : "#6B7280"}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {filled && <path d="M12 4.5 L13.8 8.4 L12 10 L10.2 8.4 Z" fill="#FEF08A" />}
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden>
      <rect x="5" y="10" width="14" height="10" rx="2.5" fill="#78350F" stroke="#451A03" strokeWidth="1.6" />
      <path d="M8 10 V7.5 a4 4 0 0 1 8 0 V10" fill="none" stroke="#451A03" strokeWidth="2.4" />
      <circle cx="12" cy="14.6" r="1.9" fill="#FDE68A" />
      <rect x="11.2" y="14.6" width="1.6" height="3" rx=".8" fill="#FDE68A" />
    </svg>
  );
}

function ChestIcon({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect x="6" y="26" width="52" height="30" rx="5" fill="#92400E" stroke="#451A03" strokeWidth="3" />
      <path d="M6 30 Q6 12 32 12 Q58 12 58 30 Z" fill="#B45309" stroke="#451A03" strokeWidth="3" />
      <rect x="6" y="28" width="52" height="6" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
      <rect x="27" y="24" width="10" height="16" rx="3" fill="#FDE047" stroke="#B45309" strokeWidth="2.4" />
      <circle cx="32" cy="31" r="2.6" fill="#92400E" />
      <path d="M14 18 Q32 12 50 18" stroke="#FDE68A" strokeWidth="3" fill="none" opacity=".7" />
    </svg>
  );
}

function CoinIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="inline-block align-[-3px]">
      <circle cx="12" cy="12" r="10" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
      <circle cx="12" cy="12" r="6.5" fill="none" stroke="#F59E0B" strokeWidth="2" />
      <ellipse cx="9" cy="8" rx="3" ry="2" fill="#FEF9C3" opacity=".9" transform="rotate(-24 9 8)" />
    </svg>
  );
}

/* ---------------- farm friend avatar (CV + HUD) ---------------- */

export function Top30FarmAvatar({
  verbId,
  size = 132,
  state = "idle",
  locked = false,
  growth,
  wilting = false,
}: {
  verbId: string;
  size?: number;
  state?: "idle" | "happy" | "nudge" | "harvested";
  locked?: boolean;
  growth?: number;
  wilting?: boolean;
}) {
  const friend = top30FarmFriend(verbId);
  const color = locked ? "#A8A29E" : friend.color;
  const accent = locked ? "#78716C" : friend.accent;
  const stateClass = state === "happy" ? "top30-friend-happy"
    : state === "nudge" ? "top30-friend-nudge"
      : state === "harvested" ? "top30-friend-harvested" : "top30-friend";
  const horned = ["cow", "goat", "deer", "donkey", "rabbit", "horse"].includes(friend.feature);
  const eared = ["cat", "dog", "bear", "pig", "hedgehog", "mole", "owl"].includes(friend.feature);
  const beaked = ["duck", "swan", "chicken", "rooster", "turkey", "owl", "parrot", "stork"].includes(friend.feature);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={`${friend.nameEnglish} · ${friend.produceEnglish}`}
      className={`${stateClass} shrink-0 ${locked ? "opacity-50 grayscale" : ""} ${wilting ? "saturate-[.65]" : ""}`}
    >
      <ellipse cx="60" cy="108" rx="42" ry="8" fill="#65A30D" opacity=".35" />
      {friend.kind === "crop" ? (
        <>
          <path d="M60 112 Q58 82 60 58" stroke="#15803D" strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M60 92 Q34 84 28 62 Q54 64 60 84 Z" fill="#22C55E" />
          <path d="M60 84 Q86 76 92 54 Q66 56 60 76 Z" fill="#16A34A" />
          <circle cx="60" cy="42" r="27" fill={color} stroke={accent} strokeWidth="3" />
          <circle cx="60" cy="42" r="15" fill={accent} opacity=".85" />
          <circle cx="52" cy="38" r="3.4" fill="#1F2937" />
          <circle cx="68" cy="38" r="3.4" fill="#1F2937" />
          <path d="M52 48 Q60 55 68 48" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          {horned && (
            <>
              <path d="M36 36 Q18 24 28 8 Q42 18 44 34 Z" fill="#FDE68A" stroke={accent} strokeWidth="2" />
              <path d="M84 36 Q102 24 92 8 Q78 18 76 34 Z" fill="#FDE68A" stroke={accent} strokeWidth="2" />
            </>
          )}
          {eared && (
            <>
              <circle cx="34" cy="36" r="15" fill={color} stroke={accent} strokeWidth="2.5" />
              <circle cx="86" cy="36" r="15" fill={color} stroke={accent} strokeWidth="2.5" />
              <circle cx="34" cy="36" r="7" fill="#FBCFE8" />
              <circle cx="86" cy="36" r="7" fill="#FBCFE8" />
            </>
          )}
          {(friend.feature === "chicken" || friend.feature === "rooster" || friend.feature === "turkey") && (
            <>
              <circle cx="48" cy="25" r="9" fill="#DC2626" />
              <circle cx="61" cy="20" r="10" fill="#EF4444" />
              <circle cx="73" cy="26" r="8" fill="#DC2626" />
            </>
          )}
          {friend.feature === "bee" && (
            <>
              <ellipse cx="26" cy="52" rx="18" ry="10" fill="#E0F2FE" opacity=".9" transform="rotate(-28 26 52)" />
              <ellipse cx="94" cy="52" rx="18" ry="10" fill="#E0F2FE" opacity=".9" transform="rotate(28 94 52)" />
            </>
          )}
          <ellipse cx="60" cy="66" rx="38" ry="36" fill={color} stroke={accent} strokeWidth="3" />
          {friend.feature === "cow" && (
            <>
              <ellipse cx="38" cy="58" rx="12" ry="9" fill={accent} opacity=".7" />
              <ellipse cx="84" cy="50" rx="9" ry="12" fill={accent} opacity=".6" />
            </>
          )}
          {friend.feature === "bee" && (
            <path d="M30 66 Q60 78 90 66 L90 80 Q60 92 30 80 Z" fill={accent} opacity=".85" />
          )}
          <circle cx="46" cy="60" r="4.6" fill="#1F2937" />
          <circle cx="74" cy="60" r="4.6" fill="#1F2937" />
          <circle cx="47.6" cy="58.4" r="1.6" fill="#FFFFFF" />
          <circle cx="75.6" cy="58.4" r="1.6" fill="#FFFFFF" />
          <ellipse cx="36" cy="74" rx="7" ry="4.5" fill="#F9A8D4" opacity=".8" />
          <ellipse cx="84" cy="74" rx="7" ry="4.5" fill="#F9A8D4" opacity=".8" />
          {beaked ? (
            <path d="M48 72 L72 72 L60 86 Z" fill="#F97316" stroke="#C2410C" strokeWidth="2" strokeLinejoin="round" />
          ) : (
            <>
              <ellipse cx="60" cy="82" rx="16" ry="11" fill="#FFF7ED" opacity=".9" />
              <circle cx="54" cy="80" r="2.6" fill={accent} />
              <circle cx="66" cy="80" r="2.6" fill={accent} />
              <path d="M52 88 Q60 94 68 88" stroke="#1F2937" strokeWidth="3" fill="none" strokeLinecap="round" />
            </>
          )}
        </>
      )}
      {growth !== undefined && growth > 0 && growth < 100 && (
        <g>
          <path d="M96 104 Q96 92 100 86" stroke="#15803D" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M100 88 Q88 86 86 76 Q96 78 100 84 Z" fill="#22C55E" />
          <path d="M100 86 Q110 80 112 70 Q102 74 100 82 Z" fill="#16A34A" />
        </g>
      )}
      {wilting && <path d="M102 30 Q112 44 102 52 Q92 44 102 30" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />}
    </svg>
  );
}

/* ---------------- compact ladder + timeline (intro card, CV) ---------------- */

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
    <ol className="grid grid-cols-2 gap-1.5" aria-label={copy(lang, "سلم الضمائر", "Pronoun ladder", "Échelle des pronoms")}>
      {top30PresentLadder(verb).map(({ pronoun, form }) => {
        const active = selected === pronoun.id;
        const inner = (
          <>
            <span lang="fr" className="block text-base font-black leading-tight break-words">{form}</span>
            <span dir="rtl" lang="ar" className="block text-xs font-semibold opacity-60">{pronoun.darija}</span>
          </>
        );
        const className = `min-h-[52px] w-full rounded-2xl border-2 px-3 py-2 text-start ${
          active ? "border-[#65A30D] bg-[#ECFCCB]" : "border-[#E7C48A] bg-[#FFF7E0]"
        }`;
        return (
          <li key={pronoun.id}>
            {onSelect ? (
              <button type="button" onClick={() => onSelect(pronoun.id)} aria-pressed={active} className={className}>
                {inner}
              </button>
            ) : (
              <div className={className}>{inner}</div>
            )}
          </li>
        );
      })}
    </ol>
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
    <ol className="grid gap-1.5">
      {top30Timeline(verb, pronoun).map((row) => (
        <li key={row.tense} className="flex flex-wrap items-baseline gap-x-3 rounded-2xl border-2 border-[#E7C48A] bg-[#FFF7E0] px-3 py-2">
          <span lang="fr" className="text-xs font-black uppercase tracking-wide text-[#92400E]">{row.marker}</span>
          <span lang="fr" className="text-lg font-bold leading-snug break-words">{row.sentence}</span>
        </li>
      ))}
    </ol>
  );
}

/* ---------------- level select ---------------- */

const POWERUP_META: Record<Top30PowerupId, {
  icon: string; darija: string; english: string; francais: string;
  descDarija: string; descEnglish: string; descFrancais: string;
}> = {
  undo: { icon: "↩", darija: "رجع حركة", english: "Undo", francais: "Annuler",
    descDarija: "رجع آخر حركة في اللوحة", descEnglish: "Take back your last board move", descFrancais: "Annule ton dernier coup" },
  hint: { icon: "💡", darija: "تلميح", english: "Hint", francais: "Indice",
    descDarija: "يوريك حركة ممكنة في اللوحة", descEnglish: "Shows one possible swap", descFrancais: "Montre un échange possible" },
  shuffle: { icon: "🔀", darija: "خلط", english: "Shuffle", francais: "Mélanger",
    descDarija: "يخلط اللوحة من جديد", descEnglish: "Shuffles the whole board", descFrancais: "Mélange tout le plateau" },
  blast: { icon: "⭐", darija: "انفجار نجمة", english: "Star blast", francais: "Explosion étoile",
    descDarija: "يفجر مربع 3×3 في اللوحة", descEnglish: "Explodes a 3×3 patch", descFrancais: "Explose un carré 3×3" },
};

export function Top30LevelSelect({
  lang,
  state,
  onStateChange,
  onOpenLevel,
  onOpenReview,
  onOpenCv,
  onOpenReference,
  dailyBonusCoins,
  appXp,
  appStreakDays,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  onStateChange: (next: Top30MethodState) => void;
  onOpenLevel: (nodeId: string) => void;
  onOpenReview: () => void;
  onOpenCv: () => void;
  onOpenReference: () => void;
  dailyBonusCoins?: number;
  appXp?: number;
  appStreakDays?: number;
}) {
  const counts = top30MethodCounts(state);
  const currentIndex = top30CurrentNodeIndex(state);
  const pageCount = Math.ceil(TOP30_LEVEL_NODES.length / TOP30_LEVELS_PER_PAGE);
  const [page, setPage] = useState(() => Math.floor(currentIndex / TOP30_LEVELS_PER_PAGE));
  const [shopOpen, setShopOpen] = useState(false);
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [fetePreview, setFetePreview] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  useEffect(() => { setMuted(loadTop30SoundMuted()); }, []);
  const sound = (kind: Top30SoundKind) => playTop30Sound(kind, muted);
  useFarmAmbience(muted);
  const wilting = new Set(top30WiltingVerbIds(state));
  const dueIds = top30DueVerbIds(state);
  const reviewCount = new Set([...dueIds, ...wilting]).size;
  const nodes = TOP30_LEVEL_NODES.slice(page * TOP30_LEVELS_PER_PAGE, (page + 1) * TOP30_LEVELS_PER_PAGE);
  const resume = state.matchSession
    && state.matchSession.phase !== "won" && state.matchSession.phase !== "lost"
    ? state.matchSession : null;

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    saveTop30SoundMuted(next);
    if (!next) { playTop30Sound("tap", false); startTop30Ambience(false); }
  };

  return (
    <div className="m3-shell m3-level-select" aria-label={copy(lang, "اختار المستوى", "Select level", "Choisir le niveau")}>
      <div className="m3-level-inner relative z-10 px-3 pb-4 pt-5 sm:px-6 sm:pb-5 sm:pt-7">
        <div className="m3-banner-wrap">
          <span className="m3-banner-post" aria-hidden />
          <div className="m3-banner">
            <h3 {...dirProps(lang)} className="text-3xl font-black leading-tight">
              {copy(lang, "اختار المستوى", "Select Level", "Choisir le niveau")}
            </h3>
            <p {...dirProps(lang)} className="mt-0.5 text-sm font-bold text-[#ECFCCB]">
              {copy(
                lang,
                "ثلاثين فعل، جمل من الحياة اليومية",
                "30 verbs · daily-life phrases",
                "30 verbes · phrases du quotidien",
              )}
            </p>
          </div>
          <span className="m3-banner-post" aria-hidden />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="m3-chip"><CoinIcon /> {state.coins}</span>
          <span className="m3-chip">★ {counts.stars}/{TOP30_LEVEL_NODES.length * 3}</span>
          <span className="m3-chip">XP {appXp ?? state.totalXp}</span>
          <span className="m3-chip">
            ☀ {appStreakDays ?? state.streakDays} {copy(lang, "أيام", "days", "jours")}
          </span>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={copy(lang, muted ? "شعل الصوت" : "سكت الصوت", muted ? "Unmute" : "Mute", muted ? "Activer le son" : "Couper le son")}
            aria-pressed={muted}
            className="m3-chip min-h-[44px]"
          >
            {muted ? "🔇" : "🔊"}
          </button>
        </div>

        {dailyBonusCoins ? (
          <p {...dirProps(lang)} role="status" className="mx-auto mt-3 w-fit rounded-full bg-[#FEF3C7] px-4 py-1.5 font-black text-[#92400E]">
            {copy(
              lang,
              `حصاد اليوم: +${dailyBonusCoins} عملات`,
              `Daily harvest: +${dailyBonusCoins} coins`,
              `Récolte du jour : +${dailyBonusCoins} pièces`,
            )}
          </p>
        ) : null}

        <p {...dirProps(lang)} className="mx-auto mt-3 max-w-md rounded-2xl bg-[#052E16]/70 px-3 py-2 text-center text-sm font-bold text-[#ECFCCB]">
          {copy(
            lang,
            "كل خمسة أفعال كيجي من بعدهم مهرجان: محادثة من الحياة كتستعملهم كاملين وكتحل المجموعة اللي جاية. القفل يعني كمل اللي قبلو.",
            "After every 5 verbs comes a festival: a real-life conversation using all five. It unlocks the next group. A lock means finish the level before it.",
            "Après 5 verbes vient une fête : une conversation réelle avec les cinq. Elle débloque le groupe suivant. Un cadenas veut dire : termine le niveau d'avant.",
          )}
        </p>

        <button
          type="button"
          className="m3-green-btn mt-3 w-full text-lg"
          onClick={() => {
            sound("tap");
            if (!resume && reviewCount > 0) onOpenReview();
            else onOpenLevel(resume?.nodeId ?? TOP30_LEVEL_NODES[currentIndex].id);
          }}
        >
          ▶ {resume
            ? copy(lang, "كمل منين وقفتي", "Continue where you stopped", "Continuer où tu t'es arrêté")
            : reviewCount > 0
              ? copy(lang, `مراجعة اليوم أولا (${reviewCount})`, `Today's review first (${reviewCount})`, `Révision du jour d'abord (${reviewCount})`)
              : copy(lang, "كمل المستوى الحالي", "Continue current level", "Continuer le niveau actuel")}
        </button>

        <div className="m3-level-grid mt-5 grid grid-cols-4 gap-x-2.5 gap-y-5 sm:gap-x-3 sm:gap-y-6" role="list">
          {nodes.map((node) => {
            const locked = node.nodeIndex > state.unlockedNode;
            const stars = state.levelStars[node.id] ?? 0;
            const isCurrent = node.nodeIndex === currentIndex && !locked;
            const verb = node.verbId ? verbById[node.verbId] : null;
            const needsWater = verb ? wilting.has(verb.id) || state.reviewVerbIds.includes(verb.id) : false;
            const label = node.kind === "boss"
              ? copy(lang, `مهرجان الحصاد ${node.groupIndex + 1}`, `Harvest festival ${node.groupIndex + 1}`, `Fête de récolte ${node.groupIndex + 1}`)
              : `${copy(lang, "المستوى", "Level", "Niveau")} ${node.levelNumber} · ${verb?.infinitive ?? ""}`;
            return (
              <div key={node.id} role="listitem" className="min-w-0">
                <button
                  type="button"
                  aria-label={locked ? `${label} · ${copy(lang, "مسدود، اضغط باش تشوف علاش", "locked, tap to see why", "verrouillé, touche pour voir pourquoi")}` : label}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => {
                    if (locked) { sound("tap"); setFetePreview(node.groupIndex); return; }
                    sound("unlock"); onOpenLevel(node.id);
                  }}
                  className={`m3-wood-tile ${locked ? "is-locked" : ""} ${node.kind === "boss" ? "is-boss" : ""} ${isCurrent ? "is-current" : ""}`}
                >
                  <span className="m3-level-stars" aria-hidden>
                    {[0, 1, 2].map((i) => (
                      <span key={i} className={i === 1 ? "mid" : ""}>
                        <StarIcon filled={stars > i} size={i === 1 ? 24 : 19} />
                      </span>
                    ))}
                  </span>
                  {locked ? (
                    <LockIcon />
                  ) : node.kind === "boss" ? (
                    <span className="m3-chest"><ChestIcon size={42} /></span>
                  ) : (
                    <span className="m3-level-number text-4xl font-black leading-none" style={{ textShadow: "0 3px 0 rgb(69 26 3 / .8)" }}>
                      {node.levelNumber}
                    </span>
                  )}
                  {needsWater && !locked && (
                    <span className="absolute -right-1 -top-2 text-lg" aria-hidden>💧</span>
                  )}
                </button>
                <p
                  lang={verb ? "fr" : undefined}
                  dir={verb ? "ltr" : dirProps(lang).dir}
                  className={`mt-1.5 truncate text-center text-[13px] font-black leading-tight ${locked ? "text-[#D6D3D1]/70" : "text-[#FEF9C3]"}`}
                  style={{ textShadow: "0 1px 2px rgb(0 0 0 / .6)" }}
                >
                  {verb ? verb.infinitive : copy(lang, "مهرجان: محادثة", "Festival: scenario", "Fête : scénario")}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3" dir="ltr">
          <button
            type="button"
            className="m3-arrow"
            disabled={page === 0}
            aria-label={copy(lang, "الصفحة اللي قبل", "Previous page", "Page précédente")}
            onClick={() => { sound("tap"); setPage((p) => Math.max(0, p - 1)); }}
          >
            <span aria-hidden className="text-2xl font-black">‹</span>
          </button>
          <div className="flex items-center gap-2.5">
            {Array.from({ length: pageCount }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${copy(lang, "صفحة", "Page", "Page")} ${i + 1}`}
                aria-current={page === i ? "true" : undefined}
                className={`m3-dot ${page === i ? "is-on" : ""}`}
                onClick={() => { sound("tap"); setPage(i); }}
              />
            ))}
          </div>
          <button
            type="button"
            className="m3-arrow flip"
            disabled={page >= pageCount - 1}
            aria-label={copy(lang, "الصفحة اللي جاية", "Next page", "Page suivante")}
            onClick={() => { sound("tap"); setPage((p) => Math.min(pageCount - 1, p + 1)); }}
          >
            <span aria-hidden className="text-2xl font-black">‹</span>
          </button>
        </div>

        <div className="m3-level-actions mt-3 flex flex-wrap justify-center gap-2">
          {reviewCount > 0 && (
            <button type="button" className="m3-wood-btn" onClick={() => { sound("water"); onOpenReview(); }}>
              💧 {copy(lang, `سقي المراجعة (${reviewCount})`, `Watering review (${reviewCount})`, `Arrosage (${reviewCount})`)}
            </button>
          )}
          <button type="button" className="m3-wood-btn" onClick={() => { sound("shop"); setShopOpen(true); }}>
            🛒 {copy(lang, "الحانوت", "Shop", "Boutique")}
          </button>
          <button type="button" className="m3-wood-btn" onClick={() => { sound("bonus"); setCollectionOpen(true); }}>
            🃏 {copy(lang, `بطاقاتي (${state.harvestedVerbIds.length})`, `My cards (${state.harvestedVerbIds.length})`, `Mes cartes (${state.harvestedVerbIds.length})`)}
          </button>
          <button type="button" className="m3-wood-btn" onClick={() => { sound("tap"); onOpenCv(); }}>
            {copy(lang, "نهضر على السيرة الذاتية", "Talk about my CV", "Parler de mon CV")}
          </button>
          <button type="button" className="m3-wood-btn" onClick={() => { sound("tap"); onOpenReference(); }}>
            {copy(lang, "مرجع", "Reference", "Référence")}
          </button>
        </div>
      </div>

      {collectionOpen && (
        <div className="m3-overlay m3-overlay-fixed" role="dialog" aria-modal="true" aria-label={copy(lang, "بطاقات الأفعال", "Verb cards", "Cartes de verbes")}>
          <div className="m3-card">
            <h4 {...dirProps(lang)} className="text-center text-2xl font-black">
              🃏 {copy(lang, "بطاقات الأفعال اللي جمعتي", "Your collected verb cards", "Tes cartes de verbes")}
            </h4>
            {state.harvestedVerbIds.length === 0 ? (
              <p {...dirProps(lang)} className="mt-3 text-center font-bold opacity-70">
                {copy(lang, "كمل مستوى وغادي تجمع أول بطاقة.", "Finish a level to collect your first card.", "Termine un niveau pour ta première carte.")}
              </p>
            ) : (
              <ul className="mt-3 grid grid-cols-2 gap-2">
                {state.harvestedVerbIds.map((verbId) => {
                  const verb = verbById[verbId];
                  if (!verb) return null;
                  return (
                    <li key={verbId} className="m3-collection-card">
                      <Top30FarmAvatar verbId={verbId} size={52} state="happy" />
                      <span lang="fr" className="block text-xl font-black">{verb.infinitive}</span>
                      <span dir="rtl" lang="ar" className="block font-bold">{top30DarijaMeaning(verb)}</span>
                      <span lang="en" className="block text-xs font-semibold opacity-60">{verb.english}</span>
                      {(() => {
                        const best = top30PhrasesForVerb(verbId)[0];
                        return best ? (
                          <>
                            <span lang="fr" className="mt-1 block text-sm font-black leading-snug">{best.fr}</span>
                            <span dir="rtl" lang="ar" className="block text-sm font-bold opacity-80">{best.darija}</span>
                          </>
                        ) : null;
                      })()}
                    </li>
                  );
                })}
              </ul>
            )}
            <button type="button" className="m3-green-btn mt-4 w-full" onClick={() => setCollectionOpen(false)}>
              {copy(lang, "سد", "Close", "Fermer")}
            </button>
          </div>
        </div>
      )}

      {fetePreview !== null && (
        <div className="m3-overlay m3-overlay-fixed" role="dialog" aria-modal="true" aria-label={copy(lang, "معاينة المهرجان", "Festival preview", "Aperçu de la fête")}>
          <div className="m3-card text-center">
            <span className="m3-chest"><ChestIcon size={64} /></span>
            <h4 {...dirProps(lang)} className="mt-2 text-2xl font-black">
              🎉 {copy(lang, top30ScenarioForGroup(fetePreview).titleDarija, top30ScenarioForGroup(fetePreview).titleEnglish, top30ScenarioForGroup(fetePreview).titleFrancais)}
            </h4>
            <p {...dirProps(lang)} className="mt-2 font-bold opacity-80">
              {copy(
                lang,
                "محادثة من الحياة اليومية بعشرة أجوبة، كتستعمل الأفعال الخمسة كاملين. باش تحلها: كمل المستويات اللي قبلها.",
                "A real-life conversation with 10 replies using all five verbs. To unlock: finish the levels before it.",
                "Une conversation réelle en 10 réponses avec les cinq verbes. Pour débloquer : termine les niveaux d'avant.",
              )}
            </p>
            <p lang="fr" className="mt-2 font-black">
              {top30ScenarioForGroup(fetePreview).lines[0]?.promptFr}
            </p>
            <button type="button" className="m3-green-btn mt-4 w-full" onClick={() => setFetePreview(null)}>
              {copy(lang, "فهمت", "Got it", "Compris")}
            </button>
          </div>
        </div>
      )}

      {shopOpen && (
        <div className="m3-overlay m3-overlay-fixed" role="dialog" aria-modal="true" aria-label={copy(lang, "الحانوت", "Shop", "Boutique")}>
          <div className="m3-card">
            <h4 {...dirProps(lang)} className="text-center text-2xl font-black">
              🛒 {copy(lang, "حانوت المزرعة", "Farm shop", "Boutique de la ferme")}
            </h4>
            <p className="mt-1 text-center font-black text-[#92400E]">
              <CoinIcon /> {state.coins} {copy(lang, "عملات", "coins", "pièces")}
            </p>
            <div className="mt-4 grid gap-2">
              {(Object.keys(POWERUP_META) as Top30PowerupId[]).map((id) => {
                const meta = POWERUP_META[id];
                const price = TOP30_POWERUP_PRICES[id];
                return (
                  <div key={id} className="flex items-center gap-3 rounded-2xl border-2 border-[#E7C48A] bg-[#FFF7E0] px-3 py-2">
                    <span className="text-2xl" aria-hidden>{meta.icon}</span>
                    <span {...dirProps(lang)} className="min-w-0 flex-1 font-black">
                      {copy(lang, meta.darija, meta.english, meta.francais)}
                      <span className="block text-sm font-bold opacity-70">
                        {copy(lang, meta.descDarija, meta.descEnglish, meta.descFrancais)}
                      </span>
                      <span className="block text-sm font-bold opacity-60">
                        {copy(lang, "عندك", "You have", "Tu as")} {state.powerups[id]}
                      </span>
                    </span>
                    <button
                      type="button"
                      disabled={state.coins < price}
                      className="m3-wood-btn min-h-[44px]"
                      onClick={() => { sound("coin"); onStateChange(top30BuyPowerup(state, id)); }}
                    >
                      <CoinIcon size={16} /> {price}
                    </button>
                  </div>
                );
              })}
            </div>
            <button type="button" className="m3-green-btn mt-4 w-full" onClick={() => setShopOpen(false)}>
              {copy(lang, "سد الحانوت", "Close shop", "Fermer")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- board game ---------------- */

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function reducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

const PARTICLE_COLORS = ["#FACC15", "#4ADE80", "#F97316", "#38BDF8", "#F472B6"];
const PARTICLE_DIRS = [
  [-34, -30], [0, -42], [34, -30], [-40, 6], [40, 6], [-24, 30], [24, 30],
] as const;

type ObjectiveItem = Top30ObjectiveFields & {
  id: string;
  promptFr: string;
  answerFr: string;
};

function HighlightedPhrase({ text, form }: { text: string; form?: string }) {
  if (!form || !text.includes(form)) return <>{text}</>;
  const [before, ...rest] = text.split(form);
  return (
    <>
      {before}
      <mark className="rounded-md bg-[#FDE68A] px-1 text-[#451A03]">{form}</mark>
      {rest.join(form)}
    </>
  );
}

function drillInstruction(lang: HelpLang, item: ObjectiveItem): string {
  switch (item.drill) {
    case "buildPhrase":
      return copy(lang, "رتب الكلمات باش تصاوب الجملة", "Tap the words in order to build the phrase", "Touche les mots dans l'ordre pour construire la phrase");
    case "meaningMatch":
      return copy(lang, "اختار الجملة اللي عندها هاد المعنى", "Choose the phrase with this meaning", "Choisis la phrase avec ce sens");
    case "dialogueReply":
    case "scenarioReply":
      return copy(lang, "اختار الجواب الصحيح للمحادثة", "Choose the correct reply", "Choisis la bonne réponse");
    case "pronounFlip":
      return copy(lang, "بدل الضمير واختار الجملة الصحيحة", "Change the pronoun and choose the correct phrase", "Change le pronom et choisis la bonne phrase");
    case "tenseTransform":
      return copy(lang, "شوف كلمة الوقت واختار الشكل الصحيح", "Use the time word and choose the correct form", "Utilise le mot de temps et choisis la bonne forme");
    case "errorHunt":
      return copy(lang, "لقى الغلط واختار الشكل الصحيح", "Find the mistake and choose the correct form", "Trouve l'erreur et choisis la bonne forme");
    default:
      return copy(lang, "اختار الشكل الصحيح في الجملة", "Choose the correct form in the phrase", "Choisis la bonne forme dans la phrase");
  }
}

function ObjectiveFeedback({
  lang,
  item,
  known,
  returnsLater,
}: {
  lang: HelpLang;
  item: ObjectiveItem;
  known: boolean;
  returnsLater?: boolean;
}) {
  const explanation = copy(
    lang,
    item.explanationDarija ?? "",
    item.explanationEnglish ?? "",
    item.explanationFrancais ?? "",
  );
  return (
    <div
      role="status"
      className={`mt-3 rounded-2xl border-2 px-4 py-3 text-center ${known ? "border-[#3F6212] bg-[#ECFCCB] text-[#1A2E05]" : "border-[#9A3412] bg-[#FFEDD5] text-[#431407]"}`}
    >
      <p {...dirProps(lang)} className="text-xl font-black">
        {known
          ? copy(lang, "صحيح! برافو", "Correct! Well done", "Correct ! Bravo")
          : copy(lang, "ماشي صحيح، شوف الجواب", "Not correct — see the answer", "Pas correct — regarde la réponse")}
      </p>
      <p lang="fr" className="mt-1.5 text-2xl font-black leading-snug break-words">
        <HighlightedPhrase text={item.answerFr} form={item.highlightForm} />
      </p>
      {item.translationDarija && (
        <p dir="rtl" lang="ar" className="mt-1 font-bold">{item.translationDarija}</p>
      )}
      {item.translationEnglish && (
        <p lang="en" className="text-sm font-semibold opacity-70">{item.translationEnglish}</p>
      )}
      {explanation && <p {...dirProps(lang)} className="mt-1.5 font-bold">{explanation}</p>}
      {returnsLater && (
        <p {...dirProps(lang)} className="mt-1 text-sm font-black">
          {copy(lang, "غادي ترجع بجملة جديدة من بعد", "It will return later in a new phrase", "Elle reviendra plus tard dans une nouvelle phrase")}
        </p>
      )}
    </div>
  );
}

function ObjectiveAnswer({
  lang,
  item,
  feedback,
  onAnswer,
  sound,
  builtIndexes,
  onBuiltChange,
}: {
  lang: HelpLang;
  item: ObjectiveItem;
  feedback: { known: boolean; selected: string; returnsLater?: boolean } | null;
  onAnswer: (selected: string) => void;
  sound: (kind: Top30SoundKind) => void;
  builtIndexes?: number[];
  onBuiltChange?: (indexes: number[]) => void;
}) {
  const [localBuilt, setLocalBuilt] = useState<number[]>(builtIndexes ?? []);
  const built = builtIndexes ?? localBuilt;
  const setBuilt = (next: number[] | ((current: number[]) => number[])) => {
    const value = typeof next === "function" ? next(built) : next;
    setLocalBuilt(value);
    onBuiltChange?.(value);
  };
  if (item.tiles?.length) {
    const builtText = built.map((index) => item.tiles?.[index]).join(" ");
    return (
      <div className="mt-3">
        <div
          lang="fr"
          className="min-h-[64px] rounded-2xl border-2 border-dashed border-[#92400E] bg-[#FFFBEB] px-3 py-2.5 text-center text-2xl font-black leading-snug text-[#451A03]"
          aria-live="polite"
        >
          {builtText || copy(lang, "اضغط على الكلمات", "Tap the words", "Touche les mots")}
        </div>
        <div className="mt-2.5 flex flex-wrap justify-center gap-2">
          {item.tiles.map((tile, index) => {
            const used = built.includes(index);
            return (
              <button
                key={`${tile}-${index}`}
                type="button"
                lang="fr"
                disabled={Boolean(feedback)}
                aria-pressed={used}
                className={`min-h-[48px] rounded-xl border-2 px-3 py-2 text-lg font-black ${used ? "border-[#3F6212] bg-[#365314] text-white" : "border-[#92400E] bg-[#FFF7E0] text-[#451A03]"}`}
                onClick={() => {
                  sound("tap");
                  setBuilt((current) => used
                    ? current.filter((itemIndex) => itemIndex !== index)
                    : [...current, index]);
                }}
              >
                {tile}
              </button>
            );
          })}
        </div>
        {!feedback && (
          <div className="mt-3 grid grid-cols-[1fr_2fr] gap-2">
            <button
              type="button"
              className="m3-wood-btn min-h-[52px]"
              disabled={!built.length}
              onClick={() => { sound("tap"); setBuilt([]); }}
            >
              {copy(lang, "مسح", "Clear", "Effacer")}
            </button>
            <button
              type="button"
              className="m3-green-btn min-h-[52px] text-lg"
              disabled={built.length < 2}
              onClick={() => onAnswer(builtText)}
            >
              {copy(lang, "تحقق", "Check", "Vérifier")} ✓
            </button>
          </div>
        )}
        {feedback && (
          <ObjectiveFeedback lang={lang} item={item} known={feedback.known} returnsLater={feedback.returnsLater} />
        )}
      </div>
    );
  }
  return (
    <div className="mt-3">
      <div className="grid gap-2" role="group" aria-label={drillInstruction(lang, item)}>
        {(item.choices ?? []).map((choice) => {
          const isCorrect = choice === item.correctChoice;
          const isSelected = feedback?.selected === choice;
          const className = feedback && isCorrect
            ? "border-[#3F6212] bg-[#365314] text-white"
            : feedback && isSelected
              ? "border-[#9A3412] bg-[#7C2D12] text-white"
              : "border-[#92400E] bg-[#FFF7E0] text-[#451A03]";
          return (
            <button
              key={choice}
              type="button"
              lang={item.drill === "meaningMatch" && /[\u0600-\u06FF]/.test(choice) ? "ar" : "fr"}
              dir={/[\u0600-\u06FF]/.test(choice) ? "rtl" : "ltr"}
              disabled={Boolean(feedback)}
              aria-pressed={isSelected}
              className={`min-h-[54px] w-full rounded-2xl border-2 px-4 py-2.5 text-center text-xl font-black leading-snug break-words ${className}`}
              onClick={() => onAnswer(choice)}
            >
              {choice}
              {feedback && isCorrect ? " ✓" : feedback && isSelected ? " ✕" : ""}
            </button>
          );
        })}
      </div>
      {feedback && (
        <ObjectiveFeedback lang={lang} item={item} known={feedback.known} returnsLater={feedback.returnsLater} />
      )}
    </div>
  );
}

function MissionCard({
  lang,
  state,
  session,
  mission,
  onStateChange,
  sound,
  onExit,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  session: Top30MatchSession;
  mission: Top30Mission;
  onStateChange: (next: Top30MethodState) => void;
  sound: (kind: Top30SoundKind) => void;
  onExit: () => void;
}) {
  const verb = verbById[mission.verbId];
  const feedback = session.missionFeedback;
  const context = mission.context ? TOP30_PHRASE_CONTEXT_LABELS[mission.context] : null;
  return (
    <div className="m3-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "مهمة الفعل", "Verb mission", "Mission verbe")}>
      <div className="m3-card m3-mission-card">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#365314] px-3 py-1 font-black text-white">
            {copy(lang, "مهمة", "Mission", "Mission")} {Math.min(session.missionsDone + 1, session.missionsTarget)}/{session.missionsTarget}
          </span>
          <span className="flex items-center gap-1">
            {verb && (
              <button
                type="button"
                className="rounded-full"
                aria-label={copy(lang, "الصديق ديال المزرعة", "Farm friend", "Ami de la ferme")}
                onClick={() => sound("character")}
              >
                <Top30FarmAvatar verbId={verb.id} size={54} state={feedback ? (feedback.known ? "happy" : "nudge") : "idle"} />
              </button>
            )}
            <button
              type="button"
              className="m3-round-wood"
              aria-label={copy(lang, "اخرج من الدرس", "Exit lesson", "Quitter la leçon")}
              onClick={onExit}
            >✕</button>
          </span>
        </div>
        <p {...dirProps(lang)} className="mt-2 text-center text-lg font-black text-[#365314]">
          {drillInstruction(lang, mission)}
        </p>
        {context && (
          <p {...dirProps(lang)} className="mt-1 text-center text-sm font-black text-[#92400E]">
            {context.icon} {copy(lang, context.darija, context.english, context.francais)}
          </p>
        )}
        {verb && (
          <div className="mt-2 text-center">
            <p lang="fr" className="text-2xl font-black">{verb.infinitive}</p>
            <p dir="rtl" lang="ar" className="font-black text-[#365314]">{top30DarijaMeaning(verb)}</p>
            <p lang="en" className="text-sm font-semibold opacity-70">{verb.english}</p>
          </div>
        )}
        <p
          lang={/[\u0600-\u06FF]/.test(mission.promptFr) ? "ar" : "fr"}
          dir={/[\u0600-\u06FF]/.test(mission.promptFr) ? "rtl" : "ltr"}
          className="mt-3 text-center text-3xl font-black leading-snug break-words"
        >
          {mission.promptFr}
        </p>
        {mission.interlocutorFr && mission.promptFr !== mission.interlocutorFr && (
          <p lang="fr" className="mt-1 text-center text-lg font-bold opacity-80">{mission.interlocutorFr}</p>
        )}
        {(mission.drill === "dialogueReply" || mission.drill === "buildPhrase") && mission.promptDarija && (
          <p dir="rtl" lang="ar" className="mt-1 text-center font-black text-[#365314]">
            {copy(lang, "المعنى اللي خاصك تقول:", "Say this meaning:", "Dis ce sens :")} {mission.promptDarija}
          </p>
        )}
        <ObjectiveAnswer
          key={mission.id}
          lang={lang}
          item={mission}
          builtIndexes={session.builtTileIndexes}
          onBuiltChange={(indexes) => onStateChange(top30SetBuiltTiles(state, indexes))}
          feedback={feedback ? {
            known: feedback.known,
            selected: feedback.selected ?? "",
            returnsLater: feedback.returnsLater,
          } : null}
          sound={sound}
          onAnswer={(selected) => {
            const next = top30AnswerMission(state, selected);
            sound(next.matchSession?.missionFeedback?.known ? "sunny" : "nudge");
            onStateChange(next);
          }}
        />
        {feedback && (
          <>
            {feedback.known && (
              <p className="m3-float-score mt-2 text-center text-xl font-black text-[#92400E]">
                <CoinIcon size={16} /> +{feedback.coinsEarned} · XP +{feedback.xpEarned} · 🔥 {session.answerCombo}
              </p>
            )}
            <button
              type="button"
              className="m3-green-btn m3-card-action mt-3 w-full text-lg"
              onClick={() => { sound("tap"); onStateChange(top30ContinueAfterMission(state)); }}
            >
              {feedback.known
                ? copy(lang, "كمل اللعب ▶", "Back to the board ▶", "Retour au plateau ▶")
                : copy(lang, "جرب بجملة جديدة ▶", "Retry in a new phrase ▶", "Réessaie avec une nouvelle phrase ▶")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

const TEACH_STAGE_LABELS: Record<string, [string, string, string]> = {
  anchor: ["جملة من الحياة", "Daily-life phrase", "Phrase du quotidien"],
  pattern: ["مجموعات الشكل", "Form groups", "Groupes de formes"],
  build: ["تمرين", "Drill", "Exercice"],
  hide: ["المعنى", "Meaning", "Sens"],
  flip: ["بدل الضمير", "Change pronoun", "Changer de pronom"],
  time: ["الوقت", "Time", "Temps"],
  useIt: ["استعملها", "Use it", "Utilise-la"],
  personal: ["استعملها", "Use it", "Utilise-la"],
  ready: ["لعبة قصيرة", "Short game", "Petit jeu"],
};

function TeachCard({
  lang,
  state,
  session,
  onStateChange,
  sound,
  onExit,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  session: Top30MatchSession;
  onStateChange: (next: Top30MethodState) => void;
  sound: (kind: Top30SoundKind) => void;
  onExit: () => void;
}) {
  const step = top30CurrentTeachStep(state);
  if (!step) return null;
  const verb = verbById[step.verbId];
  if (!verb) return null;
  const node = top30LevelNode(session.nodeId);
  const cropName = TOP30_CROP_NAMES[session.targetKind];
  const feedback = session.teachFeedback;
  const infoOnly = !step.choices?.length && !step.tiles?.length;
  const pattern = top30PatternNote(verb);
  const context = step.context ? TOP30_PHRASE_CONTEXT_LABELS[step.context] : null;
  const instruction = step.stage === "anchor"
    ? copy(lang, "شوف الجملة والمعنى ديال الفعل", "Look at the phrase and the verb meaning", "Regarde la phrase et le sens du verbe")
    : step.stage === "pattern"
      ? copy(lang, "شوف مجموعات الشكل، بلا جدول طويل", "See the form groups — no long table", "Regarde les groupes de formes, sans long tableau")
      : step.stage === "ready"
        ? copy(lang, "دابا لعبة قصيرة للمراجعة والمكافأة", "Now a short review-and-reward game", "Maintenant un petit jeu de révision et de récompense")
        : drillInstruction(lang, step);

  return (
    <div className="m3-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "تعلم الفعل", "Learn the verb", "Apprendre le verbe")}>
      <div className="m3-card m3-teach-card">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#365314] px-3 py-1 text-sm font-black text-white">
            {copy(lang, ...TEACH_STAGE_LABELS[step.stage])}
          </span>
          <span className="text-sm font-black opacity-70">
            {session.teachIndex + 1}/{session.teachQueue.length}
          </span>
          <span className="ms-auto flex items-center gap-1">
            <button
              type="button"
              className="rounded-full"
              aria-label={copy(lang, "الصديق ديال المزرعة", "Farm friend", "Ami de la ferme")}
              onClick={() => sound("character")}
            >
              <Top30FarmAvatar verbId={verb.id} size={46} state={feedback ? (feedback.known ? "happy" : "nudge") : "idle"} />
            </button>
            <button
              type="button"
              className="m3-round-wood"
              aria-label={copy(lang, "اخرج من الدرس", "Exit lesson", "Quitter la leçon")}
              onClick={onExit}
            >✕</button>
          </span>
        </div>
        <div
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#E7C48A]/70"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={session.teachQueue.length}
          aria-valuenow={session.teachIndex + 1}
        >
          <div
            className="h-full rounded-full bg-[#4D7C0F] transition-all"
            style={{ width: `${((session.teachIndex + 1) / session.teachQueue.length) * 100}%` }}
          />
        </div>
        {session.kind === "boss" && (
          <p {...dirProps(lang)} className="mt-2 text-center text-lg font-black text-[#92400E]">
            🎬 {copy(
              lang,
              top30ScenarioForGroup(node?.groupIndex ?? 0).titleDarija,
              top30ScenarioForGroup(node?.groupIndex ?? 0).titleEnglish,
              top30ScenarioForGroup(node?.groupIndex ?? 0).titleFrancais,
            )}
          </p>
        )}
        <p {...dirProps(lang)} className="mt-2.5 text-center font-black text-[#365314]">{instruction}</p>
        {context && step.stage !== "anchor" && (
          <p {...dirProps(lang)} className="mt-1 text-center text-sm font-black text-[#92400E]">
            {context.icon} {copy(lang, context.darija, context.english, context.francais)}
          </p>
        )}

        {step.stage === "anchor" && (
          <div className="mt-2 text-center">
            <p className="text-sm font-black text-[#92400E]">
              {session.kind === "verb"
                ? `${copy(lang, "المستوى", "Level", "Niveau")} ${node?.levelNumber ?? ""} / 30`
                : copy(lang, "مراجعة", "Review", "Révision")}
            </p>
            <div className="m3-intro-head mt-1 flex items-center justify-center gap-2">
              <Top30FarmAvatar verbId={verb.id} size={76} />
              <div className="min-w-0">
                <p lang="fr" className="m3-intro-verb font-black leading-none break-words">{verb.infinitive}</p>
                <Top30MeaningBlock verb={verb} />
              </div>
            </div>
            <p lang="fr" className="m3-intro-example mt-3 font-bold leading-snug break-words">
              <HighlightedPhrase text={step.answerFr} form={step.highlightForm} />
            </p>
            {step.translationDarija && (
              <p dir="rtl" lang="ar" className="mt-1.5 text-lg font-bold">{step.translationDarija}</p>
            )}
            {step.translationEnglish && (
              <p lang="en" className="text-sm font-semibold opacity-70">{step.translationEnglish}</p>
            )}
            <ol className="mt-3 grid gap-1.5 text-start">
              {pattern.groups.map((group) => (
                <li key={group.label} className="flex flex-wrap items-baseline gap-x-3 rounded-2xl border-2 border-[#E7C48A] bg-[#FFF7E0] px-3 py-1.5 text-[#451A03]">
                  <span lang="fr" className="text-xs font-black uppercase tracking-wide text-[#92400E]">{group.label}</span>
                  <span lang="fr" className="text-lg font-black break-words">{group.forms.join(" · ")}</span>
                </li>
              ))}
              {(["imparfait", "passeCompose", "futurSimple"] as const).map((tense) => (
                <li key={tense} className="rounded-2xl border-2 border-[#E7C48A] bg-[#FFFBEB] px-3 py-1.5 text-[#451A03]">
                  <span lang="fr" className="font-black">{TOP30_TENSE_MARKERS[tense]} · {top30TenseChunk(verb, tense).chunkFr}</span>
                </li>
              ))}
            </ol>
            <p {...dirProps(lang)} className="mt-2 text-center text-sm font-bold text-[#365314]">
              {copy(lang, pattern.noteDarija, pattern.noteEnglish, pattern.noteFrancais)}
            </p>
          </div>
        )}

        {step.stage === "pattern" && (
          <div className="mt-2">
            <p lang="fr" className="text-center text-4xl font-black break-words">
              {pattern.stem}
              {pattern.endings.length > 0 && (
                <span className="text-[#4D7C0F]"> + {pattern.endings.join(" / ")}</span>
              )}
            </p>
            <ol className="mt-3 grid gap-1.5">
              {pattern.groups.map((group) => (
                <li key={group.label} className="flex flex-wrap items-baseline gap-x-3 rounded-2xl border-2 border-[#E7C48A] bg-[#FFF7E0] px-3 py-2 text-[#451A03]">
                  <span lang="fr" className="text-xs font-black uppercase tracking-wide text-[#92400E]">{group.label}</span>
                  <span lang="fr" className="text-lg font-black break-words">{group.forms.join(" · ")}</span>
                </li>
              ))}
            </ol>
            <p {...dirProps(lang)} className="mt-2.5 text-center font-bold text-[#365314]">
              {copy(lang, pattern.noteDarija, pattern.noteEnglish, pattern.noteFrancais)}
            </p>
            <ol className="mt-2 grid gap-1.5">
              {(["imparfait", "passeCompose", "futurSimple"] as const).map((tense) => {
                const tenseChunk = top30TenseChunk(verb, tense);
                return (
                  <li key={tense} className="rounded-2xl border-2 border-[#E7C48A] bg-[#FFFBEB] px-3 py-2 text-[#451A03]">
                    <span lang="fr" className="block font-black">{TOP30_TENSE_MARKERS[tense]} · {tenseChunk.chunkFr}</span>
                    <span {...dirProps(lang)} className="block text-sm font-bold opacity-80">
                      {copy(lang, tenseChunk.noteDarija, tenseChunk.noteEnglish, tenseChunk.noteFrancais)}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {!infoOnly && (
          <div className="mt-3 text-center">
            <p
              lang={/[\u0600-\u06FF]/.test(step.promptFr) ? "ar" : "fr"}
              dir={/[\u0600-\u06FF]/.test(step.promptFr) ? "rtl" : "ltr"}
              className="text-3xl font-black leading-snug break-words"
            >
              {step.promptFr}
            </p>
            {(step.drill === "dialogueReply" || step.drill === "buildPhrase") && step.promptDarija && (
              <p dir="rtl" lang="ar" className="mt-1 font-black text-[#365314]">
                {copy(lang, "المعنى اللي خاصك تقول:", "Say this meaning:", "Dis ce sens :")} {step.promptDarija}
              </p>
            )}
            {step.drill === "dialogueReply" && step.promptEnglish && lang !== "darija" && (
              <p lang="en" className="text-sm font-semibold opacity-70">{step.promptEnglish}</p>
            )}
            <ObjectiveAnswer
              key={step.id}
              lang={lang}
              item={step}
              feedback={feedback}
              sound={sound}
              builtIndexes={session.builtTileIndexes}
              onBuiltChange={(indexes) => onStateChange(top30SetBuiltTiles(state, indexes))}
              onAnswer={(selected) => {
                const next = top30AnswerTeach(state, selected);
                sound(next.matchSession?.teachFeedback?.known ? "sunny" : "nudge");
                onStateChange(next);
              }}
            />
          </div>
        )}

        {step.stage === "ready" && (
          <div className="mt-2 text-center">
            <p lang="fr" className="m3-intro-verb font-black leading-none break-words">{verb.infinitive}</p>
            <Top30MeaningBlock verb={verb} />
            <p {...dirProps(lang)} className="mx-auto mt-3 max-w-md font-bold text-[#365314]">
              {copy(
                lang,
                `بدل جوج حدا بعضياتهم باش تجمع ثلاثة ولا أكثر. الهدف: ${session.targetCount} ${cropName.darija} و${session.targetScore} نقطة. هاد الخضرة كاينة في اللوحة وكترجع من الفوق.`,
                `Swap neighbours to match 3 or more. Goal: ${session.targetCount} ${cropName.english} and ${session.targetScore} points. This crop is on the board and refills from above.`,
                `Échange deux voisins pour aligner 3 ou plus. Objectif : ${session.targetCount} ${cropName.francais} et ${session.targetScore} points. Cette récolte est sur le plateau et revient par le haut.`,
              )}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 font-black text-[#451A03]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFCCB] px-3 py-1.5">
                <span className="inline-block h-7 w-7"><Top30CropArt kind={session.targetKind} /></span>
                × {session.targetCount} {copy(lang, cropName.darija, cropName.english, cropName.francais)}
              </span>
              <span className="rounded-full bg-[#FEF3C7] px-3 py-1.5">★ {session.targetScore}</span>
              <span className="rounded-full bg-[#E0F2FE] px-3 py-1.5">
                {session.movesLeft} {copy(lang, "حركة", "moves", "coups")}
              </span>
              <span className="rounded-full bg-[#FCE7F3] px-3 py-1.5">
                {session.missionsTarget} {copy(lang, "مهمة بجمل يومية", "daily-phrase missions", "missions de phrases")}
              </span>
            </div>
          </div>
        )}

        <div className="m3-teach-actions">
          {(infoOnly || feedback) && (
            <button
              type="button"
              className="m3-green-btn min-h-[60px] w-full text-xl"
              onClick={() => {
                sound(step.stage === "ready" ? "unlock" : "tap");
                onStateChange(top30AdvanceTeach(state));
              }}
            >
              {step.stage === "ready"
                ? `▶ ${copy(lang, "العب دابا", "Play now", "Jouer maintenant")}`
                : `${copy(lang, "كمل", "Continue", "Continuer")} ▶`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function Top30MatchGame({
  lang,
  state,
  onStateChange,
  onVerbResult,
  onBack,
  onOpenLevel,
  onXpEarned,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  onStateChange: (next: Top30MethodState) => void;
  onVerbResult: (verbId: string, correct: boolean) => void;
  onXpEarned?: (xp: number) => void;
  onBack: () => void;
  onOpenLevel: (nodeId: string) => void;
}) {
  const session = state.matchSession;
  const [displayBoard, setDisplayBoard] = useState<Top30Tile[][] | null>(session?.board ?? null);
  const [selected, setSelectedState] = useState<Top30Pos | null>(session?.selectedPos ?? null);
  const [clearing, setClearing] = useState<Set<string>>(new Set());
  const [newIds, setNewIds] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false);
  const [chestInfo, setChestInfo] = useState(false);
  const [blastArmed, setBlastArmed] = useState(false);
  const [comboText, setComboText] = useState<{ id: number; text: string } | null>(null);
  const [floatReward, setFloatReward] = useState<{ id: number; text: string } | null>(null);
  const [avatarMood, setAvatarMood] = useState<"idle" | "happy" | "nudge">("idle");
  const [charge, setCharge] = useState(false);
  const [shake, setShake] = useState(false);
  const [muted, setMuted] = useState(false);
  const dragRef = useRef<{ pos: Top30Pos; x: number; y: number } | null>(null);
  const busyRef = useRef(false);
  const reportedRef = useRef<string | null>(null);

  useEffect(() => { setMuted(loadTop30SoundMuted()); }, []);
  const sound = (kind: Top30SoundKind) => playTop30Sound(kind, muted);
  useFarmAmbience(muted);

  // The board owns one phone viewport: lock page scroll behind the fixed
  // game screen so swipes/HUD touches never drag the app page underneath.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.overscrollBehavior = previousOverscroll;
    };
  }, []);

  // Keep the visible board in sync when not animating (resume, undo, shuffle).
  useEffect(() => {
    if (!busyRef.current && session) setDisplayBoard(session.board);
  }, [session?.board]); // eslint-disable-line react-hooks/exhaustive-deps

  // Report each verb once per finished attempt to the app SRS.
  useEffect(() => {
    if (!session || (session.phase !== "won" && session.phase !== "lost")) return;
    const key = `${session.nodeId}-${session.startedAt}-${session.phase}`;
    if (reportedRef.current === key) return;
    reportedRef.current = key;
    for (const verbId of session.verbIds) {
      onVerbResult(verbId, session.phase === "won" && session.missionWrong <= 2);
    }
    if (session.phase === "won" && session.xpEarned > 0) onXpEarned?.(session.xpEarned);
    if (session.phase === "won") sound("win");
    else sound("lose");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.phase, session?.nodeId, session?.startedAt]);

  const setSelected = (pos: Top30Pos | null) => {
    setSelectedState(pos);
    if (state.matchSession) onStateChange(top30SetSelectedPos(state, pos));
  };
  // Scroll reset when the card changes (no retained cropped heading).
  useEffect(() => {
    document.querySelectorAll(".m3-card").forEach((el) => { el.scrollTop = 0; });
  }, [session?.teachIndex, session?.missionIndex, session?.phase]);

  if (!session) {
    return (
      <div className="m3-game-screen">
      <div className="m3-shell m3-shell--game">
        <div className="relative z-10 px-6 py-16 text-center">
          <p {...dirProps(lang)} className="text-2xl font-black">
            {copy(lang, "ما كاين حتى لعبة دابا", "No game in progress", "Aucune partie en cours")}
          </p>
          <button type="button" className="m3-green-btn mt-5" onClick={onBack}>
            {copy(lang, "رجع للمستويات", "Back to levels", "Retour aux niveaux")}
          </button>
        </div>
      </div>
      </div>
    );
  }

  const board = displayBoard ?? session.board;
  const node = top30LevelNode(session.nodeId);
  const mainVerb = session.verbIds[0] ? verbById[session.verbIds[0]] : null;
  const mission = top30CurrentMission(state);
  const goalProgress = Math.min(
    1,
    (top30CollectedTarget(session) / session.targetCount + session.score / session.targetScore) / 2,
  );
  const starProgress = goalProgress;
  const nextNodeId = top30NextNodeId(state);

  const animateSteps = async (steps: Top30CascadeStep[], startBoard: Top30Tile[][]) => {
    const fast = reducedMotion();
    let previousIds = new Set(startBoard.flat().map((tile) => tile.id));
    for (const step of steps) {
      setClearing(new Set(step.cleared.map((item) => top30PosKey(item.pos))));
      if (step.combo >= 2) {
        setComboText({ id: Date.now() + step.combo, text: `🔥 Combo ×${step.combo}!` });
        sound("cascade");
        top30Haptic([18, 30, 18], muted);
      } else {
        sound(step.cleared.length >= 4 ? "special" : "pop");
        top30Haptic(12, muted);
      }
      setFloatReward({ id: Date.now() + step.combo, text: `+${step.cleared.length * 10} ★` });
      await sleep(fast ? 30 : 300);
      const fresh = new Set(
        step.boardAfter.flat().map((tile) => tile.id).filter((id) => !previousIds.has(id)),
      );
      setNewIds(fresh);
      setClearing(new Set());
      setDisplayBoard(step.boardAfter);
      previousIds = new Set(step.boardAfter.flat().map((tile) => tile.id));
      await sleep(fast ? 30 : 330);
      setNewIds(new Set());
    }
    setComboText(null);
  };

  const playSwap = async (a: Top30Pos, b: Top30Pos) => {
    if (busyRef.current || session.phase !== "board") return;
    const outcome = top30PlaySwap(state, a, b);
    setSelected(null);
    if (!outcome.valid) {
      if (outcome.swappedBoard) {
        busyRef.current = true;
        setBusy(true);
        setDisplayBoard(outcome.swappedBoard);
        sound("swap");
        await sleep(reducedMotion() ? 30 : 170);
        setDisplayBoard(session.board);
        setShake(true);
        sound("nudge");
        await sleep(reducedMotion() ? 30 : 220);
        setShake(false);
        busyRef.current = false;
        setBusy(false);
      } else {
        sound("nudge");
      }
      return;
    }
    busyRef.current = true;
    setBusy(true);
    sound(outcome.bonusEarned ? "bonus" : "swap");
    if (outcome.bonusEarned) {
      setFloatReward({ id: Date.now(), text: "🎁 +10 🪙 +1" });
      setAvatarMood("happy");
      top30Haptic([16, 40, 16], muted);
    }
    if (outcome.swappedBoard) setDisplayBoard(outcome.swappedBoard);
    onStateChange(outcome.state);
    await sleep(reducedMotion() ? 30 : 180);
    await animateSteps(outcome.steps, outcome.swappedBoard ?? session.board);
    if (outcome.shuffledForNoMoves) {
      setComboText({ id: Date.now(), text: copy(lang, "خلطنا اللوحة!", "Board shuffled!", "Plateau mélangé !") });
      sound("power");
      await sleep(reducedMotion() ? 60 : 700);
      setComboText(null);
    }
    if (outcome.state.matchSession) setDisplayBoard(outcome.state.matchSession.board);
    busyRef.current = false;
    setBusy(false);
  };

  const playBlast = async (pos: Top30Pos) => {
    if (busyRef.current || session.phase !== "board") return;
    const outcome = top30UseBlast(state, pos);
    setBlastArmed(false);
    if (!outcome.steps.length) return;
    busyRef.current = true;
    setBusy(true);
    sound(outcome.bonusEarned ? "bonus" : "power");
    if (outcome.bonusEarned) setFloatReward({ id: Date.now(), text: "🎁 +10 🪙 +1" });
    onStateChange(outcome.state);
    await animateSteps(outcome.steps, session.board);
    if (outcome.state.matchSession) setDisplayBoard(outcome.state.matchSession.board);
    busyRef.current = false;
    setBusy(false);
  };

  const tapTile = (pos: Top30Pos) => {
    if (busy || paused || session.phase !== "board") return;
    if (blastArmed) {
      void playBlast(pos);
      return;
    }
    if (!selected) {
      setSelected(pos);
      sound("tap");
      return;
    }
    if (selected.row === pos.row && selected.col === pos.col) {
      setSelected(null);
      return;
    }
    if (top30AreAdjacent(selected, pos)) {
      void playSwap(selected, pos);
    } else {
      setSelected(pos);
      sound("tap");
    }
  };

  const onTilePointerDown = (pos: Top30Pos) => (event: React.PointerEvent) => {
    dragRef.current = { pos, x: event.clientX, y: event.clientY };
  };
  const onTilePointerUp = (pos: Top30Pos) => (event: React.PointerEvent) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || drag.pos.row !== pos.row || drag.pos.col !== pos.col) {
      tapTile(pos);
      return;
    }
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) {
      const target = Math.abs(dx) > Math.abs(dy)
        ? { row: pos.row, col: pos.col + (dx > 0 ? 1 : -1) }
        : { row: pos.row + (dy > 0 ? 1 : -1), col: pos.col };
      if (target.row >= 0 && target.row < board.length && target.col >= 0 && target.col < board[0].length) {
        if (blastArmed) void playBlast(pos);
        else void playSwap(pos, target);
        return;
      }
    }
    tapTile(pos);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    saveTop30SoundMuted(next);
    if (!next) { playTop30Sound("tap", false); startTop30Ambience(false); }
  };

  const exitToLevels = () => {
    sound("tap");
    onStateChange(top30ExitMatch(state));
    onBack();
  };

  const hintKeys = new Set((session.hintMove ?? []).map((pos) => top30PosKey(pos)));
  const bonusKey = top30PosKey(session.bonusPos);
  const cropName = TOP30_CROP_NAMES[session.targetKind];

  return (
    <div className="m3-game-screen">
    <div className="m3-shell m3-shell--game" aria-label={copy(lang, "لوحة اللعب", "Game board", "Plateau de jeu")}>
      {/* grass HUD */}
      <div className="m3-grass-hud relative z-10">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="m3-round-wood"
            aria-label={copy(lang, "وقف اللعب", "Pause", "Pause")}
            onClick={() => { sound("tap"); setPaused(true); }}
          >
            <span aria-hidden className="flex gap-1">
              <span className="block h-5 w-1.5 rounded bg-[#FFFBEB]" />
              <span className="block h-5 w-1.5 rounded bg-[#FFFBEB]" />
            </span>
          </button>
          <div className="m3-star-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(starProgress * 100)}>
            <div className="m3-star-fill" style={{ width: `${Math.max(4, starProgress * 100)}%` }} />
            {[0.33, 0.66, 0.97].map((at, i) => (
              <span
                key={at}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${at * 100}%` }}
              >
                <StarIcon filled={starProgress >= at} size={30} />
                <span className="sr-only">{i + 1}</span>
              </span>
            ))}
          </div>
          <button
            type="button"
            className="m3-round-wood"
            aria-label={copy(lang, "صندوق الكنز", "Treasure chest", "Coffre au trésor")}
            onClick={() => { sound("coin"); setChestInfo(true); }}
          >
            <ChestIcon size={38} />
          </button>
        </div>
        <div className="m3-hud-chips mt-1.5 flex items-center justify-center gap-1 text-sm">
          <span className="m3-chip">
            {session.kind === "verb" && mainVerb
              ? <span lang="fr">{node?.levelNumber}. {mainVerb.infinitive}</span>
              : session.kind === "review"
                ? copy(lang, "سقي المراجعة", "Watering review", "Arrosage")
                : copy(lang, "مهرجان الحصاد", "Harvest festival", "Fête de récolte")}
          </span>
          <span className="m3-chip">
            <span className="inline-block h-6 w-6"><Top30CropArt kind={session.targetKind} /></span>
            {top30CollectedTarget(session)}/{session.targetCount}
            <span className="sr-only">{copy(lang, cropName.darija, cropName.english, cropName.francais)}</span>
          </span>
          <span className="m3-chip">★ {session.score}/{session.targetScore}</span>
          <span className={`m3-chip ${session.movesLeft <= 5 ? "!border-red-300 !bg-red-900/70" : ""}`}>
            {session.movesLeft} {copy(lang, "حركة", "moves", "coups")}
          </span>
          <span className="m3-chip">
            ✓ {Math.min(session.missionsDone, session.missionsTarget)}/{session.missionsTarget}
          </span>
          <span className="m3-chip" aria-label={copy(lang, "المكافأة الجاية", "Next reward", "Prochaine récompense")}>
            🔥 {session.answerCombo} · {copy(lang, "المكافأة في", "reward in", "récompense dans")} {Math.max(0, 3 - (session.answerCombo % 3))}
          </span>
        </div>
      </div>

      {/* board */}
      <div className="m3-board-wrap relative z-10">
        {comboText && (
          <div key={comboText.id} className="m3-combo-text" role="status">{comboText.text}</div>
        )}
        {floatReward && (
          <div key={floatReward.id} className="m3-float-reward" role="status">{floatReward.text}</div>
        )}
        {session.combo >= 2 && (
          <div className="m3-combo-meter" aria-label={`Combo ${session.combo}`}>
            🔥 {"▰".repeat(Math.min(5, session.combo))}{"▱".repeat(Math.max(0, 5 - session.combo))}
          </div>
        )}
        <div className={`m3-board ${shake ? "m3-shake" : ""}`} role="grid" aria-label={copy(lang, "لوحة الخضرة", "Vegetable board", "Plateau de légumes")}>
          {board.map((line, row) =>
            line.map((tile, col) => {
              const pos = { row, col };
              const key = top30PosKey(pos);
              const isSelected = selected?.row === row && selected?.col === col;
              const crop = TOP30_CROP_NAMES[tile.kind];
              return (
                <button
                  key={tile.id}
                  type="button"
                  aria-label={`${copy(lang, crop.darija, crop.english, crop.francais)} ${row + 1}-${col + 1}${tile.special ? ` · ${tile.special}` : ""}`}
                  aria-pressed={isSelected}
                  className={`m3-tile ${isSelected ? "is-selected" : ""} ${hintKeys.has(key) ? "is-hint" : ""} ${clearing.has(key) ? "is-clearing" : ""} ${newIds.has(tile.id) ? "is-new" : ""} ${tile.special ? "is-special" : ""} ${key === bonusKey ? "is-bonus" : ""}`}
                  onPointerDown={onTilePointerDown(pos)}
                  onPointerUp={onTilePointerUp(pos)}
                  onClick={(event) => { if (event.detail === 0) tapTile(pos); }}
                >
                  <Top30CropArt kind={tile.kind} />
                  {key === bonusKey && <span className="m3-bonus-badge" aria-hidden>🎁</span>}
                  {tile.special && (
                    <span className="m3-special-badge" aria-hidden>
                      {tile.special === "rainbow" ? "🌈" : tile.special === "bomb" ? "💣" : tile.special === "row" ? "↔" : "↕"}
                    </span>
                  )}
                  {clearing.has(key) && PARTICLE_DIRS.map(([dx, dy], i) => (
                    <span
                      key={i}
                      className="m3-particle"
                      aria-hidden
                      style={{
                        background: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
                        ["--dx" as string]: `${dx}px`,
                        ["--dy" as string]: `${dy}px`,
                      }}
                    />
                  ))}
                </button>
              );
            }),
          )}
        </div>
        <p {...dirProps(lang)} className="m3-board-hint mt-1.5 text-center text-sm font-bold text-[#FDE68A]" aria-live="polite">
          {blastArmed
            ? copy(lang, "اختار بلاصة الانفجار ⭐", "Tap where the star should explode ⭐", "Choisis où l'étoile explose ⭐")
            : top30BoardGoalMet(session) && !top30MissionsMet(session)
              ? copy(lang, "الهدف وصل! كمل مهمات الجمل اليومية", "Board goal done! Finish the daily-phrase missions", "Objectif atteint ! Termine les missions de phrases")
              : session.movesLeft <= 5
                ? copy(lang, "قربتي! حركة وحدة مزيانة وتكمل 🌟", "Nearly there! One good move finishes it 🌟", "Presque ! Un bon coup et c'est fini 🌟")
                : copy(lang, `جمع ${session.targetCount} ${cropName.darija}: بدل جوج حدا بعضياتهم — مهمة جملة كل جوج حركات`, `Collect ${session.targetCount} ${cropName.english}: swap neighbours — phrase mission every 2 moves`, `Récolte ${session.targetCount} ${cropName.francais} : échange deux voisins — mission tous les 2 coups`)}
        </p>
      </div>

      {/* wood power-up bar */}
      <div className="m3-wood-bar relative z-10">
        <div className="grid grid-cols-5 gap-2">
          <button
            type="button"
            className="m3-power"
            aria-label={`${copy(lang, "عملات", "Coins", "Pièces")} ${state.coins}`}
            onClick={() => { sound("character"); top30Haptic(10, muted); setAvatarMood("happy"); setFloatReward({ id: Date.now(), text: "💧🌱" }); }}
          >
            {mainVerb && <Top30FarmAvatar verbId={mainVerb.id} size={40} state={avatarMood} growth={Math.round(goalProgress * 100)} />}
            <span className="m3-power-count"><CoinIcon size={13} /> {state.coins}</span>
          </button>
          <button
            type="button"
            className="m3-power"
            disabled={busy || session.phase !== "board" || !session.undoSnapshot || state.powerups.undo <= 0}
            aria-label={`${copy(lang, POWERUP_META.undo.darija, POWERUP_META.undo.english, POWERUP_META.undo.francais)} (${state.powerups.undo})`}
            onClick={() => { sound("power"); onStateChange(top30UseUndo(state)); setSelected(null); }}
          >
            <span className="m3-power-icon text-3xl leading-none" aria-hidden>↩</span>
            <span className="m3-power-label text-xs">{copy(lang, POWERUP_META.undo.darija, POWERUP_META.undo.english, POWERUP_META.undo.francais)}</span>
            <span className="m3-power-count">{state.powerups.undo}</span>
          </button>
          <button
            type="button"
            className="m3-power"
            disabled={busy || session.phase !== "board" || state.powerups.hint <= 0}
            aria-label={`${copy(lang, POWERUP_META.hint.darija, POWERUP_META.hint.english, POWERUP_META.hint.francais)} (${state.powerups.hint})`}
            onClick={() => { sound("reveal"); onStateChange(top30UseHint(state)); }}
          >
            <span className="m3-power-icon text-3xl leading-none" aria-hidden>💡</span>
            <span className="m3-power-label text-xs">{copy(lang, POWERUP_META.hint.darija, POWERUP_META.hint.english, POWERUP_META.hint.francais)}</span>
            <span className="m3-power-count">{state.powerups.hint}</span>
          </button>
          <button
            type="button"
            className={`m3-power ${blastArmed ? "is-armed" : ""} ${charge ? "is-charging" : ""}`}
            disabled={busy || session.phase !== "board" || state.powerups.blast <= 0}
            aria-pressed={blastArmed}
            aria-label={`${copy(lang, POWERUP_META.blast.darija, POWERUP_META.blast.english, POWERUP_META.blast.francais)} (${state.powerups.blast})`}
            onPointerDown={() => setCharge(true)}
            onPointerUp={() => setCharge(false)}
            onPointerLeave={() => setCharge(false)}
            onClick={() => { sound("power"); top30Haptic(20, muted); setBlastArmed((armed) => !armed); setSelected(null); }}
          >
            <span className="m3-power-icon text-3xl leading-none" aria-hidden>⭐</span>
            <span className="m3-power-label text-xs">{copy(lang, POWERUP_META.blast.darija, POWERUP_META.blast.english, POWERUP_META.blast.francais)}</span>
            <span className="m3-power-count">{state.powerups.blast}</span>
          </button>
          <button
            type="button"
            className="m3-power"
            disabled={busy || session.phase !== "board" || state.powerups.shuffle <= 0}
            aria-label={`${copy(lang, POWERUP_META.shuffle.darija, POWERUP_META.shuffle.english, POWERUP_META.shuffle.francais)} (${state.powerups.shuffle})`}
            onClick={() => { sound("power"); onStateChange(top30UseShuffle(state)); setSelected(null); }}
          >
            <span className="m3-power-icon text-3xl leading-none" aria-hidden>🔀</span>
            <span className="m3-power-label text-xs">{copy(lang, POWERUP_META.shuffle.darija, POWERUP_META.shuffle.english, POWERUP_META.shuffle.francais)}</span>
            <span className="m3-power-count">{state.powerups.shuffle}</span>
          </button>
        </div>
      </div>

      {/* overlays */}
      {session.phase === "intro" && !busy && (
        <TeachCard
          lang={lang}
          state={state}
          session={session}
          sound={sound}
          onStateChange={onStateChange}
          onExit={exitToLevels}
        />
      )}

      {session.phase === "mission" && mission && !busy && (
        <MissionCard
          lang={lang}
          state={state}
          session={session}
          mission={mission}
          onStateChange={onStateChange}
          sound={sound}
          onExit={exitToLevels}
        />
      )}

      {paused && (
        <div className="m3-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "وقف اللعب", "Paused", "Pause")}>
          <div className="m3-card text-center">
            <h4 {...dirProps(lang)} className="text-3xl font-black">
              {copy(lang, "وقفنا شوية", "Paused", "Pause")}
            </h4>
            <div className="mt-5 grid gap-3">
              <button type="button" className="m3-green-btn w-full text-lg" onClick={() => { sound("tap"); setPaused(false); }}>
                ▶ {copy(lang, "كمل اللعب", "Resume", "Reprendre")}
              </button>
              <button
                type="button"
                className="m3-wood-btn min-h-[56px] w-full text-lg"
                onClick={() => {
                  sound("tap");
                  setPaused(false);
                  setSelected(null);
                  onStateChange(top30RestartMatch(state));
                }}
              >
                ↻ {copy(lang, "عاود المستوى", "Restart level", "Recommencer")}
              </button>
              <button type="button" className="m3-wood-btn min-h-[56px] w-full text-lg" onClick={toggleMute} aria-pressed={muted}>
                {muted
                  ? copy(lang, "🔇 الصوت مسدود — شعّلو", "🔇 Sound off — turn on", "🔇 Son coupé — activer")
                  : copy(lang, "🔊 الصوت خدام — سكّتو", "🔊 Sound on — mute", "🔊 Son actif — couper")}
              </button>
              <button type="button" className="m3-wood-btn min-h-[56px] w-full text-lg" onClick={exitToLevels}>
                {copy(lang, "رجع للمستويات", "Back to levels", "Retour aux niveaux")}
              </button>
            </div>
          </div>
        </div>
      )}

      {chestInfo && (
        <div className="m3-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "صندوق الكنز", "Treasure chest", "Coffre au trésor")}>
          <div className="m3-card text-center">
            <span className="m3-chest"><ChestIcon size={76} /></span>
            <h4 {...dirProps(lang)} className="mt-2 text-2xl font-black">
              {copy(lang, "صندوق الحصاد", "Harvest chest", "Coffre de récolte")}
            </h4>
            <p {...dirProps(lang)} className="mt-2 font-bold opacity-80">
              {session.phase === "won" && !session.chestClaimed
                ? copy(lang, "ربحتي! حل الصندوق وخود العملات وقوة زايدة.", "You won! Open the chest for coins and a power-up.", "Gagné ! Ouvre le coffre pour des pièces et un bonus.")
                : session.chestClaimed
                  ? copy(lang, "الصندوق تحل صافي. برافو!", "Chest already opened. Bravo!", "Coffre déjà ouvert. Bravo !")
                  : copy(
                    lang,
                    `كمل الهدف والمهمات باش تربح الصندوق: عملات + قوة زايدة.`,
                    "Finish the goal and missions to win the chest: coins + a power-up.",
                    "Termine l'objectif et les missions pour gagner le coffre : pièces + bonus.",
                  )}
            </p>
            {session.phase === "won" && !session.chestClaimed ? (
              <button
                type="button"
                className="m3-green-btn mt-4 w-full text-lg"
                onClick={() => { sound("chest"); top30Haptic([20, 40, 20], muted); onStateChange(top30ClaimChest(state)); setChestInfo(false); }}
              >
                {copy(lang, "حل الصندوق", "Open the chest", "Ouvrir le coffre")}
              </button>
            ) : (
              <button type="button" className="m3-green-btn mt-4 w-full text-lg" onClick={() => setChestInfo(false)}>
                {copy(lang, "كمل اللعب", "Keep playing", "Continuer")}
              </button>
            )}
          </div>
        </div>
      )}

      {session.phase === "won" && !busy && (
        <div className="m3-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "ربحتي", "You win", "Gagné")}>
          <div className="m3-card m3-win-card text-center">
            <div className="m3-confetti" aria-hidden>
              {["#FACC15", "#4ADE80", "#F97316", "#38BDF8", "#F472B6", "#A3E635"].map((color, i) => (
                <span key={color} style={{ background: color, left: `${8 + i * 16}%`, animationDelay: `${i * 0.12}s` }} />
              ))}
            </div>
            <div className="flex items-end justify-center gap-1" aria-label={`${session.starsEarned} / 3`}>
              {[0, 1, 2].map((i) => (
                <span key={i} className="top30-star-pop" style={{ animationDelay: `${i * 0.16}s` }}>
                  <StarIcon filled={session.starsEarned > i} size={i === 1 ? 64 : 48} />
                </span>
              ))}
            </div>
            <h4 {...dirProps(lang)} className="mt-2 text-4xl font-black text-[#4D7C0F]">
              {copy(lang, "حصاد كامل! 🌾", "Full harvest! 🌾", "Récolte complète ! 🌾")}
            </h4>
            {mainVerb && session.kind === "verb" && (
              <p className="mt-2">
                <span lang="fr" className="text-3xl font-black">{mainVerb.infinitive}</span>{" "}
                <span dir="rtl" lang="ar" className="text-2xl font-bold">{top30DarijaMeaning(mainVerb)}</span>
              </p>
            )}
            <p className="mt-3 font-black text-[#92400E]">
              ★ {session.score} · <CoinIcon size={16} /> +{session.coinsEarned} · XP +{session.xpEarned}
              {" · "}✓ {session.missionsDone}/{session.missionsTarget}
            </p>
            {!session.chestClaimed ? (
              <button
                type="button"
                className="m3-wood-btn mt-4 min-h-[64px] w-full text-lg"
                onClick={() => { sound("chest"); top30Haptic([20, 40, 20], muted); onStateChange(top30ClaimChest(state)); }}
              >
                <span className="m3-chest"><ChestIcon size={36} /></span>
                {copy(lang, "حل صندوق الحصاد", "Open the harvest chest", "Ouvrir le coffre")}
              </button>
            ) : (
              <p {...dirProps(lang)} className="mt-3 font-black text-[#4D7C0F]" role="status">
                {copy(lang, "الصندوق تحل ✓", "Chest opened ✓", "Coffre ouvert ✓")}
              </p>
            )}
            <div className="mt-4 grid gap-3">
              {nextNodeId && (
                <button
                  type="button"
                  className="m3-green-btn min-h-[64px] w-full text-xl"
                  onClick={() => { sound("unlock"); onOpenLevel(nextNodeId); }}
                >
                  ▶ {copy(lang, "المستوى اللي جاي", "Next level", "Niveau suivant")}
                </button>
              )}
              <button
                type="button"
                className="m3-wood-btn min-h-[56px] w-full text-lg"
                onClick={() => { sound("tap"); onStateChange(top30RestartMatch(state)); }}
              >
                ↻ {copy(lang, "عاود باش تجيب نجوم كثر", "Replay for more stars", "Rejouer pour plus d'étoiles")}
              </button>
              <button type="button" className="m3-wood-btn min-h-[56px] w-full text-lg" onClick={exitToLevels}>
                {copy(lang, "رجع للمستويات", "Back to levels", "Retour aux niveaux")}
              </button>
            </div>
          </div>
        </div>
      )}

      {session.phase === "lost" && !busy && (
        <div className="m3-overlay" role="dialog" aria-modal="true" aria-label={copy(lang, "سالات الحركات", "Out of moves", "Plus de coups")}>
          <div className="m3-card text-center">
            <div className="text-6xl" aria-hidden>🌧</div>
            <h4 {...dirProps(lang)} className="mt-2 text-3xl font-black">
              {copy(lang, "سالات الحركات", "Out of moves", "Plus de coups")}
            </h4>
            <p {...dirProps(lang)} className="mt-2 font-bold opacity-80">
              {copy(
                lang,
                `جمعتي ${top30CollectedTarget(session)}/${session.targetCount} ${cropName.darija} و ${session.missionsDone}/${session.missions.length} مهمة. قريب!`,
                `You collected ${top30CollectedTarget(session)}/${session.targetCount} ${cropName.english} and ${session.missionsDone}/${session.missions.length} missions. Close!`,
                `Tu as récolté ${top30CollectedTarget(session)}/${session.targetCount} ${cropName.francais} et ${session.missionsDone}/${session.missions.length} missions. Presque !`,
              )}
            </p>
            <div className="mt-5 grid gap-3">
              {!session.continuedWithCoins && (
                <button
                  type="button"
                  disabled={state.coins < TOP30_CONTINUE_PRICE}
                  className="m3-green-btn min-h-[64px] w-full text-lg"
                  onClick={() => { sound("coin"); onStateChange(top30ContinueWithCoins(state)); }}
                >
                  +{TOP30_CONTINUE_MOVES} {copy(lang, "حركات", "moves", "coups")} · <CoinIcon size={16} /> {TOP30_CONTINUE_PRICE}
                  {state.coins < TOP30_CONTINUE_PRICE
                    ? ` (${copy(lang, "ما عندكش عملات كافية", "not enough coins", "pas assez de pièces")})`
                    : ""}
                </button>
              )}
              <button
                type="button"
                className="m3-wood-btn min-h-[60px] w-full text-lg"
                onClick={() => { sound("tap"); onStateChange(top30RestartMatch(state)); }}
              >
                ↻ {copy(lang, "عاود المستوى", "Retry level", "Réessayer")}
              </button>
              <button type="button" className="m3-wood-btn min-h-[56px] w-full text-lg" onClick={exitToLevels}>
                {copy(lang, "رجع للمستويات", "Back to levels", "Retour aux niveaux")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
