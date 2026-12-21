"use client";

/**
 * Soul components — نونو the fox companion (animated SVG, never emoji-only),
 * streak plant, illustrated Paris district map, returning characters,
 * identity titles, district-unlock scene. Calm chrome; life lives in
 * motion, character and story. All animation respects reduced-motion
 * via app/globals.css.
 */
import { useEffect, useState } from "react";
import type { HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { pick as L } from "../lib/i18n";
import {
  CHARACTERS, COMPANION_NAME, DISTRICTS, TITLES, companionMood, districtStates,
  doneUnitsTotal, earnedTitles, haptic, latestCallback, plantState,
  reactionLine, relationshipLevel, tri,
  type CompanionMood, type District,
} from "../lib/soul";
import { Btn, Meta, Pill, Row } from "./ui";
import { Modal } from "./Modal";
import { SoulFox } from "./SoulFox";
export { SoulFox };

/* ---------------- نونو the fox ---------------- */

/** Companion + speech bubble. The one reusable living voice of the app. */
export function CompanionBubble({ lang, mood, line, sub, size = 72 }: {
  lang: HelpLang; mood: CompanionMood; line: string; sub?: string; size?: number;
}) {
  const rtl = lang === "darija";
  return (
    <div className="flex items-end gap-3 anim-slide-up">
      <SoulFox mood={mood} size={size} />
      <div
        dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined}
        className="relative min-w-0 flex-1 rounded-lg rounded-bl-sm bg-surface2 px-4 py-3"
      >
        <p className="t-meta font-semibold">{tri(lang, COMPANION_NAME)}</p>
        <p className="mt-0.5 font-medium break-words">{line}</p>
        {sub && <p className="t-meta mt-1 break-words">{sub}</p>}
      </div>
    </div>
  );
}

/** Small in-flow reaction after an answer / at a finish. */
export function CompanionReaction({ lang, event, seed = 0, quiet = false }: {
  lang: HelpLang; event: "correct" | "wrong" | "finish"; seed?: number;
  /** persistent state (e.g. mission already done): no haptic on every visit */
  quiet?: boolean;
}) {
  useEffect(() => {
    if (!quiet) haptic(event === "wrong" ? [12, 40, 12] : event === "finish" ? [15, 50, 15, 50, 30] : 12);
  }, [event, quiet]);
  return (
    <div className="anim-pop">
      <CompanionBubble
        lang={lang}
        mood={companionMood(new Date().getHours(), event)}
        line={tri(lang, reactionLine(event, seed))}
        size={52}
      />
    </div>
  );
}

/* ---------------- streak plant ---------------- */

export function StreakPlant({ lang, state, today, size = 54 }: {
  lang: HelpLang; state: ProgressState; today: string; size?: number;
}) {
  const plant = plantState(state, today);
  const leaf = plant.wilted ? "#A3A380" : "#178A4C";
  const droop = plant.wilted ? "rotate(14 50 78)" : undefined;
  const leaves = [
    "M50 78 Q34 66 30 48 Q48 52 50 78",
    "M50 78 Q66 66 70 48 Q52 52 50 78",
    "M50 78 Q42 56 50 36 Q58 56 50 78",
    "M50 78 Q28 74 18 58 Q40 58 50 78",
    "M50 78 Q72 74 82 58 Q60 58 50 78",
  ];
  return (
    <div className="flex items-center gap-2" aria-label={L(lang, "نبتة الأيام", "Streak plant", "Plante des jours")}>
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className="soul-plant shrink-0">
        <g transform={droop}>
          {leaves.slice(0, plant.stage).map((d, i) => (
            <path key={i} d={d} fill={leaf} opacity={0.75 + i * 0.06} className="soul-leaf" style={{ animationDelay: `${i * 0.35}s` }} />
          ))}
          {plant.stage >= 5 && <circle cx="50" cy="30" r="7" fill="#E11D63" />}
          {plant.stage === 0 && <ellipse cx="50" cy="76" rx="6" ry="4" fill="#92400E" />}
        </g>
        <path d="M32 78 L68 78 L63 96 L37 96 Z" fill="#B45309" />
        <rect x="29" y="73" width="42" height="7" rx="3" fill="#92400E" />
      </svg>
      <div className="min-w-0">
        <p className="font-semibold tabular-nums leading-tight">
          {plant.streak} {L(lang, "أيام", "days", "jours")}
        </p>
        <Meta>
          {plant.wilted
            ? L(lang, "النبتة عطشانة، ماشي ميتة. سقيها اليوم.", "Thirsty, not dead. Water it today.", "Elle a soif, pas morte. Arrose-la aujourd'hui.")
            : plant.stage >= 4
              ? L(lang, "النبتة كبرات بزاف.", "Your plant grew tall.", "Ta plante a bien grandi.")
              : L(lang, "نبتة الأيام ديالك.", "Your streak plant.", "Ta plante des jours.")}
        </Meta>
      </div>
    </div>
  );
}

