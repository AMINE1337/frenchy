"use client";

import { useEffect, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { verbById, type MasterVerb } from "../data/verb-master";
import {
  TOP30_FESTIVAL_TARGET_SECONDS,
  TOP30_GROUPS,
  TOP30_PRONOUNS,
  TOP30_SHOP_ITEMS,
  TOP30_TENSE_MARKERS,
  advanceCurrent,
  beginTop30Farm,
  buyTop30ShopItem,
  currentTop30Step,
  evidenceFor,
  gradeCurrent,
  isTop30VerbMastered,
  revealCurrent,
  revealSeason,
  tapBuildRow,
  top30DarijaMeaning,
  top30ExampleSentence,
  top30FarmFriend,
  top30GrowthForStep,
  top30HiddenCue,
  top30PatternParts,
  top30PresentLadder,
  top30Pronoun,
  top30PronounForm,
  top30Timeline,
  top30WiltingVerbIds,
  spendTop30Hint,
  type Top30MethodState,
  type Top30PronounId,
  type Top30ShopItemId,
  type Top30Step,
} from "../lib/top30-method";
import {
  loadTop30SoundMuted,
  playTop30Sound,
  saveTop30SoundMuted,
  type Top30SoundKind,
} from "../lib/top30-sound";
import { licenceUrl, recordingFor } from "../lib/real-audio";
import { proxyUrlFor } from "../lib/audio-proxy";
import { Btn } from "./ui";
import { SoulFox } from "./SoulFox";
import { VoiceRecorder } from "./VoiceRecorder";

function copy(lang: HelpLang, darija: string, english: string, francais: string): string {
  return lang === "darija" ? darija : lang === "francais" ? francais : english;
}

function dirProps(lang: HelpLang) {
  return lang === "darija"
    ? { dir: "rtl" as const, lang: "ar" }
    : {};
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

/* ---------------- farm friend art (pure SVG, no assets) ---------------- */

function FarmFeatureDetails({ feature, color, accent }: { feature: string; color: string; accent: string }) {
  switch (feature) {
    case "cow":
      return (<>
        <path d="M34 34 Q20 18 34 14 Q42 24 44 34 Z" fill="#FDE68A" stroke={accent} strokeWidth="2" />
        <path d="M86 34 Q100 18 86 14 Q78 24 76 34 Z" fill="#FDE68A" stroke={accent} strokeWidth="2" />
        <ellipse cx="38" cy="70" rx="13" ry="10" fill={accent} opacity=".75" />
        <ellipse cx="84" cy="58" rx="10" ry="13" fill={accent} opacity=".65" />
        <ellipse cx="60" cy="86" rx="20" ry="13" fill="#FBCFE8" />
        <circle cx="52" cy="86" r="3" fill={accent} /><circle cx="68" cy="86" r="3" fill={accent} />
      </>);
    case "chicken":
    case "rooster":
      return (<>
        <circle cx="48" cy="25" r="9" fill="#DC2626" /><circle cx="61" cy="20" r="10" fill="#EF4444" /><circle cx="73" cy="26" r="8" fill="#DC2626" />
        <path d="M52 66 L68 66 L60 78 Z" fill="#F97316" />
        <path d="M54 82 Q60 96 66 82 Q60 88 54 82" fill="#DC2626" />
        {feature === "rooster" && <path d="M88 62 Q112 42 104 18 Q92 34 82 48 Z" fill="#2563EB" />}
      </>);
    case "sheep":
    case "alpaca":
      return (<>
        {[38, 52, 66, 80].map((x) => <circle key={x} cx={x} cy="34" r="13" fill={color} stroke={accent} strokeWidth="1.5" />)}
        <ellipse cx="60" cy="88" rx="15" ry="9" fill="#FBCFE8" opacity=".8" />
      </>);
    case "pig":
      return (<>
        <path d="M34 38 L28 20 L48 28 Z" fill={accent} opacity=".65" />
        <path d="M86 38 L92 20 L72 28 Z" fill={accent} opacity=".65" />
        <ellipse cx="60" cy="82" rx="19" ry="14" fill="#F9A8D4" stroke={accent} strokeWidth="2" />
        <circle cx="53" cy="82" r="3" fill={accent} /><circle cx="67" cy="82" r="3" fill={accent} />
      </>);
    case "duck":
    case "swan":
      return (<>
        <path d="M42 70 Q60 62 78 70 Q72 86 60 86 Q48 86 42 70" fill="#F97316" />
        {feature === "swan" && <path d="M84 66 Q102 48 88 28" fill="none" stroke={color} strokeWidth="13" strokeLinecap="round" />}
      </>);
    case "goat":
    case "ox":
      return (<>
        <path d="M36 36 Q18 24 28 8 Q42 18 44 34 Z" fill="#D6D3D1" stroke={accent} strokeWidth="2" />
        <path d="M84 36 Q102 24 92 8 Q78 18 76 34 Z" fill="#D6D3D1" stroke={accent} strokeWidth="2" />
        {feature === "goat"
          ? <path d="M52 94 L60 110 L68 94 Z" fill={accent} />
          : <circle cx="60" cy="91" r="9" fill="none" stroke="#F59E0B" strokeWidth="4" />}
      </>);
    case "donkey":
    case "rabbit":
      return (<>
        <ellipse cx="42" cy="24" rx="10" ry="24" fill={color} stroke={accent} strokeWidth="2" transform="rotate(-12 42 24)" />
        <ellipse cx="78" cy="24" rx="10" ry="24" fill={color} stroke={accent} strokeWidth="2" transform="rotate(12 78 24)" />
        <ellipse cx="42" cy="26" rx="4" ry="15" fill="#F9A8D4" transform="rotate(-12 42 26)" />
        <ellipse cx="78" cy="26" rx="4" ry="15" fill="#F9A8D4" transform="rotate(12 78 26)" />
      </>);
    case "horse":
      return (<>
        <path d="M38 34 Q48 8 72 16 Q58 28 58 44 Q44 42 38 34" fill={accent} />
        <ellipse cx="60" cy="88" rx="18" ry="12" fill="#F5D0A9" />
        <circle cx="53" cy="88" r="2.5" fill={accent} /><circle cx="67" cy="88" r="2.5" fill={accent} />
      </>);
    case "bee":
      return (<>
        <ellipse cx="28" cy="52" rx="18" ry="10" fill="#E0F2FE" opacity=".9" transform="rotate(-28 28 52)" />
        <ellipse cx="92" cy="52" rx="18" ry="10" fill="#E0F2FE" opacity=".9" transform="rotate(28 92 52)" />
        <path d="M38 58 Q60 68 82 58 L82 70 Q60 80 38 70 Z" fill={accent} />
        <path d="M40 84 Q60 94 80 84 L78 96 Q60 104 42 96 Z" fill={accent} />
        <path d="M48 30 Q42 14 32 12 M72 30 Q78 14 88 12" stroke={accent} strokeWidth="4" fill="none" strokeLinecap="round" />
      </>);
    case "parrot":
      return (<>
        <path d="M48 64 Q68 58 72 74 Q58 88 48 78 Z" fill="#F97316" />
        <path d="M88 58 Q110 72 100 98 Q86 82 82 66 Z" fill="#2563EB" />
        <path d="M44 30 Q54 12 68 22 Q56 28 52 38 Z" fill="#EF4444" />
      </>);
    case "owl":
      return (<>
        <path d="M34 36 L28 16 L50 28 Z M86 36 L92 16 L70 28 Z" fill={accent} />
        <circle cx="45" cy="56" r="15" fill="#FFFBEB" /><circle cx="75" cy="56" r="15" fill="#FFFBEB" />
        <path d="M54 72 L66 72 L60 82 Z" fill="#F97316" />
      </>);
    case "cat":
      return (<>
        <path d="M34 40 L30 16 L52 30 Z M86 40 L90 16 L68 30 Z" fill={color} stroke={accent} strokeWidth="2" />
        <path d="M28 76 L46 80 M30 88 L47 84 M92 76 L74 80 M90 88 L73 84" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
      </>);
    case "frog":
      return (<>
        <circle cx="40" cy="38" r="14" fill={color} stroke={accent} strokeWidth="2" />
        <circle cx="80" cy="38" r="14" fill={color} stroke={accent} strokeWidth="2" />
        <ellipse cx="60" cy="88" rx="24" ry="13" fill="#DCFCE7" />
      </>);
    case "bear":
    case "mouse":
      return (<>
        <circle cx="34" cy="36" r="15" fill={color} stroke={accent} strokeWidth="2" />
        <circle cx="86" cy="36" r="15" fill={color} stroke={accent} strokeWidth="2" />
        <circle cx="34" cy="36" r="7" fill="#FBCFE8" /><circle cx="86" cy="36" r="7" fill="#FBCFE8" />
        <ellipse cx="60" cy="84" rx="18" ry="13" fill="#FDE68A" />
      </>);
    case "peacock":
      return (<>
        {[36, 48, 60, 72, 84].map((x, i) => (
          <g key={x}>
            <path d={`M60 48 Q${x} ${18 + Math.abs(i - 2) * 5} ${x} 8`} stroke={accent} strokeWidth="3" fill="none" />
            <circle cx={x} cy="10" r="6" fill="#22C55E" stroke="#2563EB" strokeWidth="2" />
          </g>
        ))}
        <path d="M52 68 L68 68 L60 79 Z" fill="#F97316" />
      </>);
    case "turkey":
      return (<>
        {[30, 45, 60, 75, 90].map((x) => <path key={x} d={`M60 62 Q${x} 28 ${x} 12 Q${x + 8} 34 68 58 Z`} fill={x % 30 === 0 ? "#DC2626" : "#F59E0B"} opacity=".9" />)}
        <path d="M52 68 L68 68 L60 79 Z" fill="#F97316" />
        <path d="M64 76 Q76 88 66 98 Q58 86 64 76" fill="#DC2626" />
      </>);
    case "dog":
      return (<>
        <ellipse cx="30" cy="58" rx="13" ry="25" fill={accent} transform="rotate(14 30 58)" />
        <ellipse cx="90" cy="58" rx="13" ry="25" fill={accent} transform="rotate(-14 90 58)" />
        <ellipse cx="60" cy="84" rx="19" ry="13" fill="#FFFBEB" />
      </>);
    case "hedgehog":
      return (<>
        {[24, 36, 48, 60, 72, 84, 96].map((x, i) => (
          <path key={x} d={`M${x} ${58 - Math.abs(i - 3) * 4} L${x - 5} 28 L${x + 8} 48 Z`} fill={accent} opacity=".85" />
        ))}
        <ellipse cx="60" cy="84" rx="17" ry="12" fill="#FDE68A" />
      </>);
    case "deer":
      return (<>
        <path d="M42 36 Q28 18 34 4 M42 36 Q24 32 16 18 M78 36 Q92 18 86 4 M78 36 Q96 32 104 18" stroke={accent} strokeWidth="5" fill="none" strokeLinecap="round" />
        <ellipse cx="60" cy="86" rx="17" ry="12" fill="#FDE68A" />
      </>);
    case "mole":
      return (<>
        <ellipse cx="60" cy="82" rx="17" ry="12" fill="#F9A8D4" />
        <path d="M28 92 L14 104 M34 98 L24 112 M92 92 L106 104 M86 98 L96 112" stroke="#FFFBEB" strokeWidth="5" strokeLinecap="round" />
      </>);
    case "stork":
      return (<>
        <path d="M58 68 L104 78 L58 84 Z" fill="#DC2626" />
        <path d="M36 42 Q54 18 76 30 Q58 34 50 48 Z" fill="#1F2937" />
      </>);
    default:
      return null;
  }
}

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
  const stateClass = state === "happy"
    ? "top30-friend-happy"
    : state === "nudge"
      ? "top30-friend-nudge"
      : state === "harvested"
        ? "top30-friend-harvested"
        : "top30-friend";
  const showSprout = growth !== undefined && growth > 0 && growth < 100;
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
      <path d="M22 108 Q60 98 98 108 L94 116 L26 116 Z" fill="#92400E" opacity=".55" />
      {friend.kind === "crop" ? (
        <>
          <path d="M60 112 Q58 82 60 58" stroke="#15803D" strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M60 92 Q34 84 28 62 Q54 64 60 84 Z" fill="#22C55E" />
          <path d="M60 84 Q86 76 92 54 Q66 56 60 76 Z" fill="#16A34A" />
          {friend.feature === "sunflower" && (
            <>
              {Array.from({ length: 12 }, (_, i) => {
                const angle = (i * Math.PI) / 6;
                const x = 60 + Math.cos(angle) * 27;
                const y = 42 + Math.sin(angle) * 27;
                return <ellipse key={i} cx={x} cy={y} rx="10" ry="16" fill={color} transform={`rotate(${i * 30} ${x} ${y})`} />;
              })}
              <circle cx="60" cy="42" r="24" fill={accent} />
              <circle cx="50" cy="38" r="3" fill="#451A03" /><circle cx="70" cy="38" r="3" fill="#451A03" />
              <path d="M50 50 Q60 58 70 50" stroke="#FFFBEB" strokeWidth="3" fill="none" strokeLinecap="round" />
            </>
          )}
          {friend.feature === "wheat" && (
            <>
              {[42, 60, 78].map((x) => (
                <g key={x}>
                  <path d={`M${x} 104 Q${x - 3} 66 ${x} 34`} stroke={accent} strokeWidth="4" fill="none" />
                  {[38, 50, 62].map((y) => (
                    <g key={y}>
                      <ellipse cx={x - 9} cy={y} rx="8" ry="13" fill={color} stroke={accent} transform={`rotate(-28 ${x - 9} ${y})`} />
                      <ellipse cx={x + 9} cy={y} rx="8" ry="13" fill={color} stroke={accent} transform={`rotate(28 ${x + 9} ${y})`} />
                    </g>
                  ))}
                </g>
              ))}
            </>
          )}
          {friend.feature === "pumpkin" && (
            <>
              <ellipse cx="60" cy="68" rx="38" ry="32" fill={color} />
              <path d="M42 40 Q34 68 42 96 M60 36 Q54 68 60 100 M78 40 Q86 68 78 96" stroke={accent} strokeWidth="3" fill="none" opacity=".55" />
              <path d="M58 38 Q62 22 76 20" stroke="#15803D" strokeWidth="7" fill="none" strokeLinecap="round" />
              <circle cx="48" cy="64" r="4" fill="#451A03" /><circle cx="72" cy="64" r="4" fill="#451A03" />
              <path d="M48 78 Q60 88 72 78" stroke="#451A03" strokeWidth="3" fill="none" strokeLinecap="round" />
            </>
          )}
          {friend.feature === "strawberry" && (
            <>
              <path d="M60 104 Q28 76 34 48 Q60 34 86 48 Q92 76 60 104" fill={color} />
              <path d="M38 46 Q52 28 60 42 Q68 28 82 46 Q68 52 60 46 Q52 52 38 46" fill={accent} />
              {[48, 62, 74, 54, 68].map((x, i) => <circle key={x} cx={x} cy={58 + i * 8} r="2.5" fill="#FFFBEB" />)}
              <circle cx="50" cy="62" r="3.5" fill="#451A03" /><circle cx="70" cy="62" r="3.5" fill="#451A03" />
            </>
          )}
          {friend.feature === "corn" && (
            <>
              <ellipse cx="60" cy="58" rx="24" ry="38" fill={color} stroke={accent} strokeWidth="2" />
              {[38, 52, 66, 80].map((y) => <path key={y} d={`M40 ${y} Q60 ${y + 7} 80 ${y}`} stroke={accent} strokeWidth="2.5" fill="none" opacity=".65" />)}
              <path d="M42 82 Q24 96 28 112 Q48 104 54 88 Z M78 82 Q96 96 92 112 Q72 104 66 88 Z" fill={accent} />
              <circle cx="52" cy="54" r="3.5" fill="#451A03" /><circle cx="68" cy="54" r="3.5" fill="#451A03" />
            </>
          )}
        </>
      ) : (
        <>
          {friend.variant === 0 && <ellipse cx="60" cy="68" rx="39" ry="37" fill={color} />}
          {friend.variant === 1 && <rect x="23" y="34" width="74" height="70" rx="27" fill={color} />}
          {friend.variant === 2 && <path d="M60 27 L96 60 L84 103 L36 103 L24 60 Z" fill={color} />}
          {friend.variant === 3 && <path d="M28 98 Q20 42 60 29 Q100 42 92 98 Q60 110 28 98 Z" fill={color} />}
          {friend.variant === 4 && <ellipse cx="60" cy="67" rx="43" ry="34" fill={color} />}
          {friend.variant === 5 && <path d="M34 35 Q60 19 86 35 L94 84 Q60 109 26 84 Z" fill={color} />}
          <ellipse cx="60" cy="84" rx="25" ry="17" fill="#FFFBEB" opacity=".82" />
          <FarmFeatureDetails feature={friend.feature} color={color} accent={accent} />
          <circle cx="34" cy="72" r="6" fill="#FDA4AF" opacity=".75" />
          <circle cx="86" cy="72" r="6" fill="#FDA4AF" opacity=".75" />
          <circle cx="46" cy="57" r="7.5" fill="#FFFBEB" />
          <circle cx="74" cy="57" r="7.5" fill="#FFFBEB" />
          <circle cx="46" cy="58" r="3.4" fill="#292524" />
          <circle cx="74" cy="58" r="3.4" fill="#292524" />
          <circle cx="47.3" cy="56.4" r="1.1" fill="#FFFBEB" />
          <circle cx="75.3" cy="56.4" r="1.1" fill="#FFFBEB" />
          {!["cow", "pig", "chicken", "rooster", "duck", "swan", "parrot", "owl", "peacock", "turkey", "stork"].includes(friend.feature) && (
            <path d="M50 76 Q60 84 70 76" stroke="#451A03" strokeWidth="3" fill="none" strokeLinecap="round" />
          )}
          <path d="M31 98 Q19 104 25 112 M89 98 Q101 104 95 112" stroke={accent} strokeWidth="7" strokeLinecap="round" fill="none" opacity=".75" />
        </>
      )}
      {showSprout && (
        <g aria-hidden>
          <path d="M60 112 Q60 98 60 90" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
          <path d="M60 96 Q46 94 42 82 Q56 82 60 92 Z" fill="#22C55E" />
          <path d="M60 92 Q74 90 78 78 Q64 78 60 88 Z" fill="#16A34A" />
        </g>
      )}
      {wilting && (
        <g aria-hidden>
          <path d="M96 18 Q108 36 96 46 Q84 36 96 18" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
          <circle cx="92" cy="38" r="2.5" fill="#E0F2FE" />
        </g>
      )}
      {state === "harvested" && (
        <g aria-hidden>
          <circle cx="94" cy="27" r="15" fill="#FACC15" stroke="#FFFBEB" strokeWidth="3" />
          <path d="M94 17 L97 24 L104 24 L99 29 L101 36 L94 32 L87 36 L89 29 L84 24 L91 24 Z" fill="#92400E" />
        </g>
      )}
      {locked && (
        <g aria-hidden>
          <rect x="82" y="78" width="30" height="26" rx="6" fill="#57534E" stroke="#FFFBEB" strokeWidth="3" />
          <path d="M88 78 V68 Q97 58 106 68 V78" fill="none" stroke="#57534E" strokeWidth="6" />
          <circle cx="97" cy="90" r="4" fill="#FFFBEB" />
        </g>
      )}
    </svg>
  );
}

