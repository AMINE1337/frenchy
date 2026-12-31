"use client";

import { useEffect, useRef, useState } from "react";
import type { Category, HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { currentStreak, dueCount } from "../lib/storage";
import { pick } from "../lib/i18n";
import { darijaAr } from "../lib/darija-ar";
import {
  ANIME_DISTRICTS, buildCaisseSession, buildMarcheSession, coinBreakdown, customerName,
  dailyEpisode, districtMission, districtTitle, formatEuros, marcheMeaning,
  animeTotalStars, DENOMINATIONS_CENTS,
  type AnimeDistrict, type AnimeReward, type AnimeScene, type AnimeSessionResult,
  type CaisseRound, type MarcheRound,
} from "../lib/anime-city";
import { loadTop30SoundMuted, playTop30Sound, saveTop30SoundMuted } from "../lib/top30-sound";

/* Original CSS/SVG anime-city art — no copyrighted assets. */

function Party({ mood = "idle", compact = false }: { mood?: "idle" | "happy" | "worried"; compact?: boolean }) {
  const bounce = mood === "happy" ? "anime-party-happy" : mood === "worried" ? "anime-party-worried" : "anime-party-idle";
  return (
    <svg viewBox="0 0 220 92" className={`${compact ? "h-14" : "h-24"} w-auto ${bounce}`} role="img" aria-label="Adam, Lina, Nono">
      {/* Adam */}
      <circle cx="48" cy="38" r="20" fill="#ffd9b3" />
      <path d="M28 34 Q30 12 50 13 Q70 12 68 36 L60 24 L50 32 L40 22 Z" fill="#263238" />
      <circle cx="41" cy="40" r="2.6" fill="#17202a" /><circle cx="56" cy="40" r="2.6" fill="#17202a" />
      <path d={mood === "worried" ? "M42 52 Q48 48 55 52" : "M41 50 Q48 56 56 50"} stroke="#17202a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M30 88 Q34 62 48 60 Q63 62 67 88 Z" fill="#4361ee" />
      {/* Lina */}
      <path d="M92 88 Q90 30 112 18 Q134 30 132 88 L122 88 Q124 52 112 46 Q100 52 102 88 Z" fill="#7b2cbf" />
      <circle cx="112" cy="40" r="19" fill="#ffe0c7" />
      <path d="M93 36 Q96 16 113 17 Q130 16 131 38 L120 25 L111 34 L101 24 Z" fill="#9d4edd" />
      <circle cx="105" cy="42" r="2.6" fill="#17202a" /><circle cx="119" cy="42" r="2.6" fill="#17202a" />
      <path d={mood === "worried" ? "M106 54 Q112 50 118 54" : "M105 52 Q112 58 119 52"} stroke="#17202a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M95 88 Q99 64 112 62 Q126 64 130 88 Z" fill="#ff5d8f" />
      {/* Nono fox */}
      <path d="M158 30 L168 52 L148 50 Z M196 30 L186 52 L206 50 Z" fill="#fb8500" />
      <circle cx="177" cy="58" r="24" fill="#ff9e2c" />
      <ellipse cx="177" cy="70" rx="13" ry="10" fill="#fff3e0" />
      <circle cx="168" cy="55" r="3" fill="#17202a" /><circle cx="186" cy="55" r="3" fill="#17202a" />
      <circle cx="177" cy="66" r="3.4" fill="#17202a" />
      <path d="M196 78 Q216 74 212 58 Q222 82 200 88 Z" fill="#fb8500" />
    </svg>
  );
}

function SceneArt({ scene, colors }: { scene: AnimeScene; colors: [string, string, string] }) {
  const [a, b, dark] = colors;
  return (
    <svg viewBox="0 0 320 150" className="h-full w-full" aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`g-${scene}-${a}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="320" height="150" fill={`url(#g-${scene}-${a})`} />
      <circle cx="272" cy="30" r="17" fill="#fff8d6" opacity=".92" />
      {/* skyline */}
      <g fill={dark} opacity=".82">
        <rect x="0" y="72" width="42" height="78" /><rect x="46" y="52" width="34" height="98" />
        <rect x="236" y="58" width="38" height="92" /><rect x="278" y="80" width="42" height="70" />
        <path d="M150 150 L160 42 L170 150 Z" /><rect x="142" y="104" width="36" height="8" />
      </g>
      <g fill="#ffe66d">
        {[14, 58, 248, 292].map((x) => <rect key={x} x={x} y="88" width="8" height="10" rx="1" />)}
        {[58, 248].map((x) => <rect key={x} x={x} y="66" width="8" height="10" rx="1" />)}
      </g>
      {/* scene prop */}
      {scene === "chess" && <g>{[0,1,2,3].map((r) => [0,1,2,3].map((c) => <rect key={`${r}-${c}`} x={104 + c * 28} y={34 + r * 28} width="28" height="28" fill={(r + c) % 2 ? dark : "#f5e6c8"} />))}<text x="160" y="112" textAnchor="middle" fontSize="64" fontWeight="900" fill="#fff" stroke={dark} strokeWidth="2">♞</text></g>}
      {scene === "market" && <g><path d="M92 86 L228 86 L212 58 L108 58 Z" fill="#fff" /><path d="M108 58 L128 86 L148 58 L168 86 L188 58 L208 86 L212 58" fill={dark} opacity=".25" /><rect x="104" y="86" width="112" height="42" rx="6" fill={dark} /><circle cx="132" cy="108" r="13" fill="#ff5d8f" /><circle cx="162" cy="108" r="13" fill="#ffd166" /><circle cx="192" cy="108" r="13" fill="#06d6a0" /></g>}
      {scene === "cash" && <g><rect x="112" y="52" width="96" height="72" rx="12" fill={dark} /><rect x="126" y="64" width="68" height="28" rx="6" fill="#d8fff3" /><text x="160" y="84" textAnchor="middle" fontSize="19" fontWeight="800" fill="#123">€</text>{[132, 154, 176].map((x) => <circle key={x} cx={x} cy="110" r="8" fill="#ffd60a" />)}</g>}
      {scene === "farm" && <g><path d="M104 128 L104 82 L160 48 L216 82 L216 128 Z" fill="#8d2f39" /><path d="M94 84 L160 42 L226 84 L214 92 L160 58 L106 92 Z" fill={dark} /><rect x="144" y="94" width="32" height="34" fill="#fff3e0" /><path d="M144 94 L176 128 M176 94 L144 128" stroke="#8d2f39" strokeWidth="5" /></g>}
      {scene === "metro" && <g><rect x="82" y="62" width="156" height="58" rx="18" fill={dark} /><rect x="98" y="74" width="124" height="26" rx="8" fill="#caf0f8" /><circle cx="116" cy="128" r="10" fill="#222" /><circle cx="204" cy="128" r="10" fill="#222" /><path d="M60 140 H260" stroke="#fff" strokeWidth="5" /></g>}
      {scene === "night" && <g><circle cx="160" cy="78" r="34" fill="#f8f7ff" /><circle cx="178" cy="68" r="30" fill={a} opacity=".85" />{[96, 224, 132, 196].map((x, i) => <path key={x} d={`M${x} ${44 + i * 18} l4 9 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 Z`} fill="#ffe66d" />)}</g>}
      {scene === "boss" && <g><circle cx="160" cy="76" r="38" fill={dark} /><path d="M126 58 L142 30 L160 54 L178 30 L194 58 Z" fill="#ffd60a" /><circle cx="146" cy="76" r="5" fill="#fff" /><circle cx="174" cy="76" r="5" fill="#fff" /><path d="M142 96 Q160 84 178 96" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" /></g>}
      {scene === "cards" && <g>{[-18, 0, 18].map((r, i) => <rect key={r} x={122 + i * 28} y="48" width="58" height="82" rx="10" fill={i === 1 ? "#fff" : dark} transform={`rotate(${r} 160 90)`} />)}<path d="M160 66 l7 15 16 2 -12 11 3 16 -14 -8 -14 8 3 -16 -12 -11 16 -2 Z" fill="#ffb703" /></g>}
      {scene === "home" && <g><path d="M96 128 L96 82 L160 44 L224 82 L224 128 Z" fill="#fff" opacity=".92" /><path d="M86 84 L160 38 L234 84 L222 94 L160 56 L98 94 Z" fill={dark} /><rect x="146" y="96" width="28" height="32" fill={a} /></g>}
      {!["market", "cash", "farm", "metro", "night", "boss", "cards", "home", "chess"].includes(scene) && (
        <g><circle cx="160" cy="82" r="42" fill="#ffffff" opacity=".9" /><circle cx="160" cy="82" r="34" fill={dark} />
          <text x="160" y="96" textAnchor="middle" fontSize="34" fontWeight="900" fill="#fff">
            {scene === "bridge" ? "⌒" : scene === "factory" ? "⚙" : scene === "atelier" ? "✂" : scene === "cafe" ? "☕" : scene === "sound" ? "♪" : scene === "theatre" ? "★" : scene === "book" ? "Aa" : scene === "agency" ? "✉" : scene === "radio" ? "◉" : scene === "lab" ? "⚗" : scene === "rescue" ? "+" : "♛"}
          </text></g>
      )}
      <rect y="140" width="320" height="10" fill={dark} opacity=".55" />
    </svg>
  );
}

function Hud({ lang, state, today }: { lang: HelpLang; state: ProgressState; today: string }) {
  const city = state.animeCity;
  const items = [
    ["XP", state.xp],
    [pick(lang, "العملات", "Coins", "Pièces"), city.coins],
    ["★", animeTotalStars(city)],
    [pick(lang, "المفاتيح", "Keys", "Clés"), city.keys],
    [pick(lang, "الأيام", "Streak", "Jours"), currentStreak(state, today)],
  ] as const;
  return (
    <div className="anime-hud" aria-label="Anime City HUD">
      {items.map(([label, value]) => (
        <span key={label} className="anime-hud-pill"><b>{value}</b> {label}</span>
      ))}
    </div>
  );
}

export function AnimeCityArcade({
  lang, state, today, onExtra, onGoal, showAdmin = false,
}: {
  lang: HelpLang;
  state: ProgressState;
  today: string;
  onExtra: (view: string) => void;
  onGoal?: (xp: number | null) => void;
  showAdmin?: boolean;
}) {
  const [preview, setPreview] = useState<AnimeDistrict | null>(null);
  const city = state.animeCity;
  const due = dueCount(state);
  const episode = dailyEpisode(today, due)
    .map((id) => ANIME_DISTRICTS.find((d) => d.id === id))
    .filter((d): d is AnimeDistrict => !!d);
  const doneToday = new Set(city.dailyDone[today] ?? []);

  const open = (d: AnimeDistrict) => {
    if (d.status === "locked" && city.keys < (d.keysRequired ?? 0)) {
      setPreview(d);
      return;
    }
    onExtra(d.view);
  };

  return (
    <div className="anime-city pb-8">
      <section className="anime-hero">
        <div className="anime-hero-sky" aria-hidden>
          <SceneArt scene="night" colors={["#3a0ca3", "#f72585", "#12082e"]} />
        </div>
        <div className="relative z-10">
          <p className="anime-kicker">ANIME CITY ADVENTURE</p>
          <h1>{pick(lang, "مدينة الأنمي", "Anime City", "Anime City")}</h1>
          <p className="anime-hero-sub">
            {pick(lang, "كل حي لعبة، وكل لعبة كتعلمك تهضر في الحياة الحقيقية",
              "Every district is a game. Every game teaches real-life French.",
              "Chaque quartier est un jeu pour parler dans la vraie vie.")}
          </p>
          <div className="flex items-end justify-between gap-2">
            <Party />
            <Hud lang={lang} state={state} today={today} />
          </div>
        </div>
      </section>

      {!state.onboarded && onGoal && (
        <div className="anime-panel mt-4">
          <p className="font-semibold">{pick(lang, "شحال بغيتي تتعلم كل نهار؟", "How much each day?", "Combien chaque jour ?")}</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {([[5, 30], [10, 60], [20, 120]] as const).map(([min, xp]) => (
              <button key={min} type="button" className="anime-chip min-h-[52px]" onClick={() => onGoal(xp)}>{min} min</button>
            ))}
          </div>
        </div>
      )}

      <section className="anime-panel mt-4" aria-label={pick(lang, "حلقة اليوم", "Today's episode", "Épisode du jour")}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{pick(lang, "حلقة اليوم", "Today's episode", "Épisode du jour")}</h2>
          <span className="anime-badge">{doneToday.size}/{episode.length}</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {episode.map((d, i) => (
            <button key={d.id} type="button" onClick={() => open(d)} className="anime-episode">
              <span aria-hidden>{doneToday.has(d.id) ? "✓" : i + 1}</span>
              <b>{districtTitle(d, lang)}</b>
            </button>
          ))}
        </div>
      </section>

      <div className="anime-grid mt-4">
        {ANIME_DISTRICTS.map((d) => {
          const locked = d.status === "locked" && city.keys < (d.keysRequired ?? 0);
          const stars = city.stars[d.id] ?? 0;
          const dueBadge = d.id === "secours" || d.id === "marche" ? due : 0;
          return (
            <button key={d.id} type="button" onClick={() => open(d)} className="anime-tile" aria-label={`${districtTitle(d, lang)} — ${districtMission(d, lang)}`}>
              <span className="anime-tile-art"><SceneArt scene={d.scene} colors={d.colors} /></span>
              <span className="anime-tile-body">
                <span className="flex items-start justify-between gap-2">
                  <b>{d.titleFr}</b>
                  <span className={`anime-status anime-status-${locked ? "locked" : d.status}`}>
                    {locked ? "🔒" : d.status === "full" ? pick(lang, "لعبة كاملة", "Full game", "Jeu complet") : pick(lang, "معاينة", "Preview", "Aperçu")}
                  </span>
                </span>
                <span className="anime-tile-mission">{districtMission(d, lang)}</span>
                <span className="anime-tile-meta">
                  <span aria-label={`${stars} stars`}>{"★".repeat(stars)}{"☆".repeat(Math.max(0, 3 - stars))}</span>
                  {dueBadge > 0 && <span className="anime-due">{dueBadge} {pick(lang, "للمراجعة", "due", "à revoir")}</span>}
                  {d.count && <span>{d.count}</span>}
                  <span className="anime-play">{locked ? `${city.keys}/${d.keysRequired} 🔑` : `▶ ${pick(lang, "العب", "Play", "Jouer")}`}</span>
                </span>
              </span>
            </button>
          );
        })}
        {showAdmin && (
          <button type="button" onClick={() => onExtra("admin")} className="anime-tile">
            <span className="anime-tile-art"><SceneArt scene="lab" colors={["#4361ee", "#4cc9f0", "#111133"]} /></span>
            <span className="anime-tile-body"><b>Admin</b><span className="anime-tile-mission">{pick(lang, "إدارة", "Admin", "Admin")}</span></span>
          </button>
        )}
      </div>

      {preview && (
        <div className="anime-preview" role="dialog" aria-modal="true" aria-label={districtTitle(preview, lang)}>
          <div className="anime-preview-card">
            <div className="h-36 overflow-hidden rounded-2xl"><SceneArt scene={preview.scene} colors={preview.colors} /></div>
            <h2 className="mt-3 text-xl font-bold">{preview.titleFr} 🔒</h2>
            <p className="mt-1 text-sm opacity-80">{districtMission(preview, lang)}</p>
            <p className="mt-2 font-semibold">
              {city.keys}/{preview.keysRequired} {pick(lang, "مفاتيح — كمل لعبة بثلاثة نجوم باش تربح مفتاح",
                "keys — finish a game with 3 stars to earn a key",
                "clés — finis un jeu avec 3 étoiles pour gagner une clé")}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" className="anime-primary" onClick={() => { setPreview(null); onExtra("marche"); }}>
                ▶ {pick(lang, "العب السوق", "Play Market", "Jouer au marché")}
              </button>
              <button type="button" className="anime-chip" onClick={() => setPreview(null)}>
                {pick(lang, "رجع", "Back", "Retour")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- shared game shell ---------------- */

function useMuted() {
  const [muted, setMuted] = useState(false);
  useEffect(() => { setMuted(loadTop30SoundMuted()); }, []);
  const toggle = () => {
    setMuted((m) => { saveTop30SoundMuted(!m); return !m; });
  };
  return { muted, toggle };
}

function GameHeader({
  lang, title, index, total, combo, muted, onToggleMute, onExit,
}: {
  lang: HelpLang; title: string; index: number; total: number; combo: number;
  muted: boolean; onToggleMute: () => void; onExit: () => void;
}) {
  return (
    <div className="anime-game-head">
      <button type="button" className="anime-icon-btn" onClick={onExit} aria-label={pick(lang, "رجع للمدينة", "Back to city", "Retour à la ville")}>←</button>
      <div className="min-w-0 flex-1">
        <b className="block truncate">{title}</b>
        <div className="anime-progress" aria-hidden><span style={{ width: `${Math.min(100, (index / Math.max(1, total)) * 100)}%` }} /></div>
      </div>
      <span className="anime-badge">{Math.min(index + 1, total)}/{total}</span>
      <span className={`anime-combo ${combo >= 3 ? "anime-combo-hot" : ""}`}>🔥 {combo}</span>
      <button type="button" className="anime-icon-btn" onClick={onToggleMute} aria-label={muted ? "Sound on" : "Sound off"}>{muted ? "🔇" : "🔊"}</button>
    </div>
  );
}

function Confetti({ burst }: { burst: number }) {
  if (!burst) return null;
  return (
    <div key={burst} className="anime-confetti" aria-hidden>
      {Array.from({ length: 18 }, (_, i) => (
        <span key={i} style={{ left: `${(i * 53) % 100}%`, animationDelay: `${(i % 6) * 45}ms`, background: ["#ff5d8f", "#ffd166", "#06d6a0", "#4cc9f0", "#c77dff"][i % 5] }} />
      ))}
    </div>
  );
}

function RewardScreen({
  lang, result, onClaim, onNext, nextLabel, onReplay, onExit,
}: {
  lang: HelpLang;
  result: AnimeSessionResult;
  onClaim: (result: AnimeSessionResult) => AnimeReward;
  onNext: () => void;
  nextLabel: string;
  onReplay: () => void;
  onExit: () => void;
}) {
  const [reward, setReward] = useState<AnimeReward | null>(null);
  const { muted } = useMuted();
  const claim = () => {
    if (reward) return;
    playTop30Sound("chestReveal", muted);
    setReward(onClaim(result));
  };
  return (
    <div className="anime-reward">
      <Party mood="happy" />
      <h2>{pick(lang, "ساليتي الحلقة", "Episode complete", "Épisode terminé")} 🎉</h2>
      <p>{result.correct}/{result.total} · 🔥 {result.bestCombo}</p>
      {!reward ? (
        <button type="button" className="anime-chest" onClick={claim} aria-label={pick(lang, "افتح الصندوق", "Open the chest", "Ouvre le coffre")}>
          <span aria-hidden>🎁</span>
          <b>{pick(lang, "افتح الصندوق", "Open the chest", "Ouvre le coffre")}</b>
        </button>
      ) : (
        <div className="anime-reward-grid" aria-live="polite">
          <span><b>+{reward.xp}</b> XP</span>
          <span><b>+{reward.coins}</b> {pick(lang, "عملات", "coins", "pièces")}</span>
          <span><b>{"★".repeat(reward.stars) || "☆"}</b></span>
          {reward.keys > 0 && <span><b>+{reward.keys}</b> 🔑</span>}
        </div>
      )}
      <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-3">
        <button type="button" className="anime-primary" onClick={onNext}>▶ {nextLabel}</button>
        <button type="button" className="anime-chip" onClick={onReplay}>{pick(lang, "عاود اللعب", "Replay", "Rejouer")}</button>
        <button type="button" className="anime-chip" onClick={onExit}>{pick(lang, "رجع للمدينة", "Back to city", "Retour à la ville")}</button>
      </div>
    </div>
  );
}

interface GameProps {
  lang: HelpLang;
  categories: Category[];
  today: string;
  onExit: () => void;
  onNext: () => void;
  onClaim: (result: AnimeSessionResult) => AnimeReward;
}

/* ---------------- Marché Anime ---------------- */

export function MarcheAnimeGame({ lang, categories, today, onExit, onNext, onClaim }: GameProps) {
  const { muted, toggle } = useMuted();
  const [categoryId, setCategoryId] = useState("all");
  const [seed, setSeed] = useState(() => Date.now());
  const [queue, setQueue] = useState<MarcheRound[]>(() => buildMarcheSession(categories, { seed }));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ correct: boolean } | null>(null);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correctIds, setCorrectIds] = useState<string[]>([]);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [retries, setRetries] = useState(0);
  const [burst, setBurst] = useState(0);
  const sessionId = useRef(`marche:${seed}:${categoryId}`);

  const round = queue[index];
  const finished = !round;
  const categoryTitle = (id: string) => {
    const c = categories.find((x) => x.id === id);
    if (!c) return id;
    return lang === "darija" ? darijaAr(c.titleDarija) : lang === "francais" ? c.titleFr : c.titleEn;
  };

  const reset = (cat: string) => {
    const nextSeed = Date.now() + Math.floor(Math.random() * 100000);
    setCategoryId(cat);
    setSeed(nextSeed);
    sessionId.current = `marche:${nextSeed}:${cat}`;
    setQueue(buildMarcheSession(categories, { categoryId: cat, seed: nextSeed }));
    setIndex(0); setSelected(null); setFeedback(null); setCombo(0); setBestCombo(0);
    setCorrect(0); setAnswered(0); setCorrectIds([]); setWrongIds([]); setRetries(0);
  };

  const submit = (chosenId: string) => {
    if (!round || feedback) return;
    const isCorrect = round.kind === "sort-category" ? chosenId === round.target.categoryId : chosenId === round.correctId;
    setSelected(chosenId);
    setFeedback({ correct: isCorrect });
    setAnswered((n) => n + 1);
    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setCorrect((n) => n + 1);
      setCorrectIds((ids) => [...ids, round.target.id]);
      setBurst((b) => b + 1);
      playTop30Sound(nextCombo >= 3 ? "comboCharge" : "coin", muted);
    } else {
      setCombo(0);
      setWrongIds((ids) => [...ids, round.target.id]);
      playTop30Sound("invalid", muted);
      // Wrong item returns as a fresh new item later, never the same prompt.
      if (retries < 5) {
        const used = queue.map((r) => r.target.id);
        const fresh = buildMarcheSession(categories, {
          categoryId, rounds: 4, seed: seed + retries * 7919 + answered * 31, excludeIds: used,
        })[0];
        if (fresh) {
          setQueue((q) => [...q, fresh]);
          setRetries((n) => n + 1);
        }
      }
    }
  };

  const next = () => {
    setFeedback(null);
    setSelected(null);
    setIndex((i) => i + 1);
    playTop30Sound("tap", muted);
  };

  if (finished) {
    return (
      <div className="anime-game">
        <RewardScreen
          lang={lang}
          result={{ districtId: "marche", sessionId: sessionId.current, correctIds, wrongIds, correct, total: answered, bestCombo, day: today }}
          onClaim={onClaim}
          onNext={onNext}
          nextLabel="Caisse Express"
          onReplay={() => reset(categoryId)}
          onExit={onExit}
        />
      </div>
    );
  }

  const promptHelp =
    round.kind === "meaning-to-word"
      ? pick(lang, "شنو هي الكلمة اللي كيقلب عليها الزبون؟", "Which word is the customer looking for?", "Quel mot cherche le client ?")
      : round.kind === "word-to-meaning"
        ? pick(lang, "شنو هو المعنى الصحيح؟", "What is the correct meaning?", "Quel est le bon sens ?")
        : pick(lang, "حط الكلمة في الحانوت الصحيح", "Put the word in the right stall", "Range le mot dans la bonne boutique");

  return (
    <div className="anime-game">
      <Confetti burst={burst} />
      <GameHeader lang={lang} title="Marché Anime" index={index} total={queue.length} combo={combo} muted={muted} onToggleMute={toggle} onExit={onExit} />
      <div className="anime-cat-row" role="tablist" aria-label={pick(lang, "الأصناف", "Categories", "Catégories")}>
        <button type="button" className={`anime-chip ${categoryId === "all" ? "anime-chip-on" : ""}`} onClick={() => reset("all")}>
          {pick(lang, "كلشي", "All", "Tout")}
        </button>
        {categories.filter((c) => c.words.length >= 8).map((c) => (
          <button key={c.id} type="button" className={`anime-chip ${categoryId === c.id ? "anime-chip-on" : ""}`} onClick={() => reset(c.id)}>
            {categoryTitle(c.id)}
          </button>
        ))}
      </div>

      <div className="anime-scene">
        <Party mood={feedback ? (feedback.correct ? "happy" : "worried") : "idle"} compact />
        <div className="anime-bubble">
          <b>{customerName(index)}</b>
          <p lang="fr">{round.customerFr}</p>
          {round.kind === "meaning-to-word" && (
            <p className="anime-meaning">
              {marcheMeaning(round.target, lang)}
              <small>{round.target.english}</small>
            </p>
          )}
          <p className="anime-help">{promptHelp}</p>
        </div>
      </div>

      {round.kind === "sort-category" ? (
        <>
          <div
            className="anime-word-card"
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/plain", round.target.id)}
          >
            <b lang="fr">{round.target.fr}</b>
            <span>{marcheMeaning(round.target, lang)} <small>{round.target.english}</small></span>
          </div>
          <div className="anime-stalls">
            {round.stalls.map((stallId) => (
              <button
                key={stallId}
                type="button"
                className={`anime-stall ${feedback && stallId === round.target.categoryId ? "anime-stall-good" : ""} ${feedback && !feedback.correct && selected === stallId ? "anime-stall-bad" : ""}`}
                onClick={() => submit(stallId)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); submit(stallId); }}
              >
                <span aria-hidden>🏪</span>
                <b>{categoryTitle(stallId)}</b>
                <small lang="fr">{categories.find((c) => c.id === stallId)?.titleFr}</small>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="anime-options">
            {round.options.map((word) => {
              const label = round.kind === "meaning-to-word" ? word.fr : marcheMeaning(word, lang);
              const sub = round.kind === "meaning-to-word" ? "" : word.english;
              const stateClass = feedback
                ? word.id === round.correctId ? "anime-option-good" : selected === word.id ? "anime-option-bad" : ""
                : selected === word.id ? "anime-option-on" : "";
              return (
                <button
                  key={word.id}
                  type="button"
                  draggable
                  className={`anime-option ${stateClass}`}
                  onDragStart={(e) => { setSelected(word.id); e.dataTransfer.setData("text/plain", word.id); }}
                  onClick={() => { setSelected(word.id); playTop30Sound("tap", muted); }}
                  onDoubleClick={() => submit(word.id)}
                  aria-pressed={selected === word.id}
                >
                  <b lang={round.kind === "meaning-to-word" ? "fr" : undefined}>{label}</b>
                  {sub && <small>{sub}</small>}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="anime-stall-drop"
            disabled={!selected || !!feedback}
            onClick={() => selected && submit(selected)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData("text/plain") || selected; if (id) submit(id); }}
          >
            🏪 {pick(lang, "عطيها للزبون", "Give it to the customer", "Donne-le au client")}
          </button>
        </>
      )}

      {feedback && (
        <div className={`anime-feedback ${feedback.correct ? "anime-feedback-good" : "anime-feedback-bad"}`} aria-live="polite">
          <b>{feedback.correct
            ? pick(lang, "صحيح، الزبون فرحان", "Correct — happy customer", "Correct, client content")
            : pick(lang, "ماشي هادي، شوف الصحيحة", "Not that one — here is the right one", "Pas celle-ci, voici la bonne")}</b>
          <p lang="fr" className="anime-feedback-fr">{round.target.fr} — {round.target.exampleFr}</p>
          <p className="anime-meaning">{marcheMeaning(round.target, lang)} <small>{round.target.english}</small></p>
          <button type="button" className="anime-primary" onClick={next}>
            {index + 1 >= queue.length
              ? pick(lang, "شوف الصندوق", "See the chest", "Voir le coffre")
              : pick(lang, "الزبون الجاي", "Next customer", "Client suivant")} ▶
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Caisse Express ---------------- */

export function CaisseExpressGame({ lang, today, onExit, onNext, onClaim }: Omit<GameProps, "categories">) {
  const { muted, toggle } = useMuted();
  const [seed, setSeed] = useState(() => Date.now());
  const [queue, setQueue] = useState<CaisseRound[]>(() => buildCaisseSession({ seed }));
  const [index, setIndex] = useState(0);
  const [coins, setCoins] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ correct: boolean; chosen?: string } | null>(null);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correctIds, setCorrectIds] = useState<string[]>([]);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [retries, setRetries] = useState(0);
  const [burst, setBurst] = useState(0);
  const [timerOn, setTimerOn] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const sessionId = useRef(`caisse:${seed}`);
  const round = queue[index];
  const trayTotal = coins.reduce((a, b) => a + b, 0);

  useEffect(() => {
    if (!timerOn || !round || feedback) return;
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerOn, round, feedback]);

  const reset = () => {
    const nextSeed = Date.now() + Math.floor(Math.random() * 100000);
    setSeed(nextSeed);
    sessionId.current = `caisse:${nextSeed}`;
    setQueue(buildCaisseSession({ seed: nextSeed }));
    setIndex(0); setCoins([]); setFeedback(null); setCombo(0); setBestCombo(0);
    setCorrect(0); setAnswered(0); setCorrectIds([]); setWrongIds([]); setRetries(0); setElapsed(0);
  };

  const submit = (isCorrect: boolean, chosen?: string) => {
    if (!round || feedback) return;
    setFeedback({ correct: isCorrect, chosen });
    setAnswered((n) => n + 1);
    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setCorrect((n) => n + 1);
      setCorrectIds((ids) => [...ids, round.itemId]);
      setBurst((b) => b + 1);
      playTop30Sound(nextCombo >= 3 ? "comboCharge" : "coinFly", muted);
    } else {
      setCombo(0);
      setWrongIds((ids) => [...ids, round.itemId]);
      playTop30Sound("invalid", muted);
      if (retries < 5) {
        const used = new Set(queue.map((r) => r.id));
        const fresh = buildCaisseSession({ rounds: 8, seed: seed + retries * 104729 + answered * 37 })
          .find((r) => !used.has(r.id));
        if (fresh) {
          setQueue((q) => [...q, fresh]);
          setRetries((n) => n + 1);
        }
      }
    }
  };

  const next = () => {
    setFeedback(null);
    setCoins([]);
    setElapsed(0);
    setIndex((i) => i + 1);
    playTop30Sound("tap", muted);
  };

  if (!round) {
    return (
      <div className="anime-game">
        <RewardScreen
          lang={lang}
          result={{ districtId: "caisse", sessionId: sessionId.current, correctIds, wrongIds, correct, total: answered, bestCombo, day: today }}
          onClaim={onClaim}
          onNext={onNext}
          nextLabel="Marché Anime"
          onReplay={reset}
          onExit={onExit}
        />
      </div>
    );
  }

  const help =
    round.kind === "pay-exact"
      ? pick(lang, "حط الثمن بالضبط بالعملات والأوراق", "Build the exact price with coins and notes", "Fais le prix exact avec pièces et billets")
      : round.kind === "change"
        ? pick(lang, "رجّع الصرف الصحيح", "Give the correct change", "Rends la bonne monnaie")
        : round.kind === "train-time"
          ? pick(lang, "اختار وقت الوصول", "Choose the arrival time", "Choisis l'heure d'arrivée")
          : pick(lang, "اختار الثمن المكتوب بالأرقام", "Choose the price in numbers", "Choisis le prix en chiffres");

  return (
    <div className="anime-game">
      <Confetti burst={burst} />
      <GameHeader lang={lang} title="Caisse Express" index={index} total={queue.length} combo={combo} muted={muted} onToggleMute={toggle} onExit={onExit} />
      <div className="anime-scene">
        <Party mood={feedback ? (feedback.correct ? "happy" : "worried") : "idle"} compact />
        <div className="anime-bubble">
          <b>{customerName(index + 3)}</b>
          <p lang="fr">{round.promptFr}</p>
          <p className="anime-help">{help}</p>
          <button type="button" className="anime-timer" onClick={() => setTimerOn((v) => !v)} aria-pressed={timerOn}>
            ⏱ {timerOn ? `${elapsed}s` : pick(lang, "الوقت اختياري", "Timer optional", "Chrono optionnel")}
          </button>
        </div>
      </div>

      {(round.kind === "pay-exact" || round.kind === "change") && (
        <>
          <div className={`anime-tray ${trayTotal === round.targetCents ? "anime-tray-exact" : trayTotal > round.targetCents ? "anime-tray-over" : ""}`}>
            <span>{pick(lang, "اللي حطيتي", "You put", "Tu as mis")}</span>
            <b>{formatEuros(trayTotal)}</b>
            <span>{pick(lang, "الهدف", "Target", "Objectif")} {formatEuros(round.targetCents)}</span>
          </div>
          <div className="anime-coins">
            {DENOMINATIONS_CENTS.map((d) => (
              <button
                key={d}
                type="button"
                className={`anime-coin ${d >= 500 ? "anime-note" : ""}`}
                disabled={!!feedback}
                onClick={() => { setCoins((c) => [...c, d]); playTop30Sound("coin", muted); }}
              >
                {formatEuros(d)}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" className="anime-chip" disabled={!coins.length || !!feedback} onClick={() => setCoins((c) => c.slice(0, -1))}>
              {pick(lang, "حيّد آخر وحدة", "Undo", "Annuler")}
            </button>
            <button type="button" className="anime-chip" disabled={!coins.length || !!feedback} onClick={() => setCoins([])}>
              {pick(lang, "خوّي", "Clear", "Vider")}
            </button>
            <button type="button" className="anime-primary" disabled={!coins.length || !!feedback} onClick={() => submit(trayTotal === round.targetCents)}>
              {pick(lang, "أكّد", "Check", "Valider")} ✓
            </button>
          </div>
        </>
      )}

      {(round.kind === "train-time" || round.kind === "read-price") && (
        <div className="anime-options">
          {round.choices.map((choice) => {
            const stateClass = feedback
              ? choice === round.correctChoice ? "anime-option-good" : feedback.chosen === choice ? "anime-option-bad" : ""
              : "";
            return (
              <button key={choice} type="button" className={`anime-option ${stateClass}`} disabled={!!feedback} onClick={() => submit(choice === round.correctChoice, choice)}>
                <b>{choice}</b>
              </button>
            );
          })}
        </div>
      )}

      {feedback && (
        <div className={`anime-feedback ${feedback.correct ? "anime-feedback-good" : "anime-feedback-bad"}`} aria-live="polite">
          <b>{feedback.correct
            ? pick(lang, "صحيح، الكيس فرحان", "Correct — till happy", "Correct, caisse contente")
            : pick(lang, "ماشي بالضبط، شوف الحل", "Not exact — here is the solution", "Pas exact, voici la solution")}</b>
          {(round.kind === "pay-exact" || round.kind === "change") && (
            <p>{formatEuros(round.targetCents)} = {coinBreakdown(round.targetCents).map(formatEuros).join(" + ")}</p>
          )}
          {(round.kind === "train-time" || round.kind === "read-price") && (
            <p lang="fr">{round.correctChoice}</p>
          )}
          <button type="button" className="anime-primary" onClick={next}>
            {index + 1 >= queue.length
              ? pick(lang, "شوف الصندوق", "See the chest", "Voir le coffre")
              : pick(lang, "الزبون الجاي", "Next customer", "Client suivant")} ▶
          </button>
        </div>
      )}
    </div>
  );
}