/* ---------------- Paris district map ---------------- */

function Landmark({ kind, color }: { kind: District["landmark"]; color: string }) {
  const common = { fill: color } as const;
  switch (kind) {
    case "tower":
      return (<g {...common}><path d="M50 4 L58 44 L66 92 L57 92 L52 62 L48 62 L43 92 L34 92 L42 44 Z" /><rect x="40" y="44" width="20" height="4" /><rect x="44" y="26" width="12" height="3.5" /></g>);
    case "station":
      return (<g {...common}><path d="M14 92 L14 44 Q50 12 86 44 L86 92 L74 92 L74 52 Q50 32 26 52 L26 92 Z" /><circle cx="50" cy="40" r="7" fill="#FFF7ED" /></g>);
    case "market":
      return (<g {...common}><path d="M10 40 L90 40 L82 24 L18 24 Z" /><rect x="20" y="48" width="60" height="44" opacity=".85" /><path d="M10 40 q10 10 20 0 q10 10 20 0 q10 10 20 0 q10 10 20 0 l0 -6 l-80 0 Z" opacity=".7" /></g>);
    case "restaurant":
      return (<g {...common}><rect x="22" y="38" width="56" height="54" /><path d="M16 38 L50 16 L84 38 Z" /><rect x="42" y="62" width="16" height="30" fill="#FFF7ED" opacity=".9" /></g>);
    case "bank":
    case "university":
      return (<g {...common}><path d="M50 10 L90 34 L10 34 Z" /><rect x="18" y="42" width="9" height="38" /><rect x="38" y="42" width="9" height="38" /><rect x="57" y="42" width="9" height="38" /><rect x="76" y="42" width="9" height="38" /><rect x="10" y="84" width="80" height="8" /></g>);
    case "agency":
      return (<g {...common}><rect x="26" y="14" width="48" height="78" /><g fill="#FFF7ED" opacity=".9"><rect x="34" y="24" width="10" height="10" /><rect x="56" y="24" width="10" height="10" /><rect x="34" y="44" width="10" height="10" /><rect x="56" y="44" width="10" height="10" /><rect x="45" y="70" width="12" height="22" /></g></g>);
    default:
      return (<g {...common}><rect x="24" y="44" width="52" height="48" /><path d="M16 46 L50 18 L84 46 Z" /><rect x="43" y="66" width="14" height="26" fill="#FFF7ED" opacity=".9" /></g>);
  }
}