function ChallengeArt({ kind, locked = false, done = false }: { kind: string; locked?: boolean; done?: boolean }) {
  const main = locked ? "#A8A29E" : done ? "#F59E0B" : "#DC2626";
  return (
    <svg width="64" height="64" viewBox="0 0 120 120" role="img" aria-label={kind} className={locked ? "opacity-50 grayscale" : ""}>
      <ellipse cx="60" cy="108" rx="42" ry="8" fill="#65A30D" opacity=".35" />
      {kind === "scarecrow" ? (
        <>
          <path d="M60 34 V108 M28 58 H92" stroke="#92400E" strokeWidth="8" strokeLinecap="round" />
          <circle cx="60" cy="34" r="19" fill="#FDE68A" stroke="#92400E" strokeWidth="3" />
          <path d="M34 28 Q60 8 86 28 L78 34 H42 Z" fill="#F59E0B" />
          <path d="M42 54 L60 48 L78 54 L84 92 H36 Z" fill="#38BDF8" />
          <circle cx="53" cy="34" r="3" fill="#451A03" /><circle cx="67" cy="34" r="3" fill="#451A03" />
          <path d="M50 43 Q60 49 70 43" stroke="#451A03" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M24 58 L60 24 L96 58 V104 H24 Z" fill={main} />
          <path d="M16 60 L60 18 L104 60 L94 68 L60 36 L26 68 Z" fill={done ? "#FACC15" : "#92400E"} />
          <rect x="44" y="68" width="32" height="36" rx="3" fill="#FFFBEB" stroke="#92400E" strokeWidth="4" />
          <path d="M44 68 L76 104 M76 68 L44 104" stroke="#92400E" strokeWidth="4" />
          <circle cx="60" cy="52" r="10" fill="#FFFBEB" stroke="#92400E" strokeWidth="3" />
          {kind === "greenhouse" && <path d="M30 58 V100 M60 38 V104 M90 58 V100" stroke="#A7F3D0" strokeWidth="5" />}
          {kind === "market" && <path d="M20 62 Q35 48 50 62 Q65 48 80 62 Q92 50 102 62 L96 76 H26 Z" fill="#FACC15" />}
          {kind === "festival" && <path d="M18 34 Q60 52 102 34" stroke="#7C3AED" strokeWidth="4" fill="none" />}
          {kind === "dairy" && <path d="M50 82 h20 l-3 18 H53 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />}
        </>
      )}
      {done && <path d="M88 18 L92 28 L102 28 L94 34 L97 44 L88 38 L79 44 L82 34 L74 28 L84 28 Z" fill="#FACC15" stroke="#92400E" strokeWidth="2" />}
      {locked && (
        <g aria-hidden>
          <rect x="82" y="78" width="30" height="26" rx="6" fill="#57534E" stroke="#FFFBEB" strokeWidth="3" />
          <path d="M88 78 V68 Q97 58 106 68 V78" fill="none" stroke="#57534E" strokeWidth="6" />
          <circle cx="97" cy="90" r="4" fill="#FFFBEB" />
        </g>
      )}
    </svg>
  );
}

/* ---------------- illustrated farm scene + purchased decorations ---------------- */

export function Top30FarmScene({
  decorations,
  compact = false,
}: {
  decorations: Top30ShopItemId[];
  compact?: boolean;
}) {
  const has = (id: Top30ShopItemId) => decorations.includes(id);
  return (
    <svg
      viewBox="0 0 640 190"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 top-0 w-full ${compact ? "h-36" : "h-48"}`}
    >
      <rect width="640" height="190" fill="#7DD3FC" />
      <g className="top30-sun-rays" opacity=".9">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M574 18 L580 2 L586 18 Z" fill="#FDE047" transform={`rotate(${i * 30} 580 42)`} />
        ))}
      </g>
      <circle cx="580" cy="42" r="27" fill="#FDE047" stroke="#F59E0B" strokeWidth="4" />
      <g className="top30-cloud" fill="#FFFFFF" opacity=".95">
        <ellipse cx="92" cy="42" rx="48" ry="20" /><ellipse cx="126" cy="34" rx="36" ry="18" />
        <ellipse cx="330" cy="30" rx="42" ry="17" /><ellipse cx="360" cy="24" rx="30" ry="15" />
      </g>
      <path d="M0 126 Q110 72 230 116 T470 108 T640 122 V190 H0 Z" fill="#86EFAC" />
      <path d="M0 150 Q150 112 320 146 T640 142 V190 H0 Z" fill="#4ADE80" />
      {has("windmill") && (
        <g data-decoration="windmill">
          <path d="M492 154 L510 74 H532 L550 154 Z" fill="#FFFBEB" stroke="#92400E" strokeWidth="4" />
          <g className="top30-windmill-blades">
            {[0, 90, 180, 270].map((angle) => (
              <path key={angle} d="M521 70 L510 22 H532 Z" fill="#FDE68A" stroke="#92400E" strokeWidth="3" transform={`rotate(${angle} 521 70)`} />
            ))}
          </g>
          <circle cx="521" cy="70" r="8" fill="#92400E" />
        </g>
      )}
      <g data-decoration={has("barnUpgrade") ? "barnUpgrade" : "barn"}>
        <path d="M58 92 L116 48 L174 92 V156 H58 Z" fill="#DC2626" />
        <path d="M46 96 L116 38 L186 96 L172 106 L116 58 L60 106 Z" fill={has("barnUpgrade") ? "#FACC15" : "#92400E"} />
        <rect x="94" y="106" width="44" height="50" fill="#FFFBEB" stroke="#92400E" strokeWidth="5" />
        <path d="M94 106 L138 156 M138 106 L94 156" stroke="#92400E" strokeWidth="5" />
        <circle cx="116" cy="84" r="13" fill="#FFFBEB" stroke="#92400E" strokeWidth="4" />
        {has("barnUpgrade") && (
          <>
            <path d="M116 38 V12" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
            <path d="M116 12 L146 20 L116 30 Z" fill="#65A30D" />
          </>
        )}
      </g>
      <g stroke="#92400E" strokeWidth="6" strokeLinecap="round" opacity={has("fence") ? 1 : .72} data-decoration={has("fence") ? "fence" : "base-fence"}>
        <path d="M196 150 H452" />
        <path d="M196 166 H452" />
        {[206, 246, 286, 326, 366, 406, 442].map((x) => <path key={x} d={`M${x} 136 V176`} />)}
      </g>
      <g stroke="#15803D" strokeWidth="5" strokeLinecap="round">
        {[230, 270, 310, 350, 390, 430].map((x) => (
          <path key={x} d={`M${x} 184 Q${x - 8} 166 ${x - 14} 160 M${x} 184 Q${x} 164 ${x + 3} 156 M${x} 184 Q${x + 9} 168 ${x + 15} 162`} fill="none" />
        ))}
      </g>
      {has("flowers") && (
        <g data-decoration="flowers">
          {[210, 252, 294, 336, 378, 420, 462, 590].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 186 V164`} stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
              {[0, 72, 144, 216, 288].map((angle) => (
                <circle key={angle} cx={x + Math.cos(angle * Math.PI / 180) * 8} cy={158 + Math.sin(angle * Math.PI / 180) * 8} r="6" fill={i % 2 ? "#F472B6" : "#FACC15"} />
              ))}
              <circle cx={x} cy="158" r="5" fill="#FFFBEB" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

function GrowthBar({ value, max = 100, label }: { value: number; max?: number; label: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="w-full" role="img" aria-label={`${label} ${value}/${max}`}>
      <div className="h-4 overflow-hidden rounded-full border border-[#92400E]/50 bg-[#FFFBEB]">
        <div
          className="top30-growth-fill h-full rounded-full"
          style={{
            width: `${pct}%`,
            background: pct >= 100 ? "#FACC15" : pct >= 55 ? "#65A30D" : "#38BDF8",
          }}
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
      {parts.stem && <span className="rounded-md bg-sky-200/80 px-0.5">{parts.stem}</span>}
      <span className="rounded-md bg-yellow-300/90 px-0.5 font-black text-[#451A03]">{parts.ending}</span>
    </span>
  );
}

/* ---------------- quiet reference pieces ---------------- */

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

/* ---------------- farm map + shop for the hub ---------------- */

export function Top30FarmMap({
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
  const finalUnlocked = (state.day2ReviewDone && state.completedGroups.length >= 6) || state.finalDone;
  const wilting = new Set(top30WiltingVerbIds(state));
  return (
    <div className="grid gap-4" aria-label={copy(lang, "خريطة المزرعة", "Farm map", "Carte de la ferme")}>
      {TOP30_GROUPS.map((group) => {
        const done = state.completedGroups.includes(group.index);
        const unlocked = group.index === 0
          || done
          || (state.completedGroups.includes(group.index - 1) && (group.index !== 3 || state.day2ReviewDone));
        const current = unlocked && !done && group.index === currentGroupIndex;
        const stars = state.groupStars[String(group.index)] ?? 0;
        const firstUnharvested = group.verbs.findIndex((verb) => !state.harvestedVerbIds.includes(verb.id) && !isTop30VerbMastered(state, verb.id));
        return (
          <section
            key={group.index}
            className={`top30-farm-scene rounded-[28px] border-2 p-4 pt-24 ${current ? "border-[#65A30D]" : ""} ${unlocked ? "" : "opacity-70"}`}
            style={{ background: `linear-gradient(180deg, ${group.sky} 0%, #ECFDF5 52%, ${group.ground} 100%)` }}
          >
            <Top30FarmScene decorations={state.decorations} compact />
            <div className="top30-wood relative z-10 flex flex-wrap items-start justify-between gap-2 rounded-3xl border-2 px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm font-black uppercase tracking-wide text-[#FDE68A]">
                  {copy(lang, `المزرعة ${group.index + 1} · النهار ${group.day}`, `Farm ${group.index + 1} · Day ${group.day}`, `Ferme ${group.index + 1} · Jour ${group.day}`)}
                </p>
                <h3 {...dirProps(lang)} className="text-2xl font-black break-words">
                  {copy(lang, group.zoneDarija, group.zoneEnglish, group.zoneFrancais)}
                </h3>
              </div>
              <span className="rounded-full bg-[#FFFBEB] px-3 py-1 font-black text-[#92400E]" aria-label={`${stars}/3`}>
                {"★".repeat(stars)}{"☆".repeat(3 - stars)}
              </span>
            </div>

            <div className="relative z-10 mt-4">
              <svg className="pointer-events-none absolute inset-x-0 top-10 hidden h-8 w-full sm:block" viewBox="0 0 320 32" preserveAspectRatio="none" aria-hidden>
                <path d="M16 22 C70 2 105 30 160 14 S255 2 304 20" fill="none" stroke={group.color} strokeWidth="4" strokeLinecap="round" className="top30-path-line" opacity=".65" />
              </svg>
              <ol className="relative grid grid-cols-3 gap-2 sm:grid-cols-6">
                {group.verbs.map((verb, verbIndex) => {
                  const harvested = state.harvestedVerbIds.includes(verb.id) || isTop30VerbMastered(state, verb.id);
                  const evidence = evidenceFor(state, verb.id);
                  const inProgress = !harvested && (evidence.correct > 0 || evidence.wrong > 0 || (state.session?.growth[verb.id] ?? 0) > 0);
                  const ready = unlocked && !harvested && verbIndex === firstUnharvested;
                  const needsWater = wilting.has(verb.id);
                  const status = !unlocked
                    ? copy(lang, "مسدود", "locked", "verrouillé")
                    : needsWater
                      ? copy(lang, "عطشان، خاصو الماء", "wilting, needs water", "a soif, à arroser")
                      : harvested
                        ? copy(lang, "محصود", "harvested", "récolté")
                        : inProgress
                          ? copy(lang, "كيكبر", "growing", "en train de pousser")
                          : ready
                            ? copy(lang, "واجد للزرع", "ready to plant", "prêt à planter")
                            : copy(lang, "في الحقل", "in the field", "dans le champ");
                  return (
                    <li key={verb.id} className="min-w-0 text-center">
                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onOpenGroup(group.index)}
                        aria-label={`${verb.infinitive} · ${status}`}
                        className={`top30-plot relative mx-auto grid min-h-[112px] w-full place-items-center rounded-3xl border-2 px-1 py-2 ${ready ? "top30-plot-current top30-plot-ready" : "border-[#B45309]/60"} ${harvested ? "top30-plot-mastered" : ""} ${needsWater ? "top30-plot-wilting" : ""}`}
                      >
                        <Top30FarmAvatar
                          verbId={verb.id}
                          size={62}
                          locked={!unlocked}
                          wilting={needsWater}
                          growth={harvested ? 100 : inProgress ? 45 : 0}
                          state={harvested ? "harvested" : "idle"}
                        />
                        <span lang="fr" className="mt-1 block max-w-full truncate text-sm font-black">{verb.infinitive}</span>
                        <span {...dirProps(lang)} className="block max-w-full truncate text-[11px] font-bold text-muted">
                          {!unlocked ? "🔒 " : needsWater ? "💧 " : harvested ? "★ " : inProgress ? "🌱 " : ready ? "☀ " : ""}{status}
                        </span>
                      </button>
                    </li>
                  );
                })}
                <li className="min-w-0 text-center">
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onOpenGroup(group.index)}
                    aria-label={copy(lang, group.challengeDarija, group.challengeEnglish, group.challengeFrancais)}
                    className={`top30-plot relative mx-auto grid min-h-[112px] w-full place-items-center rounded-3xl border-2 px-1 py-2 ${done ? "top30-plot-mastered" : "border-[#B45309]/60"}`}
                  >
                    <ChallengeArt kind={group.challengeKind} locked={!unlocked} done={done} />
                    <span {...dirProps(lang)} className="mt-1 block max-w-full text-xs font-black leading-tight">
                      {done ? "✓ " : ""}{copy(lang, "مهرجان الحصاد", "Harvest Festival", "Fête de la récolte")}
                    </span>
                    <span className="block text-[11px] font-bold text-muted" aria-label={`${stars}/3`}>
                      {"★".repeat(stars)}{"☆".repeat(3 - stars)}
                    </span>
                  </button>
                </li>
              </ol>
            </div>
            {!unlocked && (
              <p {...dirProps(lang)} className="relative z-10 mt-3 rounded-2xl bg-[#FFFBEB]/90 px-3 py-2 font-semibold text-muted">
                {copy(lang, "هاد المزرعة مسدودة حتى تسالي مهرجان الحصاد اللي قبلها.", "This farm is locked until you finish the previous harvest festival.", "Cette ferme est verrouillée jusqu'à la fête de la récolte précédente.")}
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
          className={`min-h-[84px] rounded-[24px] border-2 p-4 text-start ${reviewUnlocked ? "top30-plot border-[#65A30D]" : "border-line bg-surface2 opacity-60"}`}
        >
          <span {...dirProps(lang)} className="block text-xl font-black">
            {copy(lang, "سقي مراجعة النهار الثاني", "Day 2 watering review", "Arrosage de révision du jour 2")}
          </span>
          <span className="mt-1 block font-semibold text-muted">{state.day2ReviewDone ? "✓ 15" : "15"}</span>
        </button>
        <button
          type="button"
          disabled={!finalUnlocked}
          onClick={onOpenFinal}
          className={`min-h-[84px] rounded-[24px] border-2 p-4 text-start ${finalUnlocked ? "top30-plot border-[#D97706]" : "border-line bg-surface2 opacity-60"}`}
        >
          <span {...dirProps(lang)} className="block text-xl font-black">
            {copy(lang, "مهرجان الحصاد الأخير", "Final Harvest Festival", "Grande fête finale de la récolte")}
          </span>
          <span className="mt-1 block font-semibold text-muted">{state.finalDone ? "✓ 30" : "30"}</span>
        </button>
      </div>
    </div>
  );
}

export function Top30FarmShop({
  lang,
  state,
  onStateChange,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  onStateChange: (next: Top30MethodState) => void;
}) {
  const [muted, setMuted] = useState(false);
  useEffect(() => { setMuted(loadTop30SoundMuted()); }, []);
  return (
    <section className="top30-farm-scene relative mt-5 rounded-[28px] border-2 p-4 pt-24" aria-label={copy(lang, "متجر المزرعة", "Farm shop", "Boutique de la ferme")}>
      <Top30FarmScene decorations={state.decorations} compact />
      <div className="relative z-10">
        <div className="top30-wood flex flex-wrap items-center justify-between gap-2 rounded-3xl border-2 px-4 py-3">
          <h3 {...dirProps(lang)} className="text-2xl font-black">
            {copy(lang, "متجر المزرعة", "Farm shop", "Boutique de la ferme")}
          </h3>
          <span className="rounded-full bg-[#FDE047] px-3 py-1 font-black text-[#713F12]">
            ● {state.coins} {copy(lang, "عملات", "coins", "pièces")}
          </span>
        </div>
        <p {...dirProps(lang)} className="mt-3 rounded-2xl bg-[#FFFBEB]/95 px-4 py-3 font-semibold leading-relaxed">
          {copy(
            lang,
            "الزينة اللي شريتي كتبان في المزرعة. بطاقات التلميح وتجميد السلسلة كيعاونوك، ولكن ما كيبدلوش الحفظ.",
            "Decorations you buy appear on the farm. Hint tokens and streak freeze help you, but they never replace memorising.",
            "Les décorations achetées apparaissent dans la ferme. Les indices et le gel de série aident, sans remplacer la mémorisation.",
          )}
        </p>
        <div className="mt-3 flex flex-wrap gap-2 font-black">
          <span className="rounded-full bg-[#FFFBEB] px-3 py-2">
            {copy(lang, `بطاقات التلميح ${state.hintTokens}`, `Hint tokens ${state.hintTokens}`, `Jetons d'indice ${state.hintTokens}`)}
          </span>
          <span className="rounded-full bg-[#FFFBEB] px-3 py-2">
            {copy(lang, `تجميد السلسلة ${state.streakFreeze}`, `Streak freeze ${state.streakFreeze}`, `Gel de série ${state.streakFreeze}`)}
          </span>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {TOP30_SHOP_ITEMS.map((item) => {
            const owned = item.kind === "decoration" && state.decorations.includes(item.id);
            const affordable = state.coins >= item.price;
            return (
              <li key={item.id} className="rounded-3xl border-2 border-[#B45309]/50 bg-[#FFFBEB]/95 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 {...dirProps(lang)} className="text-xl font-black break-words">
                      {copy(lang, item.nameDarija, item.nameEnglish, item.nameFrancais)}
                    </h4>
                    <p {...dirProps(lang)} className="mt-1 font-semibold leading-relaxed text-muted break-words">
                      {copy(lang, item.detailDarija, item.detailEnglish, item.detailFrancais)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#FDE047] px-3 py-1 font-black text-[#713F12]">● {item.price}</span>
                </div>
                <button
                  type="button"
                  disabled={owned || !affordable}
                  onClick={() => {
                    playTop30Sound("shop", muted);
                    onStateChange(buyTop30ShopItem(state, item.id));
                  }}
                  className={`mt-3 min-h-[52px] w-full rounded-full px-4 font-black ${owned ? "bg-[#DCFCE7] text-[#166534]" : affordable ? "bg-[#65A30D] text-white" : "bg-[#E7E5E4] text-[#78716C]"}`}
                >
                  {owned
                    ? copy(lang, "عندك، باينة في المزرعة ✓", "Owned, visible on the farm ✓", "Achetée, visible dans la ferme ✓")
                    : affordable
                      ? copy(lang, "شري بالعملات", "Buy with coins", "Acheter avec des pièces")
                      : copy(lang, "خاصك عملات أكثر", "Need more coins", "Il faut plus de pièces")}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- speaking session ---------------- */

function missionTitle(lang: HelpLang, step: Top30Step): string {
  if (step.returnVisit) return copy(lang, "محصول عطشان رجع", "A thirsty crop returns", "Une culture assoiffée revient");
  switch (step.kind) {
    case "anchor": return copy(lang, "ازرع الفعل", "Plant the verb", "Plante le verbe");
    case "buildLadder": return copy(lang, "رتب أحواض الضمائر", "Arrange the pronoun beds", "Range les plates-bandes des pronoms");
    case "hideLadder": return copy(lang, "اسقِ من الذاكرة", "Water from memory", "Arrose de mémoire");
    case "meaning": return copy(lang, "اطعم المعنى", "Feed the meaning", "Nourris le sens");
    case "flip": return copy(lang, "بدّل الضمير واسقِ", "Change the pronoun and water", "Change de pronom et arrose");
    case "timeJourney": return copy(lang, "رحلة الفصول الأربعة", "Journey through four seasons", "Voyage des quatre saisons");
    case "useIt": return copy(lang, "حوار في المزرعة", "Farm dialogue", "Dialogue à la ferme");
    case "error": return copy(lang, "صلح الغلطة بلطف", "Fix the mistake gently", "Corrige l'erreur en douceur");
    case "story": return copy(lang, "قصة مهرجان الحصاد", "Harvest-festival story", "Histoire de la fête de la récolte");
    case "festivalMeaning": return copy(lang, "معنى المهرجان", "Festival meaning", "Sens de la fête");
  }
}

function missionInstruction(lang: HelpLang, step: Top30Step): string {
  switch (step.kind) {
    case "anchor":
      return copy(lang, "شوف الفعل والمعنى والجمل الأربعة، وقولهم بصوت عالي.", "Look at the verb, meaning and four sentences, then say them aloud.", "Regarde le verbe, le sens et les quatre phrases, puis dis-les à voix haute.");
    case "buildLadder":
      return copy(lang, "ضغط على الضمائر بالترتيب، وقول كل صيغة بصوت عالي.", "Tap the pronouns in order and say each form aloud.", "Touche les pronoms dans l'ordre et dis chaque forme à voix haute.");
    case "hideLadder":
      return copy(lang, "قول السلم كامل بصوت عالي قبل ما تبين الجواب.", "Say the whole ladder aloud before revealing.", "Dis toute l'échelle à voix haute avant de révéler.");
    case "meaning":
      return step.meaningDirection === "meaningToVerb"
        ? copy(lang, "قول الفعل بالفرنسية بصوت عالي.", "Say the French verb aloud.", "Dis le verbe en français à voix haute.")
        : copy(lang, "قول المعنى بصوت عالي.", "Say the meaning aloud.", "Dis le sens à voix haute.");
    case "flip":
      return copy(lang, "قول الجملة بالضمير الجديد بصوت عالي قبل ما تبان.", "Say the sentence with the new pronoun aloud before it appears.", "Dis la phrase avec le nouveau pronom à voix haute avant qu'elle apparaisse.");
    case "timeJourney":
      return copy(lang, "قول الجملة، من بعد ضغط على بطاقة الفصل باش تبان.", "Say each sentence, then tap its season card to reveal it.", "Dis chaque phrase, puis touche sa carte de saison pour la révéler.");
    case "useIt":
      return copy(lang, "جاوب بجملة كاملة بصوت عالي قبل ما تبين الجواب.", "Answer with a full sentence aloud before revealing.", "Réponds par une phrase complète à voix haute avant de révéler.");
    case "error":
      return copy(lang, "هاد الجملة فيها غلطة. قول الجملة الصحيحة بصوت عالي.", "This sentence has a mistake. Say the correct sentence aloud.", "Cette phrase contient une erreur. Dis la phrase correcte à voix haute.");
    case "story":
      return copy(lang, "كمل سطر القصة بصوت عالي قبل ما يبان.", "Complete the story line aloud before it appears.", "Complète la ligne de l'histoire à voix haute avant qu'elle apparaisse.");
    case "festivalMeaning":
      return copy(lang, "قول الفعل بالفرنسية بصوت عالي باش يكمل مهرجان الحصاد.", "Say the French verb aloud to complete the harvest festival.", "Dis le verbe en français à voix haute pour terminer la fête de la récolte.");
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
        <li key={pronoun.id} className="flex min-h-[50px] flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-[#FFFBEB]/95 px-3 py-2">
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

/**
 * Exact verified human recording only. If the manifest has no exact match,
 * say so honestly; never replace it with a synthetic voice.
 */
function ExactRealRecording({ text, lang }: { text: string; lang: HelpLang }) {
  const recording = recordingFor(text);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  if (!recording) {
    return (
      <p {...dirProps(lang)} className="rounded-2xl bg-[#E0F2FE]/95 px-4 py-3 font-semibold leading-relaxed">
        {copy(
          lang,
          "ما كاينش تسجيل بصوت إنسان حقيقي لهاد الجملة بالضبط بعد. قولها بصوتك وسجل راسك، وما غاديش نعوضوها بصوت آلي.",
          "There is no exact real-human recording for this sentence yet. Say and record it in your own voice; we will not replace it with a robot voice.",
          "Il n'y a pas encore d'enregistrement humain exact pour cette phrase. Dis-la et enregistre-la avec ta voix, sans voix robotique.",
        )}
      </p>
    );
  }
  const src = proxyUrlFor(recording);
  const licence = licenceUrl(recording);
  return (
    <div className="rounded-2xl bg-[#E0F2FE]/95 px-4 py-3">
      <audio
        ref={audioRef}
        preload="none"
        src={src ?? undefined}
        onEnded={() => setPlaying(false)}
        onError={() => { setPlaying(false); setError(true); }}
      />
      <button
        type="button"
        className="min-h-[52px] rounded-full bg-[#0284C7] px-5 font-black text-white"
        onClick={async () => {
          const element = audioRef.current;
          if (!element || !src) { setError(true); return; }
          if (playing) { element.pause(); setPlaying(false); return; }
          try {
            await element.play();
            setPlaying(true);
            setError(false);
          } catch {
            setError(true);
          }
        }}
      >
        {playing ? "⏸ " : "▶ "}
        {copy(lang, "سمعها بصوت إنسان حقيقي", "Hear the exact real-human recording", "Écouter l'enregistrement humain exact")}
      </button>
      <p className="mt-2 text-sm font-semibold text-muted">
        {copy(lang, "صوت إنسان حقيقي", "Real human voice", "Voix humaine réelle")}
        {recording.speaker ? ` · ${recording.speaker}` : ""} ·{" "}
        <a className="underline underline-offset-2" href={recording.pageUrl} target="_blank" rel="noreferrer">
          {recording.source === "tatoeba" ? "Tatoeba" : "Lingua Libre"}
        </a>
        {" · "}
        {licence
          ? <a className="underline underline-offset-2" href={licence} target="_blank" rel="noreferrer">{recording.licence}</a>
          : recording.licence}
      </p>
      {error && (
        <p {...dirProps(lang)} className="mt-2 font-semibold text-bad">
          {copy(lang, "الصوت ما خدمش هاد المرة. عاود الضغط.", "Audio did not load this time. Tap again.", "L'audio n'a pas chargé. Touche encore.")}
        </p>
      )}
    </div>
  );
}

function BasketArt() {
  return (
    <svg className="top30-basket" width="118" height="104" viewBox="0 0 140 120" role="img" aria-label="Récolte">
      <circle cx="42" cy="38" r="18" fill="#EF4444" />
      <circle cx="70" cy="30" r="20" fill="#F59E0B" />
      <circle cx="98" cy="40" r="17" fill="#84CC16" />
      <path d="M42 22 Q48 8 62 10 M70 12 Q76 0 90 4" stroke="#15803D" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M18 58 H122 L110 112 H30 Z" fill="#B45309" />
      <path d="M18 58 H122 L118 74 H22 Z" fill="#92400E" />
      <path d="M38 74 L44 112 M70 74 V112 M102 74 L96 112" stroke="#78350F" strokeWidth="5" />
      <path d="M24 92 H116" stroke="#FDE68A" strokeWidth="5" />
    </svg>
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
  const [showHints, setShowHints] = useState(true);
  const [nowMs, setNowMs] = useState(Date.now());
  const swipeStartX = useRef<number | null>(null);

  useEffect(() => { setMuted(loadTop30SoundMuted()); }, []);
  useEffect(() => {
    if (session?.phase !== "festival" || session.festivalStartedAt === null) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [session?.phase, session?.festivalStartedAt]);

  if (!session) return null;

  const sound = (kind: Top30SoundKind) => playTop30Sound(kind, muted);
  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    saveTop30SoundMuted(next);
    if (!next) playTop30Sound("bird", false);
  };

  const group = session.groupIndex !== null ? TOP30_GROUPS[session.groupIndex] : null;
  const zoneTitle = session.kind === "group" && group
    ? copy(lang, group.zoneDarija, group.zoneEnglish, group.zoneFrancais)
    : session.kind === "day2Review"
      ? copy(lang, "سقي مراجعة النهار الثاني", "Day 2 watering review", "Arrosage de révision du jour 2")
      : session.kind === "wilting"
        ? copy(lang, "سقي المحاصيل العطشانة", "Water the wilting crops", "Arroser les cultures assoiffées")
        : copy(lang, "مهرجان الحصاد الأخير", "Final Harvest Festival", "Grande fête finale de la récolte");
  const progress = session.steps.length ? Math.min(1, session.index / session.steps.length) : 0;
  const festivalElapsed = session.festivalStartedAt === null
    ? null
    : Math.max(0, Math.floor((nowMs - session.festivalStartedAt) / 1000));
  const festivalLeft = festivalElapsed === null
    ? null
    : Math.max(0, TOP30_FESTIVAL_TARGET_SECONDS - festivalElapsed);
  const festivalClock = festivalLeft === null
    ? ""
    : `${Math.floor(festivalLeft / 60)}:${String(festivalLeft % 60).padStart(2, "0")}`;

  const header = (
    <div className="mb-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onBack} aria-label={copy(lang, "رجع", "Back", "Retour")} className="min-h-[48px] min-w-[48px] rounded-full bg-[#FFFBEB] text-2xl font-black shadow-sm">←</button>
        <div className="min-w-0 flex-1">
          <p {...dirProps(lang)} className="truncate text-xl font-black">{zoneTitle}</p>
          <p {...dirProps(lang)} className="text-sm font-bold text-muted">
            {copy(lang, `أيام متتابعة ${state.streakDays}`, `Streak ${state.streakDays} days`, `Série ${state.streakDays} jours`)}
          </p>
        </div>
        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={muted}
          aria-label={muted ? copy(lang, "شعل أصوات المزرعة", "Unmute farm sounds", "Activer les sons de la ferme") : copy(lang, "سكت أصوات المزرعة", "Mute farm sounds", "Couper les sons de la ferme")}
          className="min-h-[48px] min-w-[48px] rounded-full bg-[#FFFBEB] px-3 font-black shadow-sm"
        >
          {muted ? "🔇" : "🔊"}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 font-black" aria-label="XP coins sunny streak water">
        <span className="rounded-full bg-[#FFFBEB] px-3 py-2">XP {state.totalXp}</span>
        <span className="rounded-full bg-[#FDE047] px-3 py-2 text-[#713F12]">● {state.coins} {copy(lang, "عملات", "coins", "pièces")}</span>
        <span key={session.sunnyStreak} className={`rounded-full bg-[#FFFBEB] px-3 py-2 ${session.sunnyStreak >= 2 ? "top30-sunny-pop" : ""}`}>
          ☀ {copy(lang, "سلسلة مشمسة", "Sunny streak", "Série ensoleillée")} ×{session.sunnyStreak}
        </span>
        <span className="rounded-full bg-[#E0F2FE] px-3 py-2" aria-label={`${session.waterDrops} water drops`}>
          {"💧".repeat(session.waterDrops)}{"○".repeat(3 - session.waterDrops)}
        </span>
        {session.phase === "festival" && festivalLeft !== null && (
          <span className="rounded-full bg-[#FEF3C7] px-3 py-2 tabular-nums" aria-label={copy(lang, "وقت المهرجان", "Festival timer", "Temps de la fête")}>
            ⏱ {festivalClock}
          </span>
        )}
        <span className="ms-auto rounded-full bg-[#FFFBEB] px-3 py-2 tabular-nums">
          {Math.min(session.index + 1, session.steps.length)}/{session.steps.length}
        </span>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full border border-[#92400E]/40 bg-[#FFFBEB]" role="img" aria-label={`${Math.round(progress * 100)}%`}>
        <div className="top30-journey-fill h-full rounded-full bg-[#65A30D]" style={{ width: `${progress * 100}%` }} />
      </div>
      {group && (
        <ol className="mt-3 grid grid-cols-6 gap-1" aria-label={copy(lang, "أحواض المزرعة", "Farm plots", "Plates-bandes de la ferme")}>
          {group.verbs.map((verb, index) => {
            const harvested = state.harvestedVerbIds.includes(verb.id) || (session.growth[verb.id] ?? 0) >= 100;
            const current = step?.verbId === verb.id && !step.festival;
            return (
              <li key={verb.id} className={`top30-plot relative grid min-h-[58px] place-items-center rounded-2xl border-2 px-1 ${current ? "top30-plot-current border-[#65A30D]" : "border-[#B45309]/40"} ${harvested ? "top30-plot-mastered" : ""}`}>
                <Top30FarmAvatar verbId={verb.id} size={38} growth={session.growth[verb.id] ?? 0} state={harvested ? "harvested" : "idle"} locked={!harvested && !current && index > (step?.verbIndex ?? 0) && session.phase !== "done"} />
                <span lang="fr" className="max-w-full truncate text-[10px] font-black">{verb.infinitive}</span>
              </li>
            );
          })}
          <li className={`top30-plot relative grid min-h-[58px] place-items-center rounded-2xl border-2 px-1 ${session.phase === "festival" ? "top30-plot-current border-[#D97706]" : "border-[#B45309]/40"} ${session.phase === "done" ? "top30-plot-mastered" : ""}`}>
            <ChallengeArt kind={group.challengeKind} done={session.phase === "done"} />
            <span {...dirProps(lang)} className="max-w-full truncate text-[10px] font-black">{copy(lang, "المهرجان", "Festival", "Fête")}</span>
          </li>
        </ol>
      )}
    </div>
  );

  const sticky = (children: React.ReactNode) => (
    <div className="fixed inset-x-0 bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))] z-20 border-t border-[#B45309]/40 bg-[#FFFBEB]/95 px-3 py-3 backdrop-blur md:bottom-4 md:border-0 md:bg-transparent md:px-0">
      <div className="mx-auto flex w-full max-w-2xl gap-3">{children}</div>
    </div>
  );

  if (session.phase === "intro") {
    const verbs = group?.verbs ?? [...new Set(session.steps.map((item) => item.verbId))].slice(0, 5).map((id) => verbById[id]);
    return (
      <div className="top30-farm anim-slide-up mx-auto w-full max-w-2xl pb-44 md:pb-36">
        {header}
        <section className="top30-farm-scene relative rounded-[32px] border-2 p-5 pt-40 text-center">
          <Top30FarmScene decorations={state.decorations} />
          <div className="relative z-10">
            <div className="flex items-end justify-center gap-2">
              <SoulFox mood="thinking" size={76} />
              {verbs[0] && <Top30FarmAvatar verbId={verbs[0].id} size={118} />}
            </div>
            <h2 {...dirProps(lang)} className="top30-wood mx-auto mt-3 max-w-xl rounded-3xl border-2 px-4 py-3 text-3xl font-black break-words">
              {zoneTitle}
            </h2>
            <p {...dirProps(lang)} className="mx-auto mt-4 max-w-xl rounded-3xl bg-[#FFFBEB]/95 px-4 py-4 text-lg font-semibold leading-relaxed break-words">
              {copy(
                lang,
                "نونو معاك في المزرعة. كل فعل هو حيوان ولا محصول. القراية بوحدها ما كتكبرش المحصول: قول الصيغة المخبية بصوت عالي باش تسقي وتطعم وتحصد.",
                "Nounou is with you on the farm. Every verb is an animal or crop. Reading alone does not grow it: say the hidden form aloud to water, feed and harvest.",
                "Nounou est avec toi à la ferme. Chaque verbe est un animal ou une culture. Lire seul ne le fait pas pousser : dis la forme cachée à voix haute pour arroser, nourrir et récolter.",
              )}
            </p>
            {verbs.length > 0 && (
              <ol className="mt-5 grid grid-cols-5 gap-1">
                {verbs.map((verb) => (
                  <li key={verb.id} className="top30-plot min-w-0 rounded-2xl border border-[#B45309]/40 px-1 py-2">
                    <Top30FarmAvatar verbId={verb.id} size={52} />
                    <span lang="fr" className="block truncate text-xs font-black">{verb.infinitive}</span>
                  </li>
                ))}
              </ol>
            )}
            {group && (
              <p {...dirProps(lang)} className="mt-4 rounded-2xl bg-[#FEF3C7]/95 px-4 py-3 font-black">
                {copy(lang, `في الأخير: ${group.challengeDarija}`, `At the end: ${group.challengeEnglish}`, `À la fin : ${group.challengeFrancais}`)}
              </p>
            )}
          </div>
        </section>
        {sticky(
          <Btn
            variant="primary"
            className="min-h-[68px] flex-1 text-xl"
            onClick={() => { sound("bird"); onStateChange(beginTop30Farm(state)); }}
          >
            {copy(lang, "كمل المغامرة / Entrer dans la Ferme", "Continue the adventure / Entrer dans la Ferme", "Continuer l'aventure / Entrer dans la Ferme")}
          </Btn>,
        )}
      </div>
    );
  }

  if (session.phase === "done") {
    const collected = group?.verbs ?? Object.keys(session.verbResults).map((id) => verbById[id]).filter(Boolean);
    return (
      <div className="top30-farm anim-slide-up mx-auto w-full max-w-2xl pb-44 md:pb-36">
        {header}
        <section className="top30-farm-scene relative overflow-hidden rounded-[32px] border-2 p-5 pt-40 text-center">
          <Top30FarmScene decorations={state.decorations} />
          <div className="pointer-events-none absolute inset-x-0 top-36 z-20 flex justify-center gap-2" aria-hidden>
            {["#65A30D", "#F59E0B", "#38BDF8", "#F472B6", "#EF4444", "#FACC15"].map((color, i) => (
              <span key={color} className="confetti-piece" style={{ background: color, animationDelay: `${i * 90}ms` }} />
            ))}
          </div>
          <div className="relative z-10">
            <div className="flex items-end justify-center gap-3">
              <SoulFox mood="celebrating" size={92} />
              <BasketArt />
            </div>
            <h2 {...dirProps(lang)} className="top30-wood mx-auto mt-2 max-w-xl rounded-3xl border-2 px-4 py-3 text-3xl font-black">
              {session.kind === "wilting"
                ? copy(lang, "المحاصيل شربات الماء", "The crops have been watered", "Les cultures ont été arrosées")
                : copy(lang, "سلة الحصاد عمرات", "The harvest basket is full", "Le panier de récolte est plein")}
            </h2>
            <p className="mt-3 text-4xl tracking-[0.18em]" aria-label={`${session.starsEarned}/3 stars`}>
              {[0, 1, 2].map((i) => (
                <span key={i} className={i < session.starsEarned ? "top30-star-pop inline-block text-[#D97706]" : "inline-block opacity-30"} style={{ animationDelay: `${i * 160}ms` }}>
                  {i < session.starsEarned ? "★" : "☆"}
                </span>
              ))}
            </p>
            <p {...dirProps(lang)} className="mx-auto mt-3 max-w-xl rounded-2xl bg-[#FFFBEB]/95 px-4 py-3 text-lg font-bold">
              {copy(
                lang,
                `ربحتي ${session.xpEarned} نقطة و${session.coinsEarned} عملات · أحسن سلسلة مشمسة ${session.bestSunnyStreak}`,
                `Earned ${session.xpEarned} XP and ${session.coinsEarned} coins · best sunny streak ${session.bestSunnyStreak}`,
                `${session.xpEarned} XP et ${session.coinsEarned} pièces gagnées · meilleure série ensoleillée ${session.bestSunnyStreak}`,
              )}
            </p>
            {session.festivalSeconds !== null && (
              <p {...dirProps(lang)} className="mt-2 font-semibold text-muted">
                {copy(
                  lang,
                  `مهرجان الحصاد سالا في ${session.festivalSeconds} ثانية. الهدف اللطيف هو ${TOP30_FESTIVAL_TARGET_SECONDS} ثانية، بلا عقاب إلا فات الوقت.`,
                  `The harvest festival took ${session.festivalSeconds} seconds. The gentle target is ${TOP30_FESTIVAL_TARGET_SECONDS} seconds, with no punishment for taking longer.`,
                  `La fête de la récolte a duré ${session.festivalSeconds} secondes. L'objectif doux est ${TOP30_FESTIVAL_TARGET_SECONDS} secondes, sans punition si tu prends plus de temps.`,
                )}
              </p>
            )}
            <p {...dirProps(lang)} className="mt-2 font-semibold text-muted">
              {session.kind === "group"
                ? copy(lang, "المزرعة اللي جاية تحلات، والمحاصيل المحصودة ولات في سلة الحصاد.", "The next farm is unlocked, and harvested produce is in your basket.", "La ferme suivante est débloquée, et la récolte est dans ton panier.")
                : copy(lang, "المحاصيل ولات خضراء من جديد.", "The crops are green again.", "Les cultures sont de nouveau vertes.")}
            </p>
            <ol className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {collected.slice(0, 6).map((verb) => {
                const friend = top30FarmFriend(verb.id);
                return (
                  <li key={verb.id} className="top30-plot top30-plot-mastered rounded-3xl border-2 p-3">
                    <Top30FarmAvatar verbId={verb.id} size={62} state="harvested" growth={100} />
                    <p lang="fr" className="text-xl font-black break-words">{verb.infinitive}</p>
                    <p dir="rtl" lang="ar" className="text-xl font-bold leading-snug break-words">{top30DarijaMeaning(verb)}</p>
                    <p lang="en" className="text-xs font-semibold text-muted break-words">{verb.english}</p>
                    <p {...dirProps(lang)} className="mt-2 rounded-full bg-[#FFFBEB] px-2 py-1 text-sm font-black">
                      {copy(lang, friend.produceDarija, friend.produceEnglish, friend.produceFrancais)}
                    </p>
                  </li>
                );
              })}
            </ol>
            <Btn variant="secondary" className="mt-5 min-h-[56px] w-full" onClick={() => { sound("tap"); onOpenCv(session.groupIndex); }}>
              {copy(lang, "نهضر على السيرة الذاتية بهاد الأفعال", "Talk about my CV with these verbs", "Parler de mon CV avec ces verbes")}
            </Btn>
          </div>
        </section>
        {sticky(
          <Btn variant="primary" className="min-h-[68px] flex-1 text-xl" onClick={() => { sound("festival"); onNextRecommended(); }}>
            {copy(lang, "كمل المغامرة / Entrer dans la Ferme", "Continue the adventure / Entrer dans la Ferme", "Continuer l'aventure / Entrer dans la Ferme")}
          </Btn>,
        )}
      </div>
    );
  }

  if (!step) return null;
  const verb = verbById[step.verbId];
  if (!verb) return null;
  const friend = top30FarmFriend(verb.id);
  const feedback = session.feedback;
  const friendState = feedback ? (feedback.known ? (feedback.harvested ? "harvested" : "happy") : "nudge") : "idle";
  const growth = step.festival ? session.festivalGrowth : session.growth[verb.id] ?? 0;
  const growthMax = step.festival ? session.festivalMaxGrowth : 100;
  const patternPronoun = step.pronoun ?? "je";
  const pattern = top30PatternParts(verb, patternPronoun, step.tense ?? "present");

  const grade = (known: boolean) => {
    if (!session.revealed || feedback) return;
    const nextGrowth = (session.growth[verb.id] ?? 0) + (known ? top30GrowthForStep(step) : 0);
    sound(known
      ? step.festival
        ? "festival"
        : nextGrowth >= 100 && !state.harvestedVerbIds.includes(verb.id)
          ? "harvest"
          : session.sunnyStreak + 1 >= 3
            ? "sunny"
            : friend.kind === "crop" ? "water" : "feed"
      : "nudge");
    onVerbResult(verb.id, known);
    onStateChange(gradeCurrent(state, known));
  };

  const reveal = () => {
    sound("reveal");
    onStateChange(revealCurrent(state));
  };

  const advance = () => {
    sound(session.index + 1 >= session.steps.length ? "harvest" : "tap");
    onStateChange(advanceCurrent(state));
  };

  const answerBlock = (
    <div className="rounded-[28px] border-2 border-[#65A30D] bg-[#DCFCE7]/95 p-5 text-center">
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
        <p {...dirProps(lang)} className="mt-3 font-black">
          {copy(lang, friend.nameDarija, friend.nameEnglish, friend.nameFrancais)}
          {" · "}
          {copy(lang, `الحصاد: ${friend.produceDarija}`, `Harvest: ${friend.produceEnglish}`, `Récolte : ${friend.produceFrancais}`)}
        </p>
        <p lang="fr" className="mx-auto mt-5 max-w-xl rounded-[24px] bg-[#FFFBEB]/95 px-4 py-4 text-2xl font-bold leading-snug break-words">
          {top30ExampleSentence(verb)}
        </p>
        <div className="mx-auto mt-4 max-w-xl text-start">
          <ExactRealRecording text={top30ExampleSentence(verb)} lang={lang} />
        </div>
        <ol className="mx-auto mt-5 grid max-w-xl gap-2 text-start">
          {top30Timeline(verb, "je").map((row) => (
            <li key={row.tense} className="rounded-2xl bg-[#FFFBEB]/95 px-4 py-3">
              <p lang="fr" className="text-sm font-black uppercase tracking-wide text-muted">{row.marker}</p>
              <p lang="fr" className="mt-1 text-xl font-bold leading-snug break-words">{row.sentence}</p>
            </li>
          ))}
        </ol>
        <div className="mx-auto mt-4 max-w-xl">
          <button
            type="button"
            aria-pressed={showHints}
            onClick={() => { sound("tap"); setShowHints(!showHints); }}
            className="min-h-[52px] rounded-full border-2 border-[#B45309]/60 bg-[#FFFBEB] px-5 font-black"
          >
            {showHints
              ? copy(lang, "خبي التلميحات", "Hide hints", "Cacher les indices")
              : copy(lang, "بين التلميحات", "Show hints", "Montrer les indices")}
          </button>
          {showHints && (
            <div className="mt-3 rounded-2xl bg-[#FEF3C7]/95 px-4 py-3">
              <p className="text-lg font-bold">
                <PatternForm verb={verb} pronoun="je" className="text-3xl font-black" />
              </p>
              <p {...dirProps(lang)} className="mt-2 font-semibold text-muted break-words">
                {copy(lang, pattern.cueDarija, pattern.cueEnglish, pattern.cueFrancais)}
              </p>
            </div>
          )}
        </div>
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
            <li key={pronoun.id} className={`flex min-h-[52px] flex-wrap items-center gap-x-3 rounded-2xl px-3 py-2 ${index < session.buildReveal ? "bg-[#DCFCE7]" : "bg-[#FFFBEB]/95"}`}>
              <span lang="fr" className="min-w-[104px] font-black text-muted">{pronoun.label}</span>
              {index < session.buildReveal ? (
                <PatternForm verb={verb} pronoun={pronoun.id} className="anim-pop text-2xl font-black break-words" />
              ) : (
                <span className="text-2xl font-black text-muted">🌱 …</span>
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
                    sound("plant");
                    setWrongTap(null);
                    onStateChange(tapBuildRow(state, pronounId));
                  } else {
                    sound("nudge");
                    setWrongTap(pronounId);
                  }
                }}
                className={`min-h-[56px] rounded-full border-2 px-4 text-lg font-black ${used ? "border-line bg-surface2 opacity-35" : "border-[#65A30D] bg-[#FFFBEB]"} ${wrongTap === pronounId ? "anim-shake" : ""}`}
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
  } else if (step.kind === "meaning" || step.kind === "festivalMeaning") {
    const meaningFirst = step.meaningDirection === "meaningToVerb";
    mission = (
      <FlipCard
        revealed={session.revealed}
        front={(
          <div className="top30-plot rounded-[28px] border-2 border-[#B45309]/50 p-6 text-center">
            {meaningFirst ? (
              <>
                <p dir="rtl" lang="ar" className="text-5xl font-black leading-snug break-words">{top30DarijaMeaning(verb)}</p>
                <p lang="en" className="mt-2 font-semibold text-muted">{verb.english}</p>
              </>
            ) : (
              <p lang="fr" className="text-6xl font-black break-words">{verb.infinitive}</p>
            )}
            <p className="mt-5 text-4xl" aria-hidden>🌱 ?</p>
          </div>
        )}
        back={(
          <div className="rounded-[28px] border-2 border-[#65A30D] bg-[#DCFCE7]/95 p-6 text-center">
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
          <div className="top30-plot grid min-h-[118px] min-w-[112px] place-items-center rounded-[28px] border-2 border-[#B45309]/50 p-3">
            <div>
              <p lang="fr" className="text-sm font-black text-muted">{top30Pronoun(source).label}</p>
              <p lang="fr" className="text-xl font-black break-words">{top30PronounForm(verb, source)}</p>
            </div>
          </div>
          <span className="text-4xl font-black" aria-hidden>💧→</span>
          <button
            type="button"
            onClick={session.revealed ? undefined : reveal}
            aria-label={copy(lang, "بين الجواب من بعد ما تقولو", "Reveal after saying it", "Révéler après l'avoir dit")}
            className="top30-plot grid min-h-[118px] min-w-[112px] place-items-center rounded-[28px] border-2 border-[#65A30D] p-3"
          >
            <div>
              <p lang="fr" className="text-sm font-black text-muted">{top30Pronoun(target).label}</p>
              <p lang="fr" className="text-2xl font-black">{session.revealed ? top30PronounForm(verb, target) : "🌱 ?"}</p>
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
              const open = index < session.seasonReveal;
              const nextSeason = index === session.seasonReveal;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={open || Boolean(feedback)}
                    onClick={() => {
                      if (nextSeason) {
                        sound(index === 5 ? "reveal" : "water");
                        setWrongTap(null);
                        onStateChange(revealSeason(state));
                      } else {
                        sound("nudge");
                        setWrongTap(item.id);
                      }
                    }}
                    className={`min-h-[104px] w-full rounded-[24px] border-2 p-4 text-start ${open ? "top30-season-open border-[#65A30D] bg-[#DCFCE7]" : "top30-season-card top30-plot border-[#38BDF8]"} ${wrongTap === item.id ? "anim-shake" : ""}`}
                    style={{ animationDelay: `${index * 140}ms` }}
                  >
                    <span lang="fr" className="block text-sm font-black uppercase tracking-wide text-muted">Aujourd&apos;hui · {item.label}</span>
                    <span lang="fr" className="mt-2 block text-xl font-black leading-snug break-words">
                      {open ? top30PronounForm(verb, item.id) : `${item.label} 🌱 …`}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        ) : (
          <ol className="grid gap-2 sm:grid-cols-2">
            {rows.map((row, index) => {
              const open = index < session.seasonReveal;
              const nextSeason = index === session.seasonReveal;
              return (
                <li key={row.tense}>
                  <button
                    type="button"
                    disabled={open || Boolean(feedback)}
                    onClick={() => {
                      if (nextSeason) {
                        sound(index === 3 ? "reveal" : "water");
                        setWrongTap(null);
                        onStateChange(revealSeason(state));
                      } else {
                        sound("nudge");
                        setWrongTap(row.tense);
                      }
                    }}
                    className={`min-h-[118px] w-full rounded-[24px] border-2 p-4 text-start ${open ? "top30-season-open border-[#65A30D] bg-[#DCFCE7]" : "top30-season-card top30-plot border-[#38BDF8]"} ${wrongTap === row.tense ? "anim-shake" : ""}`}
                    style={{ animationDelay: `${index * 180}ms` }}
                  >
                    <span lang="fr" className="block text-sm font-black uppercase tracking-wide text-muted">{TOP30_TENSE_MARKERS[row.tense]}</span>
                    <span lang="fr" className="mt-2 block text-xl font-black leading-snug break-words">
                      {open ? row.sentence : `${top30Pronoun(pronoun).label} 🌱 …`}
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
          <div className="top30-plot rounded-[28px] border-2 border-[#B45309]/50 p-6 text-center">
            <p lang="fr" className="text-3xl font-black leading-tight break-words sm:text-4xl">{step.promptFr}</p>
            <p className="mt-5 text-4xl" aria-hidden>🌱 ?</p>
          </div>
        )}
        back={answerBlock}
      />
    );
  }

  const isReading = step.kind === "anchor" || step.kind === "buildLadder";
  const canAdvanceReading = step.kind === "anchor" || session.buildReveal >= 6;

  return (
    <div className="top30-farm anim-slide-up mx-auto w-full max-w-2xl pb-44 md:pb-36">
      {header}
      <section
        className="top30-farm-scene top30-swipe-card relative rounded-[32px] border-2 p-4 pt-40 sm:p-6 sm:pt-44"
        onPointerDown={(event) => { swipeStartX.current = event.clientX; }}
        onPointerUp={(event) => {
          if (swipeStartX.current === null || !session.revealed || feedback || isReading) return;
          const delta = event.clientX - swipeStartX.current;
          swipeStartX.current = null;
          if (delta > 72) grade(true);
          else if (delta < -72) grade(false);
        }}
      >
        <Top30FarmScene decorations={state.decorations} />
        <div className="relative z-10 rounded-[28px] bg-[#FFFBEB]/80 p-3 backdrop-blur-[1px] sm:p-4">
          <div className="flex items-start gap-3">
            <div className="relative shrink-0 text-center">
              <Top30FarmAvatar
                verbId={verb.id}
                size={step.festival ? 138 : 112}
                state={friendState}
                growth={session.growth[verb.id] ?? 0}
              />
              {feedback?.known && (
                <>
                  <span className="top30-reward-float absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#FDE047] px-3 py-1 font-black text-[#713F12]">
                    +{feedback.xpEarned} XP · +{feedback.coinsEarned} ●
                  </span>
                  <span className="top30-water-drop absolute left-[22%] top-8 text-2xl" aria-hidden>💧</span>
                  <span className="top30-water-drop absolute right-[18%] top-6 text-2xl" style={{ animationDelay: "120ms" }} aria-hidden>💧</span>
                </>
              )}
              <p {...dirProps(lang)} className="font-black">
                {step.festival && group
                  ? copy(lang, group.challengeDarija, group.challengeEnglish, group.challengeFrancais)
                  : copy(lang, friend.nameDarija, friend.nameEnglish, friend.nameFrancais)}
              </p>
              <p lang="fr" className="text-sm font-bold text-muted">{verb.infinitive}</p>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-2">
                <SoulFox mood={feedback ? (feedback.known ? "happy" : "thinking") : "thinking"} size={54} />
                <div className="min-w-0 rounded-2xl rounded-ss-sm border border-[#B45309]/40 bg-[#FFFBEB] px-3 py-2">
                  <p {...dirProps(lang)} className="font-black break-words">
                    {missionTitle(lang, step)}
                  </p>
                  <p {...dirProps(lang)} className="mt-1 font-semibold leading-relaxed break-words">
                    {feedback
                      ? feedback.known
                        ? feedback.harvested
                          ? copy(lang, `حصدتي ${friend.produceDarija}. تزادت في سلة الحصاد.`, `You harvested ${friend.produceEnglish}. It is in your basket.`, `Tu as récolté ${friend.produceFrancais}. C'est dans ton panier.`)
                          : feedback.sunnyBonus
                            ? copy(lang, "الشمس قوية والمحصول كيكبر. كمل هاكا.", "The sun is strong and the crop is growing. Keep going.", "Le soleil est fort et la culture pousse. Continue comme ça.")
                            : copy(lang, "سقيتي وطعمتي مزيان. المحصول كبر شوية.", "Good watering and feeding. The crop grew a little.", "Bon arrosage. La culture a un peu poussé.")
                        : copy(lang, "ما شي مشكل. شوف النمط، عاود قولها بصوت عالي، والمحصول غادي يرجع عطشان من بعد شوية مهام.", "No problem. Look at the pattern, say it aloud again, and this thirsty crop will return after a few missions.", "Pas de problème. Regarde le modèle, redis-la à voix haute, et cette culture assoiffée reviendra après quelques missions.")
                      : missionInstruction(lang, step)}
                  </p>
                </div>
              </div>
              <div className="mt-3">
                <GrowthBar
                  value={growth}
                  max={growthMax}
                  label={step.festival
                    ? copy(lang, "نمو مهرجان الحصاد", "Harvest-festival growth", "Croissance de la fête de la récolte")
                    : copy(lang, "نمو المحصول", "Crop growth", "Croissance de la culture")}
                />
                <p {...dirProps(lang)} className="mt-1 text-sm font-black text-muted tabular-nums">
                  {step.festival
                    ? copy(lang, `مهرجان الحصاد ${growth}/${growthMax}`, `Harvest festival ${growth}/${growthMax}`, `Fête de la récolte ${growth}/${growthMax}`)
                    : copy(lang, `النمو ${growth}/100`, `Growth ${growth}/100`, `Croissance ${growth}/100`)}
                </p>
              </div>
              {session.phase === "festival" && festivalLeft !== null && (
                <p {...dirProps(lang)} className="mt-2 rounded-2xl bg-[#FEF3C7] px-3 py-2 font-semibold">
                  {copy(
                    lang,
                    `هدف لطيف: سالي المهرجان في ${festivalClock}. إلا فات الوقت، كمل عادي بلا عقاب.`,
                    `Gentle target: finish the festival in ${festivalClock}. If time runs out, keep going with no punishment.`,
                    `Objectif doux : termine la fête en ${festivalClock}. Si le temps passe, continue sans punition.`,
                  )}
                </p>
              )}
            </div>
          </div>

          <div className="mt-5">{mission}</div>

          {!isReading && !session.revealed && !feedback && (
            <div className="mt-4 text-center">
              {session.hintRevealed ? (
                <div className="rounded-[24px] border-2 border-[#F59E0B] bg-[#FEF3C7] p-4">
                  <p lang="fr" className="text-2xl font-black">{top30HiddenCue(verb, patternPronoun, step.tense ?? "present")}</p>
                  <p {...dirProps(lang)} className="mt-2 font-semibold break-words">
                    {copy(lang, pattern.cueDarija, pattern.cueEnglish, pattern.cueFrancais)}
                  </p>
                </div>
              ) : state.hintTokens > 0 ? (
                <button
                  type="button"
                  onClick={() => { sound("coin"); onStateChange(spendTop30Hint(state)); }}
                  className="min-h-[52px] rounded-full border-2 border-[#F59E0B] bg-[#FFFBEB] px-5 font-black"
                >
                  {copy(lang, `استعمل بطاقة تلميح (${state.hintTokens})`, `Use a hint token (${state.hintTokens})`, `Utiliser un jeton d'indice (${state.hintTokens})`)}
                </button>
              ) : null}
            </div>
          )}

          {feedback && (
            <div className={`mt-5 rounded-[24px] border-2 p-4 text-center anim-pop ${feedback.known ? "border-[#65A30D] bg-[#DCFCE7]" : "border-[#F59E0B] bg-[#FEF3C7]"}`} role="status">
              <p {...dirProps(lang)} className="text-xl font-black break-words">
                {feedback.known
                  ? copy(lang, `صحيح · +${feedback.xpEarned} نقطة · +${feedback.coinsEarned} عملات · سلسلة مشمسة ${feedback.sunnyAfter}`, `Correct · +${feedback.xpEarned} XP · +${feedback.coinsEarned} coins · sunny streak ${feedback.sunnyAfter}`, `Correct · +${feedback.xpEarned} XP · +${feedback.coinsEarned} pièces · série ensoleillée ${feedback.sunnyAfter}`)
                  : copy(lang, "باقي صعيبة. شوف الجزء المظلل وعاود قولها بصوت عالي. المحاولة ما كتساليش.", "Still hard. Look at the highlighted part and say it aloud again. Retries never run out.", "Encore difficile. Regarde la partie surlignée et redis-la à voix haute. Les essais ne s'arrêtent jamais.")}
              </p>
              {!feedback.known && (
                <>
                  <p className="mt-3">
                    <PatternForm verb={verb} pronoun={patternPronoun} tense={step.tense ?? "present"} className="text-3xl font-black" />
                  </p>
                  <p {...dirProps(lang)} className="mt-2 font-semibold break-words">
                    {copy(lang, pattern.cueDarija, pattern.cueEnglish, pattern.cueFrancais)}
                  </p>
                </>
              )}
              {feedback.harvested && (
                <p {...dirProps(lang)} className="mt-2 text-lg font-black">
                  {copy(lang, `الحصاد: ${friend.produceDarija} في السلة`, `Harvest: ${friend.produceEnglish} in the basket`, `Récolte : ${friend.produceFrancais} dans le panier`)}
                </p>
              )}
              {feedback.waterRefilled && (
                <p {...dirProps(lang)} className="mt-2 font-bold">
                  {copy(lang, "قطرات الماء تعمرات. اللعبة ما كتوقفش.", "Water drops refilled. The game never blocks you.", "Les gouttes d'eau sont remplies. Le jeu ne te bloque jamais.")}
                </p>
              )}
              {feedback.returnIn !== null && (
                <p {...dirProps(lang)} className="mt-2 font-bold">
                  {copy(lang, `هاد المحصول العطشان غادي يرجع من بعد ${feedback.returnIn} مهمة.`, `This thirsty crop returns in ${feedback.returnIn} mission(s).`, `Cette culture assoiffée revient dans ${feedback.returnIn} mission(s).`)}
                </p>
              )}
            </div>
          )}

          {session.revealed && !feedback && !isReading && (
            <div className="mt-4">
              <VoiceRecorder key={step.id} lang={lang} resetKey={step.id} bare />
            </div>
          )}
        </div>
      </section>

      {sticky(
        feedback ? (
          <Btn variant="primary" className="min-h-[68px] flex-1 text-xl" onClick={advance}>
            {copy(lang, "كمل المغامرة", "Continue the adventure", "Continuer l'aventure")}
          </Btn>
        ) : isReading ? (
          <Btn variant="primary" className="min-h-[68px] flex-1 text-xl" disabled={!canAdvanceReading} onClick={advance}>
            {step.kind === "anchor"
              ? copy(lang, "زرعتو وقريتو بصوت عالي", "Planted and said aloud", "Planté et dit à voix haute")
              : copy(lang, "رتبت الأحواض، خبيهم عليا", "Beds arranged, hide them", "Plates-bandes rangées, cache-les")}
          </Btn>
        ) : !session.revealed ? (
          <Btn
            variant="primary"
            className="min-h-[68px] flex-1 text-xl"
            disabled={step.kind === "timeJourney" && session.seasonReveal < (step.timeMode === "timeAcrossPronouns" ? 6 : 4)}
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
