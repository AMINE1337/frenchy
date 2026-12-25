"use client";

/**
 * Street world presentation — فرنسية الشارع والعبارات as a living game:
 * a Paris street scene on a winding road, Nounou travelling with you,
 * a quest giver with a dialogue bubble, buildings to enter instead of
 * rows, journey stops inside the lesson, celebration + reward scenes.
 * Same Orbit theme tokens; SVG only, no emoji clutter; every animation
 * is disabled under prefers-reduced-motion (app/globals.css).
 */
import { useState } from "react";
import type { HelpLang } from "../lib/types";
import { pick as L } from "../lib/i18n";
import { personalize } from "../lib/identity";
import { haptic } from "../lib/soul";
import {
  STREET_BUILDINGS, type BuildingId, type PlaceState, type StreetBuilding,
} from "../lib/street-world";
import { SoulFox } from "./SoulFox";
import { Stars } from "./ui";

/* ---------------- character faces (SVG, returning cast) ---------------- */

const FACES: Record<string, { skin: string; hair: string; style: "long" | "short" | "bun" | "cap"; top: string }> = {
  lina: { skin: "#C68863", hair: "#2B1A12", style: "long", top: "#C2187A" },
  karim: { skin: "#A9714B", hair: "#17130F", style: "short", top: "#178A4C" },
  sophie: { skin: "#F0C8A0", hair: "#7C4A1E", style: "bun", top: "#D97706" },
  yassine: { skin: "#B07B52", hair: "#241A12", style: "cap", top: "#12809A" },
  nadia: { skin: "#C68863", hair: "#3A2415", style: "long", top: "#0B6B8A" },
  leroy: { skin: "#EFC39B", hair: "#8A8A92", style: "bun", top: "#6A28C9" },
};
export const CHARACTER_NAMES: Record<string, string> = {
  lina: "Lina", karim: "Karim", sophie: "Sophie",
  yassine: "Yassine", nadia: "Nadia", leroy: "Mme Leroy",
};

export function CharacterFace({ id, size = 56, mood = "happy" }: {
  id: string; size?: number; mood?: "happy" | "thinking" | "proud";
}) {
  const f = FACES[id] ?? FACES.lina;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img"
      aria-label={CHARACTER_NAMES[id] ?? id} className="street-face shrink-0">
      <path d="M18 100 Q22 76 50 74 Q78 76 82 100 Z" fill={f.top} />
      {f.style === "long" && <path d="M24 34 Q20 78 30 88 L70 88 Q80 78 76 34 Q50 12 24 34 Z" fill={f.hair} />}
      <circle cx="50" cy="46" r="24" fill={f.skin} />
      {f.style === "short" && <path d="M26 44 Q28 20 50 20 Q72 20 74 44 Q62 30 50 31 Q38 30 26 44 Z" fill={f.hair} />}
      {f.style === "bun" && (<>
        <circle cx="50" cy="17" r="9" fill={f.hair} />
        <path d="M26 46 Q27 21 50 21 Q73 21 74 46 Q64 31 50 32 Q36 31 26 46 Z" fill={f.hair} />
      </>)}
      {f.style === "cap" && (<>
        <path d="M25 40 Q28 19 50 19 Q72 19 75 40 L25 40 Z" fill={f.top} />
        <rect x="20" y="38" width="60" height="6" rx="3" fill={f.top} opacity=".8" />
      </>)}
      {f.style === "long" && <path d="M26 44 Q30 20 50 20 Q70 20 74 44 Q64 29 50 30 Q36 29 26 44 Z" fill={f.hair} />}
      <g className="street-face-eyes">
        <circle cx="41" cy="47" r="3" fill="#241A12" />
        <circle cx="59" cy="47" r="3" fill="#241A12" />
      </g>
      {mood === "thinking"
        ? <path d="M44 60 Q50 57 56 60" stroke="#7C3F21" strokeWidth="3" fill="none" strokeLinecap="round" />
        : <path d="M42 58 Q50 65 58 58" stroke="#7C3F21" strokeWidth="3" fill="none" strokeLinecap="round" />}
      <circle cx="34" cy="55" r="4" fill="#E8906F" opacity=".55" />
      <circle cx="66" cy="55" r="4" fill="#E8906F" opacity=".55" />
    </svg>
  );
}

/* ---------------- place & building art ---------------- */