export function ParisMap({ lang, state, onOpen }: {
  lang: HelpLang; state: ProgressState; onOpen: (view: string) => void;
}) {
  const districts = districtStates(state);
  const current = districts.find((d) => d.state === "current") ?? districts[0];
  const [selectedId, setSelectedId] = useState<string>(current.district.id);
  const selected = districts.find((d) => d.district.id === selectedId) ?? current;
  const character = CHARACTERS.find((c) => c.id === selected.district.characterId);
  const done = doneUnitsTotal(state);
  const callback = latestCallback(state);

  return (
    <section aria-label={L(lang, "خريطة باريس", "Paris map", "Carte de Paris")} className="mt-6">
      <div className="flex items-baseline gap-3 flex-wrap">
        <h2 className="t-panel">{L(lang, "باريس ديالك", "Your Paris", "Ton Paris")}</h2>
        <Meta>{L(lang, `${done}/32 وحدة سالاو`, `${done}/32 units done`, `${done}/32 unités terminées`)}</Meta>
      </div>

      {/* illustrated board: river, road, districts */}
      <div className="relative mt-3 overflow-hidden rounded-xl border border-line bg-surface2 soul-map">
        <svg viewBox="0 0 100 62" className="block w-full" aria-hidden preserveAspectRatio="none" style={{ aspectRatio: "100/62" }}>
          <path d="M-2 46 Q24 36 44 44 T102 34 L102 62 L-2 62 Z" fill="rgb(var(--sky) / .22)" />
          <path d="M-2 46 Q24 36 44 44 T102 34" fill="none" stroke="rgb(var(--sky) / .55)" strokeWidth="1.1" />
          <polyline
            points={DISTRICTS.map((d) => `${d.x},${(d.y / 100) * 62}`).join(" ")}
            fill="none" stroke="rgb(var(--muted) / .65)" strokeWidth="0.7" strokeDasharray="1.6 1.4" strokeLinecap="round"
          />
        </svg>
        {districts.map(({ district, state: ds }, i) => {
          const locked = ds === "locked";
          const isCurrent = ds === "current";
          return (
            <button
              key={district.id} type="button"
              onClick={() => { setSelectedId(district.id); haptic(8); }}
              aria-pressed={selectedId === district.id}
              aria-label={`${tri(lang, district.name)}${locked ? ` — ${L(lang, "مسدود", "locked", "fermé")}` : ""}`}
              className="pressable soul-district absolute flex w-[19%] max-w-[92px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 rounded-lg px-1 py-1"
              style={{ left: `${district.x}%`, top: `${district.y}%`, animationDelay: `${i * 70}ms` }}
            >
              <span className={`relative block ${isCurrent ? "anim-node-pulse rounded-full" : ""}`}>
                <svg viewBox="0 0 100 100" className="block h-10 w-10 sm:h-12 sm:w-12" aria-hidden
                  style={locked ? { filter: "grayscale(1)", opacity: 0.38 } : undefined}>
                  <Landmark kind={district.landmark} color={district.color} />
                </svg>
                {locked && (
                  <span aria-hidden className="absolute inset-0 grid place-items-center text-sm font-semibold text-muted">?</span>
                )}
                {ds === "done" && (
                  <span aria-hidden className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-[rgb(var(--ok-dot))] text-[10px] font-bold text-white">✓</span>
                )}
              </span>
              <span className={`max-w-full truncate text-[11px] leading-tight sm:text-xs ${locked ? "text-muted" : "font-semibold"}`}>
                {tri(lang, district.name)}
              </span>
            </button>
          );
        })}
      </div>

      {/* selected district: one calm panel, its doors */}
      <div key={selected.district.id} className="anim-slide-up mt-3 rounded-xl border border-line bg-surface p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <h3 className="t-panel">{tri(lang, selected.district.name)}</h3>
          {selected.state === "locked" ? (
            <Pill>{L(lang, `خاص ${selected.district.unlockUnits} وحدات`, `Needs ${selected.district.unlockUnits} units`, `Il faut ${selected.district.unlockUnits} unités`)}</Pill>
          ) : selected.state === "current" ? (
            <Pill tone="warning">{L(lang, "نتا هنا دابا", "You are here", "Tu es ici")}</Pill>
          ) : (
            <Pill tone="ok">{L(lang, "حي حي", "Alive", "Quartier vivant")}</Pill>
          )}
        </div>
        {character && selected.state !== "locked" && (
          <p className="mt-2 text-ink2 break-words" dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined}>
            <span className="font-semibold" style={{ color: character.color }}>{character.name}</span>
            {" · "}{tri(lang, character.line)}
          </p>
        )}
        {selected.state === "locked" ? (
          <Meta className="mt-2">
            {L(lang,
              `سالي ${selected.district.unlockUnits - done} وحدات أخرى وغادي يتفتح هاد الباب.`,
              `Finish ${selected.district.unlockUnits - done} more units and this door opens.`,
              `Termine encore ${selected.district.unlockUnits - done} unités et cette porte s'ouvre.`)}
          </Meta>
        ) : (
          <div className="mt-1 divide-y divide-line">
            {selected.district.links.map((l) => (
              <Row key={l.view + tri(lang, l.label)} onClick={() => onOpen(l.view)}
                title={tri(lang, l.label)}
                trailing={<span aria-hidden className="text-muted">›</span>} />
            ))}
          </div>
        )}
      </div>

      {callback && (
        <p className="mt-3 text-ink2 break-words" dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined}>
          <span className="font-semibold">{callback.character}</span>
          {L(lang, " باقي كيتذكر: ", " still remembers: ", " se souvient encore : ")}
          {callback.line}
        </p>
      )}
    </section>
  );
}