export function PlaceArt({ kind, color, size = 52 }: { kind: string; color: string; size?: number }) {
  const win = "#FFF7ED";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className="block">
      {kind === "tower" && (<g fill={color}>
        <path d="M50 4 L58 44 L67 94 L57 94 L52 62 L48 62 L43 94 L33 94 L42 44 Z" />
        <rect x="39" y="44" width="22" height="4" /><rect x="44" y="25" width="12" height="3.5" />
        <path d="M40 94 Q50 76 60 94 L54 94 Q50 84 46 94 Z" fill={win} opacity=".9" /></g>)}
      {kind === "metro" && (<g>
        <path d="M14 94 L14 46 Q50 12 86 46 L86 94 L73 94 L73 54 Q50 34 27 54 L27 94 Z" fill={color} />
        <circle cx="50" cy="41" r="9" fill={win} />
        <text x="50" y="46" textAnchor="middle" fontSize="12" fontWeight="700" fill={color}>M</text></g>)}
      {kind === "cafe" && (<g>
        <rect x="20" y="42" width="60" height="52" fill={color} />
        <path d="M12 42 L88 42 L80 24 L20 24 Z" fill={color} opacity=".75" />
        <path d="M12 42 q9.5 10 19 0 q9.5 10 19 0 q9.5 10 19 0 q9.5 10 19 0 l0 -5 l-76 0 Z" fill={win} opacity=".85" />
        <rect x="28" y="56" width="18" height="16" fill={win} opacity=".9" />
        <rect x="56" y="58" width="14" height="36" fill={win} opacity=".9" /></g>)}
      {kind === "market" && (<g>
        <path d="M10 38 L90 38 L82 20 L18 20 Z" fill={color} />
        <path d="M10 38 q10 11 20 0 q10 11 20 0 q10 11 20 0 q10 11 20 0 l0 -6 l-80 0 Z" fill={win} opacity=".8" />
        <rect x="20" y="50" width="60" height="10" fill={color} opacity=".85" />
        <circle cx="32" cy="72" r="8" fill="#E11D63" /><circle cx="50" cy="74" r="8" fill="#D97706" />
        <circle cx="68" cy="72" r="8" fill="#178A4C" />
        <rect x="18" y="82" width="64" height="10" fill={color} opacity=".6" /></g>)}
      {kind === "library" && (<g>
        <rect x="22" y="26" width="56" height="68" fill={color} />
        <path d="M16 28 L50 10 L84 28 Z" fill={color} opacity=".75" />
        <rect x="32" y="40" width="9" height="34" fill={win} opacity=".9" />
        <rect x="45" y="40" width="9" height="34" fill="#E11D63" opacity=".85" />
        <rect x="58" y="40" width="9" height="34" fill="#D97706" opacity=".9" />
        <rect x="28" y="78" width="44" height="6" fill={win} opacity=".8" /></g>)}
      {kind === "school" && (<g>
        <rect x="16" y="38" width="68" height="56" fill={color} />
        <path d="M10 40 L50 16 L90 40 Z" fill={color} opacity=".75" />
        <rect x="47" y="6" width="3" height="16" fill={color} />
        <path d="M50 6 L64 10 L50 15 Z" fill="#E11D63" />
        <circle cx="50" cy="52" r="8" fill={win} />
        <rect x="42" y="68" width="16" height="26" fill={win} opacity=".9" /></g>)}
      {kind === "arena" && (<g>
        <path d="M50 12 L60 38 L88 40 L66 57 L74 86 L50 69 L26 86 L34 57 L12 40 L40 38 Z" fill={color} />
        <circle cx="50" cy="52" r="9" fill={win} opacity=".92" /></g>)}
      {kind === "post" && (<g>
        <rect x="16" y="30" width="68" height="48" rx="6" fill={color} />
        <path d="M16 36 L50 60 L84 36" stroke={win} strokeWidth="5" fill="none" opacity=".9" />
        <rect x="30" y="82" width="8" height="12" fill={color} opacity=".7" />
        <rect x="62" y="82" width="8" height="12" fill={color} opacity=".7" /></g>)}
      {kind === "bank" && (<g fill={color}>
        <path d="M50 8 L92 32 L8 32 Z" />
        <rect x="17" y="40" width="9" height="40" /><rect x="37" y="40" width="9" height="40" />
        <rect x="55" y="40" width="9" height="40" /><rect x="74" y="40" width="9" height="40" />
        <rect x="8" y="84" width="84" height="9" /></g>)}
      {kind === "work" && (<g>
        <rect x="24" y="14" width="52" height="80" fill={color} />
        <g fill={win} opacity=".9">
          <rect x="33" y="24" width="10" height="10" /><rect x="57" y="24" width="10" height="10" />
          <rect x="33" y="44" width="10" height="10" /><rect x="57" y="44" width="10" height="10" />
          <rect x="44" y="68" width="12" height="26" /></g></g>)}
      {kind === "park" && (<g>
        <circle cx="34" cy="38" r="20" fill={color} />
        <circle cx="64" cy="30" r="24" fill={color} opacity=".85" />
        <rect x="31" y="52" width="7" height="34" fill="#7C4A1E" />
        <rect x="60" y="48" width="7" height="38" fill="#7C4A1E" />
        <path d="M8 92 Q50 80 92 92 L92 98 L8 98 Z" fill={color} opacity=".45" /></g>)}
      {(kind === "home" || !["tower","metro","cafe","market","library","school","arena","post","bank","work","park"].includes(kind)) && (<g>
        <rect x="24" y="44" width="52" height="50" fill={color} />
        <path d="M15 46 L50 17 L85 46 Z" fill={color} opacity=".78" />
        <rect x="43" y="66" width="14" height="28" fill={win} opacity=".92" />
        <rect x="30" y="54" width="10" height="10" fill={win} opacity=".85" />
        <rect x="60" y="54" width="10" height="10" fill={win} opacity=".85" /></g>)}
    </svg>
  );
}

/* ---------------- HUD: diegetic day / streak / XP ---------------- */

export function StreetHud({ lang, streak, xp, xpToday, goal, producible }: {
  lang: HelpLang; streak: number; xp: number; xpToday: number; goal: number; producible: number;
}) {
  const ring = Math.min(1, goal > 0 ? xpToday / goal : 0);
  const C = 2 * Math.PI * 15;
  return (
    <div className="flex items-center gap-2 flex-wrap" role="status"
      aria-label={L(lang, "تقدمك", "Your progress", "Ton progrès")}>
      <span className="street-hud-chip">
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
          <path d="M12 2 Q16 8 18 12 Q19 18 12 22 Q5 18 6 12 Q8 8 12 2 Z" fill="#D97706" />
          <path d="M12 10 Q14.5 13.5 12 18 Q9.5 13.5 12 10 Z" fill="#F59E0B" />
        </svg>
        <b className="tabular-nums">{streak}</b>
        <span className="text-muted">{L(lang, "أيام", "days", "jours")}</span>
      </span>
      <span className="street-hud-chip">
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
          <path d="M12 2 L15 9 L22 9.5 L17 14.5 L18.5 22 L12 17.5 L5.5 22 L7 14.5 L2 9.5 L9 9 Z" fill="#D97706" />
        </svg>
        <b className="tabular-nums">{xp}</b><span className="text-muted">XP</span>
      </span>
      <span className="street-hud-chip">
        <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden className="-my-1">
          <circle cx="18" cy="18" r="15" fill="none" stroke="rgb(var(--line))" strokeWidth="4" />
          <circle cx="18" cy="18" r="15" fill="none" stroke="rgb(var(--ok-dot))" strokeWidth="4"
            strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - ring)}
            transform="rotate(-90 18 18)" className="street-ring" />
        </svg>
        <span className="text-muted">{L(lang, "هدف اليوم", "Today's goal", "But du jour")}</span>
        <b className="tabular-nums">{xpToday}/{goal}</b>
      </span>
      <span className="street-hud-chip">
        <SoulFox mood="happy" size={20} />
        <b className="tabular-nums">{producible}</b>
        <span className="text-muted">{L(lang, "عبارة بلا ما تشوفها", "phrases unseen", "phrases sans les voir")}</span>
      </span>
    </div>
  );
}

/* ---------------- the scene: winding road through Paris ---------------- */