/* ---------------- characters & titles ---------------- */

export function CharactersRow({ lang, state }: { lang: HelpLang; state: ProgressState }) {
  return (
    <section aria-label={L(lang, "الناس ديالك في باريس", "Your people in Paris", "Tes gens à Paris")} className="mt-8">
      <h2 className="t-panel">{L(lang, "الناس ديالك", "Your people", "Tes gens")}</h2>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {CHARACTERS.map((c, i) => {
          const level = relationshipLevel(state, c.id);
          return (
            <div key={c.id} className="soul-stagger flex items-start gap-3 rounded-xl border border-line bg-surface p-3.5"
              style={{ animationDelay: `${i * 60}ms` }}>
              <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full font-semibold text-white"
                style={{ backgroundColor: c.color }}>
                {c.name.replace("Mme ", "").slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-tight">{c.name}</p>
                <Meta>{tri(lang, c.role)}</Meta>
                <p className="mt-1 flex gap-1" aria-label={`${level}/5`}>
                  {[0, 1, 2, 3, 4].map((n) => (
                    <span key={n} aria-hidden className="h-1.5 w-5 rounded-pill"
                      style={{ backgroundColor: n < level ? c.color : "rgb(var(--control))" }} />
                  ))}
                </p>
                {level > 0 && (
                  <p className="mt-1.5 text-sm text-ink2 break-words" dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined}>
                    {tri(lang, c.line)}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function TitlesRow({ lang, state }: { lang: HelpLang; state: ProgressState }) {
  const earned = new Set(earnedTitles(state).map((t) => t.id));
  return (
    <section aria-label={L(lang, "الألقاب", "Titles", "Titres")} className="mt-8">
      <h2 className="t-panel">{L(lang, "شكون وليتي", "Who you're becoming", "Qui tu deviens")}</h2>
      <div className="mt-2 flex flex-wrap gap-2">
        {TITLES.map((t) => earned.has(t.id) ? (
          <Pill key={t.id} tone="accent">{tri(lang, t.label)}</Pill>
        ) : (
          <span key={t.id} className="inline-flex items-center rounded-pill bg-control px-2.5 py-1 text-xs font-medium text-muted opacity-70">
            {tri(lang, t.label)}
          </span>
        ))}
      </div>
    </section>
  );
}

/* ---------------- district unlock scene ---------------- */

export function DistrictUnlockScene({ lang, district, onClose, onExplore }: {
  lang: HelpLang; district: District; onClose: () => void; onExplore: (view: string) => void;
}) {
  const character = CHARACTERS.find((c) => c.id === district.characterId);
  useEffect(() => { haptic([15, 60, 15, 60, 40]); }, []);
  return (
    <Modal
      label={tri(lang, district.name)}
      onClose={onClose}
      placement="center"
      closeLabel={L(lang, "سد", "Close", "Fermer")}
      title={L(lang, "باب جديد تفتح", "A new door opened", "Une nouvelle porte s'ouvre")}
    >
      <div className="text-center">
        <div className="soul-door mx-auto w-fit" aria-hidden>
          <svg viewBox="0 0 100 100" className="h-24 w-24">
            <Landmark kind={district.landmark} color={district.color} />
          </svg>
        </div>
        <h3 className="t-page mt-2">{tri(lang, district.name)}</h3>
        <div className="mt-4 text-left">
          <CompanionBubble lang={lang} mood="celebrating" line={tri(lang, district.unlockLine)} size={60} />
        </div>
        {character && (
          <p className="mt-3 text-ink2 break-words" dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined}>
            <span className="font-semibold" style={{ color: character.color }}>{character.name}</span>
            {" · "}{tri(lang, character.line)}
          </p>
        )}
        <Btn variant="primary" className="mt-5 w-full min-h-[56px]"
          onClick={() => onExplore(district.links[0]?.view ?? "stories")}>
          {L(lang, "دخل للحي", "Enter the district", "Entrer dans le quartier")}
        </Btn>
        <Btn variant="link" className="mt-1 w-full" onClick={onClose}>
          {L(lang, "من بعد", "Later", "Plus tard")}
        </Btn>
      </div>
    </Modal>
  );
}