export function StreetScene({ lang, places, userName, onEnterPlace }: {
  lang: HelpLang;
  places: PlaceState[];
  userName: string;
  onEnterPlace: (p: PlaceState) => void;
}) {
  const current = places.find((p) => p.status === "current") ?? places[0];
  const [selectedId, setSelectedId] = useState(current.place.id);
  const selected = places.find((p) => p.place.id === selectedId) ?? current;
  const hour = new Date().getHours();
  const night = hour >= 20 || hour < 6;
  const road = places.map((p) => `${p.place.x},${p.place.y}`).join(" ");
  const name = (p: PlaceState) =>
    L(lang, p.place.nameDarija, p.place.nameEn, p.place.nameFr);

  return (
    <section aria-label={L(lang, "الطريق في باريس", "The road through Paris", "La route dans Paris")}>
      <div className={`street-scene ${night ? "street-scene-night" : ""}`}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden
          className="absolute inset-0 h-full w-full">
          {/* skyline */}
          <g fill="rgb(var(--ink) / .10)">
            <rect x="0" y="18" width="9" height="34" /><rect x="10" y="12" width="7" height="40" />
            <rect x="84" y="10" width="8" height="42" /><rect x="93" y="20" width="7" height="32" />
            <path d="M44 6 L47 30 L49 52 L45 52 L44 34 L43 52 L39 52 L41 30 Z" opacity=".7" />
          </g>
          {/* lit windows at night */}
          {night && <g fill="#F5C451" opacity=".85">
            <rect x="2.5" y="24" width="1.6" height="2.2" /><rect x="12" y="20" width="1.6" height="2.2" />
            <rect x="86.5" y="18" width="1.6" height="2.2" /><rect x="95" y="28" width="1.6" height="2.2" />
            <rect x="3" y="36" width="1.6" height="2.2" /><rect x="87" y="34" width="1.6" height="2.2" />
          </g>}
          {/* sun / moon */}
          {night
            ? <path d="M90 4 a5 5 0 1 0 4 8 a6.5 6.5 0 1 1 -4 -8 Z" fill="#F5E9C8" />
            : <g><circle cx="90" cy="9" r="4.6" fill="#F5B921" className="street-sun" /></g>}
          {/* clouds */}
          <g fill="rgb(var(--surface) / .75)" className="street-clouds">
            <ellipse cx="22" cy="9" rx="8" ry="2.6" /><ellipse cx="62" cy="6" rx="6" ry="2" />
          </g>
          {/* the Seine */}
          <path d="M-2 90 Q26 82 50 89 T102 84 L102 102 L-2 102 Z" fill="rgb(var(--sky) / .20)" />
          <path d="M-2 90 Q26 82 50 89 T102 84" fill="none" stroke="rgb(var(--sky) / .5)" strokeWidth=".8" />
          {/* winding road: travelled part coloured, ahead dashed */}
          <polyline points={road} fill="none" stroke="rgb(var(--muted) / .45)"
            strokeWidth="1.5" strokeDasharray="2.4 2" strokeLinecap="round" className="street-road" />
          <polyline
            points={places.filter((p) => p.status !== "locked").map((p) => `${p.place.x},${p.place.y}`).join(" ")}
            fill="none" stroke="rgb(var(--ok-dot) / .75)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>

        {places.map((p, i) => {
          const locked = p.status === "locked";
          const isCurrent = p.status === "current";
          return (
            <button key={p.place.id} type="button"
              onClick={() => { setSelectedId(p.place.id); haptic(8); }}
              aria-pressed={selectedId === p.place.id}
              aria-label={`${name(p)}${locked ? ` — ${L(lang, "مسدودة بالضباب", "hidden in fog", "dans le brouillard")}` : isCurrent ? ` — ${L(lang, "نتا هنا دابا", "you are here", "tu es ici")}` : ""}`}
              className="street-node pressable"
              style={{ left: `${p.place.x}%`, top: `${p.place.y}%`, animationDelay: `${i * 80}ms` }}>
              <span className={`street-node-art ${isCurrent ? "anim-node-pulse" : ""} ${locked ? "street-node-fog" : ""}`}>
                <PlaceArt kind={p.place.kind} color={p.place.color} size={isCurrent ? 58 : 46} />
                {locked && <span aria-hidden className="street-fog" />}
                {p.status === "done" && <span aria-hidden className="street-node-check">✓</span>}
              </span>
              <span className={`street-node-label ${locked ? "text-muted" : ""}`}>{name(p)}</span>
            </button>
          );
        })}

        {/* you + Nounou, standing at the current place */}
        <div className="street-traveller" aria-hidden
          style={{ left: `${current.place.x}%`, top: `${current.place.y}%` }}>
          <span className="street-traveller-name">{personalize(userName)}</span>
          <span className="street-traveller-fox"><SoulFox mood={night ? "sleepy" : "happy"} size={44} /></span>
        </div>
      </div>

      {/* selected place: character bubble + one door */}
      <div key={selected.place.id} className="anim-slide-up mt-3 flex items-end gap-3">
        <CharacterFace id={selected.place.characterId} size={58}
          mood={selected.status === "locked" ? "thinking" : "happy"} />
        <div className="min-w-0 flex-1 rounded-2xl rounded-bl-sm bg-surface2 px-4 py-3">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">
            {CHARACTER_NAMES[selected.place.characterId]} · {name(selected)}
            {selected.status === "current" && <> · {L(lang, "نتا هنا دابا", "you are here", "tu es ici")}</>}
            {selected.status === "done" && <> · {L(lang, "حي حي", "alive", "quartier vivant")}</>}
          </p>
          <p dir="auto" className="mt-0.5 font-semibold break-words">
            {selected.status === "locked"
              ? L(lang, `الضباب مغطي هاد البلاصة. ${selected.unlockDarija}`,
                  "Fog covers this place. Finish the road before it and it opens.",
                  "Le brouillard couvre cet endroit. Termine la route avant.")
              : L(lang, selected.place.lineDarija, selected.place.lineEn, selected.place.lineEn)}
          </p>
          {selected.status !== "locked" && (
            <button type="button" onClick={() => { haptic(14); onEnterPlace(selected); }}
              className="pressable mt-2.5 min-h-[44px] rounded-full bg-primary px-4 py-2 font-semibold text-onPrimary">
              {selected.status === "current"
                ? L(lang, "كمل من هنا", "Continue from here", "Continuer ici")
                : L(lang, "ارجع تزورها", "Visit again", "Revisiter")}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------- quest card ---------------- */

export function QuestCard({ lang, giverId, line, phraseFr, missionDarija, rewardXp, nextPlaceName, doneToday, onStart, children }: {
  lang: HelpLang;
  giverId: string;
  line: string;
  phraseFr: React.ReactNode;
  missionDarija: string;
  rewardXp: number;
  nextPlaceName: string | null;
  doneToday: boolean;
  onStart: () => void;
  children?: React.ReactNode;
}) {
  return (
    <section aria-label={L(lang, "مهمة اليوم", "Today's quest", "Mission du jour")}
      className="street-quest anim-pop">
      <div className="flex items-start gap-3">
        <div className="street-quest-face">
          <CharacterFace id={giverId} size={72} mood={doneToday ? "proud" : "happy"} />
          <span className="street-quest-badge" aria-hidden>!</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">
            {CHARACTER_NAMES[giverId]} · {L(lang, "مهمة اليوم", "Today's quest", "Mission du jour")}
          </p>
          <div dir="auto" className="street-bubble mt-1">
            <p className="font-semibold break-words">{line}</p>
            <p dir="auto" className="mt-1.5 text-ink2 break-words">{missionDarija}</p>
            <p className="mt-1.5 text-lg font-bold break-words">« {phraseFr} »</p>
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="street-reward-chip">+{rewardXp} XP</span>
        <span className="street-reward-chip"><Stars n={3} /></span>
        {nextPlaceName && (
          <span className="street-reward-chip">
            {L(lang, "البلاصة الجاية", "Next place", "Prochain lieu")} · {nextPlaceName}
          </span>
        )}
      </div>
      <button type="button" onClick={() => { haptic(16); onStart(); }}
        className="street-start pressable mt-3 w-full">
        {doneToday
          ? L(lang, "عاود المهمة", "Play the quest again", "Refaire la mission")
          : L(lang, "ابدا حصة اليوم", "Start today's session", "Commencer la séance")}
      </button>
      {children}
    </section>
  );
}

/* ---------------- buildings to enter ---------------- */

export function BuildingsGrid({ lang, counts, openId, onOpen }: {
  lang: HelpLang;
  counts: Partial<Record<BuildingId, string>>;
  openId: BuildingId | null;
  onOpen: (id: BuildingId | null) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3">
      {STREET_BUILDINGS.map((b: StreetBuilding, i) => {
        const open = openId === b.id;
        return (
          <button key={b.id} type="button" aria-expanded={open}
            onClick={() => { haptic(10); onOpen(open ? null : b.id); }}
            className={`street-building pressable ${open ? "street-building-open" : ""}`}
            style={{ animationDelay: `${i * 60}ms` }}>
            <span className="street-building-art">
              <PlaceArt kind={b.kind} color={b.color} size={54} />
              <span aria-hidden className="street-building-door" />
            </span>
            <span className="mt-1 block font-bold break-words">
              {L(lang, b.nameDarija, b.nameEn, b.nameFr)}
            </span>
            <span dir="auto" className="block text-sm font-semibold text-muted break-words">
              {L(lang, b.insideDarija, b.insideEn, b.insideEn)}
            </span>
            {counts[b.id] && (
              <span className="mt-1 inline-block rounded-full bg-surface2 px-2 py-0.5 text-xs font-bold tabular-nums">
                {counts[b.id]}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- lesson journey + juice ---------------- */

export function JourneyStops({ lang, labels, phase }: {
  lang: HelpLang; labels: string[]; phase: number;
}) {
  return (
    <ol className="street-journey" aria-label={L(lang, "طريق الحصة", "Session journey", "Parcours de la séance")}>
      {labels.map((label, i) => (
        <li key={label} className="street-journey-stop" aria-current={i === phase ? "step" : undefined}>
          <span className={`street-journey-dot ${
            i < phase ? "street-journey-done" : i === phase ? "street-journey-now anim-node-pulse" : ""}`}>
            {i < phase ? "✓" : i + 1}
          </span>
          <span className={`street-journey-label ${i === phase ? "font-bold" : "text-muted"}`}>{label}</span>
          {i < labels.length - 1 && (
            <span aria-hidden className={`street-journey-line ${i < phase ? "street-journey-line-done" : ""}`} />
          )}
        </li>
      ))}
      <li aria-hidden className="street-journey-fox">
        <SoulFox mood={phase >= labels.length ? "celebrating" : "happy"} size={34} />
      </li>
    </ol>
  );
}

/** Visual juice for a correct answer: particles + floating XP. No sound. */
export function Celebration({ xp = 10 }: { xp?: number }) {
  const pieces = ["#178A4C", "#D97706", "#E11D63", "#12809A", "#6A28C9", "#F5B921"];
  return (
    <span className="street-celebration" aria-hidden>
      {pieces.map((c, i) => (
        <span key={i} className="street-particle"
          style={{ background: c, ["--dx" as string]: `${(i - 2.5) * 22}px`, animationDelay: `${i * 45}ms` }} />
      ))}
      <span className="soul-xp-float font-bold text-good">+{xp} XP</span>
    </span>
  );
}

export function RewardScene({ lang, stars, xp, nextPlace, onExit }: {
  lang: HelpLang; stars: number; xp: number;
  nextPlace: PlaceState | null; onExit: () => void;
}) {
  return (
    <div className="street-reward anim-pop">
      <Celebration xp={xp} />
      <div className="flex items-end justify-center gap-2">
        <CharacterFace id="lina" size={56} mood="proud" />
        <span className="anim-bounce-soft"><SoulFox mood="celebrating" size={84} /></span>
        <CharacterFace id="karim" size={56} mood="proud" />
      </div>
      <div className="mt-2 flex justify-center"><Stars n={stars} /></div>
      <p dir="auto" className="mt-2 text-center text-xl font-bold break-words">
        {L(lang, "ساليتي مهمة اليوم. الحومة فخورة بيك",
          "Today's quest is done. The neighbourhood is proud of you.",
          "Mission terminée. Le quartier est fier de toi.")}
      </p>
      {nextPlace && (
        <div className="street-unlock mt-4">
          <PlaceArt kind={nextPlace.place.kind} color={nextPlace.place.color} size={52} />
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">
              {L(lang, "البلاصة الجاية في الطريق", "Next place on the road", "Prochain lieu")}
            </p>
            <p className="font-bold break-words">
              {L(lang, nextPlace.place.nameDarija, nextPlace.place.nameEn, nextPlace.place.nameFr)}
            </p>
            <p dir="auto" className="text-sm font-semibold text-muted break-words">{nextPlace.unlockDarija}</p>
          </div>
        </div>
      )}
      <button type="button" onClick={() => { haptic(14); onExit(); }}
        className="street-start pressable mt-4 w-full">
        {L(lang, "ارجع للحومة", "Back to the neighbourhood", "Retour au quartier")}
      </button>
    </div>
  );
}
