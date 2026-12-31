"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { pick } from "../lib/i18n";
import { darijaAr } from "../lib/darija-ar";
import type { AnimeReward, AnimeSessionResult } from "../lib/anime-city";
import { loadTop30SoundMuted, playTop30Sound, saveTop30SoundMuted, top30Haptic } from "../lib/top30-sound";
import {
  ATELIER_DISTRICT_ID, ATELIER_LEVELS, ATELIER_STORAGE_KEY,
  atelierHint, atelierLevelById, atelierLevelTitle, atelierMeaning, atelierMissions,
  atelierObjective, atelierSpecialEarned, atelierStars, atelierTotalStars,
  buildAtelierRetry, buildAtelierSession, completedAtelierMissions,
  emptyAtelierProfile, isAtelierLevelUnlocked, mergeAtelierProfile,
  type AtelierProfile, type AtelierRound,
} from "../lib/game-atelier";

/**
 * Atelier Style — full adjective game (districtId "atelier").
 * Customers request a look; choosing/building the exact adjective form
 * transforms the mannequin. Objective checking only: no speaking, no
 * synthetic voice, no typing, no self-grading. Inline styles + Tailwind
 * only, one mobile viewport, own localStorage key.
 */

const KIND_LABEL: Record<AtelierRound["kind"], [string, string, string]> = {
  request: ["طلب الزبون", "Customer request", "Demande du client"],
  agreement: ["الاتفاق", "Agreement", "Accord"],
  placement: ["بلاصة الصفة", "Placement", "Place de l'adjectif"],
  build: ["بني اللوك", "Build the look", "Construis le look"],
  comparative: ["المقارنة", "Comparative", "Comparatif"],
  irregular: ["مقارنة خاصة", "Special comparative", "Comparatif spécial"],
};

const HAIR = ["#263238", "#7b2cbf", "#b5651d", "#111827", "#9d4edd", "#5b3a29"];
const SKIN = ["#ffd9b3", "#ffe0c7", "#e8b48c", "#c68642", "#f1c27d", "#ffdbac"];

function Mannequin({
  round, transformed, wrong, boss, seedIndex, compact = false,
}: {
  round: AtelierRound | null;
  transformed: boolean;
  wrong: boolean;
  boss: boolean;
  seedIndex: number;
  compact?: boolean;
}) {
  const color = transformed && round ? round.visual.color : "#94a3b8";
  const accent = round?.visual.accent ?? "#c77dff";
  const scale = transformed && round ? round.visual.scale : 1;
  const hair = HAIR[seedIndex % HAIR.length];
  const skin = SKIN[seedIndex % SKIN.length];
  return (
    <div
      className={`relative flex items-end justify-center overflow-hidden rounded-2xl ${wrong ? "ga-shake" : ""}`}
      style={{
        height: compact ? 132 : 168,
        background: boss
          ? "linear-gradient(160deg,#2d0a1d,#7b2cbf 55%,#ff006e)"
          : `linear-gradient(160deg,#1e1033,${accent}55 60%,#12082e)`,
      }}
      aria-hidden
    >
      {/* runway / atelier floor */}
      <div className="absolute inset-x-0 bottom-0 h-7" style={{ background: "repeating-linear-gradient(90deg,rgba(255,255,255,.22) 0 14px,transparent 14px 28px)" }} />
      <div className="absolute left-2 top-2 text-lg ga-float">🪞</div>
      <div className="absolute right-2 top-2 text-lg ga-float" style={{ animationDelay: "600ms" }}>✂️</div>
      {transformed && (
        <>
          {["✨", "⭐", "✨", "💫"].map((s, i) => (
            <span key={i} className="ga-sparkle absolute text-base" style={{ left: `${12 + i * 24}%`, top: `${8 + (i % 2) * 16}%`, animationDelay: `${i * 110}ms` }}>{s}</span>
          ))}
        </>
      )}
      <svg
        viewBox="0 0 120 150"
        className={transformed ? "ga-pop" : "ga-idle"}
        style={{ height: compact ? 124 : 158, transform: `scale(${scale})`, transformOrigin: "50% 92%", transition: "transform .45s cubic-bezier(.2,1.6,.4,1)" }}
        role="img"
        aria-label={round ? round.visual.labelFr : "Atelier Style"}
      >
        {/* legs / pants */}
        <path d="M48 104 L44 142 L56 142 L60 112 L64 142 L76 142 L72 104 Z" fill={round?.visual.slot === "pants" ? color : "#334155"} style={{ transition: "fill .4s" }} />
        {/* outfit body: dress / top / person aura */}
        {round?.visual.slot === "dress" ? (
          <path d="M44 58 Q60 50 76 58 L88 108 Q60 118 32 108 Z" fill={color} stroke={transformed ? "#fff" : "none"} strokeWidth="2" strokeDasharray={transformed ? "0" : "4 3"} style={{ transition: "fill .4s" }} />
        ) : (
          <path d="M40 106 Q42 62 60 58 Q78 62 80 106 Q60 112 40 106 Z" fill={color} stroke={transformed ? "#fff" : "none"} strokeWidth="2" strokeDasharray={transformed ? "0" : "4 3"} style={{ transition: "fill .4s" }} />
        )}
        {/* arms */}
        <path d="M42 66 Q28 84 34 98 M78 66 Q92 84 86 98" stroke={skin} strokeWidth="8" fill="none" strokeLinecap="round" />
        {/* head + hair */}
        <circle cx="60" cy="38" r="19" fill={skin} />
        <path d="M40 36 Q42 14 61 15 Q80 14 80 38 L70 25 L60 33 L50 23 Z" fill={hair} />
        {round?.visual.slot === "hat" && (
          <g><ellipse cx="60" cy="20" rx="24" ry="6" fill={color} /><path d="M46 20 Q48 6 60 6 Q72 6 74 20 Z" fill={color} /></g>
        )}
        <circle cx="53" cy="40" r="2.4" fill="#17202a" /><circle cx="67" cy="40" r="2.4" fill="#17202a" />
        <path d={wrong ? "M53 51 Q60 47 67 51" : transformed ? "M52 49 Q60 56 68 49" : "M54 50 Q60 53 66 50"} stroke="#17202a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        {transformed && <circle cx="60" cy="80" r="26" fill="none" stroke="#ffd60a" strokeWidth="2" strokeDasharray="3 5" className="ga-ring" />}
      </svg>
      {round && (
        <span
          className="absolute bottom-1 right-1 rounded-full px-2 py-0.5 text-sm"
          style={{ background: transformed ? round.visual.color : "rgba(15,23,42,.72)", transition: "background .4s" }}
        >
          {round.visual.emoji}
        </span>
      )}
      {boss && <span className="absolute left-1 top-8 text-xl ga-float">👑</span>}
    </div>
  );
}

function Confetti({ burst }: { burst: number }) {
  if (!burst) return null;
  return (
    <div key={burst} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 20 }, (_, i) => (
        <span
          key={i}
          className="ga-confetti absolute top-0 block h-2.5 w-1.5 rounded-sm"
          style={{
            left: `${(i * 47) % 100}%`,
            animationDelay: `${(i % 6) * 50}ms`,
            background: ["#ff8fab", "#ffd60a", "#06d6a0", "#4cc9f0", "#c77dff"][i % 5],
          }}
        />
      ))}
    </div>
  );
}

export function GameAtelier({ lang, today, onExit, onNext, onClaim }: {
  lang: HelpLang;
  today: string;
  onExit: () => void;
  onNext: () => void;
  onClaim: (result: AnimeSessionResult) => AnimeReward;
}) {
  const [profile, setProfile] = useState<AtelierProfile>(emptyAtelierProfile);
  const [view, setView] = useState<"path" | "play" | "finish">("path");
  const [selectedId, setSelectedId] = useState(ATELIER_LEVELS[0].id);
  const [levelId, setLevelId] = useState(ATELIER_LEVELS[0].id);
  const [queue, setQueue] = useState<AtelierRound[]>([]);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; chosen: string; shielded: boolean } | null>(null);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [correctIds, setCorrectIds] = useState<string[]>([]);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [retries, setRetries] = useState(0);
  const [burst, setBurst] = useState(0);
  const [mirrorCharges, setMirrorCharges] = useState(0);
  const [sparkleCharges, setSparkleCharges] = useState(0);
  const [shield, setShield] = useState(false);
  const [specialsUsed, setSpecialsUsed] = useState(0);
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [hintShown, setHintShown] = useState(false);
  const [built, setBuilt] = useState<number[]>([]);
  const [muted, setMuted] = useState(false);
  const [reward, setReward] = useState<AnimeReward | null>(null);
  const [lockedMsg, setLockedMsg] = useState(false);
  const sessionId = useRef("");
  const seedRef = useRef(0);
  const finishedRef = useRef("");

  const level = atelierLevelById(levelId);
  const selected = atelierLevelById(selectedId);
  const round = queue[index] ?? null;
  const totalStars = atelierTotalStars(profile);

  useEffect(() => {
    setMuted(loadTop30SoundMuted());
    try {
      const raw = window.localStorage.getItem(ATELIER_STORAGE_KEY);
      const loaded = mergeAtelierProfile(raw ? JSON.parse(raw) : null);
      setProfile(loaded);
      setSelectedId(loaded.lastLevel);
      setLevelId(loaded.lastLevel);
    } catch { /* own key is best-effort */ }
  }, []);

  const saveProfile = (next: AtelierProfile) => {
    setProfile(next);
    try { window.localStorage.setItem(ATELIER_STORAGE_KEY, JSON.stringify(next)); } catch { /* local only */ }
  };

  const startLevel = (id: string) => {
    if (!isAtelierLevelUnlocked(profile, id)) {
      setLockedMsg(true);
      playTop30Sound("invalid", muted);
      top30Haptic(40, muted);
      return;
    }
    const seed = Date.now() + Math.floor(Math.random() * 100000);
    seedRef.current = seed;
    sessionId.current = `${ATELIER_DISTRICT_ID}:${id}:${seed}:${today}`;
    finishedRef.current = "";
    setLevelId(id);
    setSelectedId(id);
    setQueue(buildAtelierSession(id, { seed }));
    setIndex(0); setFeedback(null); setCombo(0); setBestCombo(0);
    setCorrect(0); setAnswered(0); setWrongCount(0);
    setCorrectIds([]); setWrongIds([]); setRetries(0);
    setMirrorCharges(0); setSparkleCharges(0); setShield(false);
    setSpecialsUsed(0); setEliminated([]); setHintShown(false); setBuilt([]);
    setReward(null); setLockedMsg(false);
    setView("play");
    playTop30Sound(atelierLevelById(id).boss ? "event" : "unlock", muted);
  };

  const result: AnimeSessionResult = useMemo(() => ({
    districtId: ATELIER_DISTRICT_ID,
    sessionId: sessionId.current || `${ATELIER_DISTRICT_ID}:${levelId}:${today}`,
    correctIds: [...new Set(correctIds)],
    wrongIds: [...new Set(wrongIds)],
    correct,
    total: answered,
    bestCombo,
    day: today,
  }), [answered, bestCombo, correct, correctIds, levelId, today, wrongIds]);

  const finishSession = () => {
    if (finishedRef.current !== sessionId.current) {
      finishedRef.current = sessionId.current;
      const stats = { correct, total: answered, wrong: wrongCount, bestCombo, specialsUsed };
      const missions = completedAtelierMissions(level, stats);
      saveProfile({
        stars: { ...profile.stars, [levelId]: Math.max(profile.stars[levelId] ?? 0, atelierStars(correct, answered)) },
        best: { ...profile.best, [levelId]: Math.max(profile.best[levelId] ?? 0, correct) },
        plays: { ...profile.plays, [levelId]: (profile.plays[levelId] ?? 0) + 1 },
        missionsDone: [...new Set([...profile.missionsDone, ...missions])],
        lastLevel: levelId,
      });
    }
    setView("finish");
    playTop30Sound(correct > 0 ? "win" : "lose", muted);
    if (correct > 0) setBurst((b) => b + 1);
  };

  const answer = (chosen: string) => {
    if (!round || feedback) return;
    const isCorrect = chosen === round.correct;
    const shielded = !isCorrect && shield;
    setFeedback({ correct: isCorrect, chosen, shielded });
    setAnswered((n) => n + 1);
    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setCorrect((n) => n + 1);
      setCorrectIds((ids) => [...ids, round.itemId]);
      setBurst((b) => b + 1);
      const earned = atelierSpecialEarned(combo, nextCombo);
      if (earned === "mirror") setMirrorCharges((n) => Math.min(2, n + 1));
      if (earned === "sparkle") setSparkleCharges((n) => Math.min(2, n + 1));
      playTop30Sound(earned ? "specialCreate" : nextCombo >= 3 ? "comboCharge" : "match", muted);
      top30Haptic(earned ? [30, 40, 30] : 18, muted);
    } else {
      // Wrong earns nothing. A sparkle shield only protects the combo.
      setWrongCount((n) => n + 1);
      setWrongIds((ids) => [...ids, round.itemId]);
      if (shielded) setShield(false); else setCombo(0);
      playTop30Sound("invalid", muted);
      top30Haptic(60, muted);
      if (retries < 4) {
        const used = queue.map((r) => r.adjectiveId);
        const fresh = buildAtelierRetry(levelId, used, seedRef.current + retries * 7919 + answered * 131);
        if (fresh) {
          setQueue((q) => [...q, fresh]);
          setRetries((n) => n + 1);
        }
      }
    }
  };

  const nextRound = () => {
    playTop30Sound("tap", muted);
    setFeedback(null);
    setEliminated([]);
    setHintShown(false);
    setBuilt([]);
    if (index + 1 >= queue.length) finishSession();
    else setIndex((i) => i + 1);
  };

  const useMirror = () => {
    if (!round || feedback || mirrorCharges <= 0 || hintShown) return;
    setMirrorCharges((n) => n - 1);
    setSpecialsUsed((n) => n + 1);
    setHintShown(true);
    const wrongOption = round.options.find((o) => o !== round.correct && !eliminated.includes(o));
    if (wrongOption) setEliminated((e) => [...e, wrongOption]);
    playTop30Sound("mystery", muted);
  };

  const useSparkle = () => {
    if (!round || feedback || sparkleCharges <= 0 || shield) return;
    setSparkleCharges((n) => n - 1);
    setSpecialsUsed((n) => n + 1);
    setShield(true);
    playTop30Sound("special", muted);
  };

  const claimChest = () => {
    if (reward) return;
    playTop30Sound("chestReveal", muted);
    setReward(onClaim(result));
    setBurst((b) => b + 1);
  };

  const toggleMute = () => {
    setMuted((m) => { saveTop30SoundMuted(!m); return !m; });
  };

  const shellStyle = {
    height: "calc(100dvh - 150px)",
    minHeight: 470,
    maxHeight: 840,
    background: "linear-gradient(170deg,#1b0f2e,#2b123d 52%,#160a26)",
  } as const;

  const header = (title: string, onBack: () => void) => (
    <div className="flex items-center gap-2 px-3 pt-3">
      <button type="button" onClick={onBack} aria-label={pick(lang, "رجع", "Back", "Retour")}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg text-white active:scale-95">←</button>
      <div className="min-w-0 flex-1">
        <b className="block truncate text-white" lang="fr">Atelier Style · {title}</b>
        <span className="block truncate text-[11px] text-white/70">
          {pick(lang, "ورشة الوصف", "Describe the look", "Décris le look")} · ★ {totalStars}/21
        </span>
      </div>
      {view === "play" && (
        <>
          <span className="rounded-full bg-white/10 px-2 py-1 text-xs font-bold text-white">{Math.min(index + 1, queue.length)}/{queue.length}</span>
          <span className={`rounded-full px-2 py-1 text-xs font-bold ${combo >= 3 ? "bg-amber-400 text-amber-950 ga-glow" : "bg-white/10 text-white"}`}>🔥 {combo}</span>
        </>
      )}
      <button type="button" onClick={toggleMute} aria-label={muted ? "Sound on" : "Sound off"}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg active:scale-95">
        {muted ? "🔇" : "🔊"}
      </button>
    </div>
  );

  /* ---------------- level path ---------------- */
  if (view === "path") {
    const selectedUnlocked = isAtelierLevelUnlocked(profile, selectedId);
    const missions = atelierMissions(selected);
    return (
      <div className="relative mx-auto flex w-full max-w-xl flex-col overflow-hidden rounded-3xl shadow-float" style={shellStyle}>
        <style>{ATELIER_CSS}</style>
        <Confetti burst={burst} />
        {header(pick(lang, "الطريق", "Level path", "Parcours"), onExit)}
        <div className="mx-3 mt-2 rounded-2xl bg-white/10 px-3 py-2 text-white">
          <b className="text-sm">{selected.emoji} {atelierLevelTitle(selected, lang)}</b>
          <span className="ml-2 text-[11px] text-white/70" lang="fr">{selected.titleFr} · {selected.titleEn}</span>
          <p className="mt-0.5 text-[13px] leading-snug text-white/90">{atelierObjective(selected, lang)}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {missions.map((m) => {
              const done = profile.missionsDone.includes(`${selectedId}:${m.id}`);
              return (
                <span key={m.id} className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${done ? "bg-emerald-400 text-emerald-950" : "bg-white/20 text-white"}`}>
                  {done ? "✓" : m.emoji} {pick(lang, m.darija, m.english, m.francais)}
                </span>
              );
            })}
          </div>
          <p className="mt-1 text-[11px] text-white/70">
            {selected.unlockEmoji} {pick(lang, `الربح: ${selected.unlockDarija}`, `Unlock: ${selected.unlockEn}`, `Gain : ${selected.unlockFr}`)}
            {" · "}{selected.rounds} {pick(lang, "زبناء", "customers", "clients")}
            {selected.boss ? ` · 👑 ${pick(lang, "عرض مخلط", "mixed show", "défilé mélangé")}` : ""}
          </p>
          {lockedMsg && !selectedUnlocked && (
            <p className="mt-1 text-[12px] font-bold text-amber-300" aria-live="polite">
              🔒 {pick(lang, "كمل المستوى اللي قبل بنجمة وحدة على الأقل", "Finish the previous level with at least one star", "Finis le niveau d'avant avec au moins une étoile")}
            </p>
          )}
        </div>

        <div className="relative min-h-0 flex-1 overflow-y-auto px-3 py-3" aria-label={pick(lang, "طريق المستويات", "Level path", "Parcours des niveaux")}>
          <div className="absolute bottom-4 left-1/2 top-4 w-1 -translate-x-1/2 rounded bg-white/20" aria-hidden />
          <div className="relative flex flex-col gap-2.5">
            {ATELIER_LEVELS.map((l, i) => {
              const unlocked = isAtelierLevelUnlocked(profile, l.id);
              const stars = profile.stars[l.id] ?? 0;
              const isSelected = l.id === selectedId;
              return (
                <div key={l.id} className={`flex ${i % 2 ? "justify-end pr-[8%]" : "justify-start pl-[8%]"}`}>
                  <button
                    type="button"
                    onClick={() => { setSelectedId(l.id); setLockedMsg(false); playTop30Sound("tap", muted); }}
                    onDoubleClick={() => startLevel(l.id)}
                    aria-pressed={isSelected}
                    aria-label={`${l.titleFr} ${unlocked ? "" : "🔒"}`}
                    className={`ga-node flex items-center gap-2 rounded-2xl px-3 py-2 text-left active:scale-95 ${isSelected ? "ring-4 ring-amber-300" : ""}`}
                    style={{
                      background: unlocked ? `linear-gradient(135deg,${l.colors[0]},${l.colors[1]})` : "rgba(255,255,255,.14)",
                      opacity: unlocked ? 1 : 0.65,
                      minWidth: 168,
                    }}
                  >
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/90 text-xl ${l.boss ? "ga-glow" : ""}`}>
                      {unlocked ? l.emoji : "🔒"}
                    </span>
                    <span className="min-w-0">
                      <b className="block truncate text-[13px] text-white" lang="fr">{l.step}. {l.titleFr}</b>
                      <span className="block text-[11px] text-white/80">
                        {"★".repeat(stars)}{"☆".repeat(3 - stars)}
                        {(profile.best[l.id] ?? 0) > 0 ? ` · ${pick(lang, "الأحسن", "best", "record")} ${profile.best[l.id]}` : ""}
                        {stars >= 1 ? ` · ${l.unlockEmoji}` : ""}
                      </span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-center gap-1.5" aria-label={pick(lang, "القطع اللي ربحتي", "Unlocked pieces", "Pièces gagnées")}>
            {ATELIER_LEVELS.map((l) => (
              <span key={l.id} className={`flex h-9 w-9 items-center justify-center rounded-full text-lg ${(profile.stars[l.id] ?? 0) >= 1 ? "bg-amber-300" : "bg-white/10 opacity-45 grayscale"}`}>
                {l.unlockEmoji}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-[1fr_auto] gap-2 px-3 pb-3">
          <button type="button" onClick={() => startLevel(selectedId)}
            className="min-h-[52px] rounded-2xl bg-gradient-to-r from-pink-500 to-violet-600 text-base font-black text-white shadow-float active:scale-[.98]">
            ▶ {selectedUnlocked
              ? pick(lang, selected.boss ? "بدا العرض الأخير" : "بدا هاد المستوى", selected.boss ? "Start the final show" : "Play this level", selected.boss ? "Commencer le défilé" : "Jouer ce niveau")
              : pick(lang, "مسدود دابا", "Locked for now", "Fermé pour le moment")}
          </button>
          <button type="button" onClick={onNext}
            className="min-h-[52px] rounded-2xl bg-white/10 px-3 text-sm font-bold text-white active:scale-[.98]">
            {pick(lang, "لعبة أخرى", "Next game", "Autre jeu")} →
          </button>
        </div>
      </div>
    );
  }

  /* ---------------- finish / chest ---------------- */
  if (view === "finish") {
    const stars = atelierStars(correct, answered);
    const missions = atelierMissions(level);
    const nextLevel = ATELIER_LEVELS[level.step] ?? null;
    const nextUnlocked = nextLevel ? isAtelierLevelUnlocked(profile, nextLevel.id) : false;
    return (
      <div className="relative mx-auto flex w-full max-w-xl flex-col overflow-hidden rounded-3xl shadow-float" style={shellStyle}>
        <style>{ATELIER_CSS}</style>
        <Confetti burst={burst} />
        {header(level.titleFr, () => setView("path"))}
        <div className="flex min-h-0 flex-1 flex-col items-center gap-2 overflow-y-auto px-4 py-3 text-center text-white">
          <div className="w-44 shrink-0">
            <Mannequin round={queue[queue.length - 1] ?? null} transformed={correct > 0} wrong={false} boss={level.boss} seedIndex={level.step} compact />
          </div>
          <h2 className="text-xl font-black">
            {level.boss
              ? pick(lang, "ساليتي العرض الأخير", "Final show complete", "Défilé terminé")
              : pick(lang, "ساليتي المستوى", "Level complete", "Niveau terminé")} {correct > 0 ? "🎉" : ""}
          </h2>
          <p className="text-3xl tracking-[.2em] text-amber-300" aria-label={`${stars} stars`}>
            {"★".repeat(stars)}<span className="text-white/30">{"☆".repeat(3 - stars)}</span>
          </p>
          <p className="text-sm text-white/80">
            {correct}/{answered} · 🔥 {bestCombo}
            {stars >= 1 ? ` · ${level.unlockEmoji} ${pick(lang, level.unlockDarija, level.unlockEn, level.unlockFr)}` : ""}
          </p>
          {correct === 0 && (
            <p className="text-sm font-bold text-amber-300">
              {pick(lang, "الأجوبة الغلاطة ما كتربح والو. عاود وحاول بالمراية.", "Wrong answers earn nothing. Replay and use the mirror.", "Les erreurs ne rapportent rien. Rejoue avec le miroir.")}
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-1.5">
            {missions.map((m) => {
              const done = profile.missionsDone.includes(`${levelId}:${m.id}`);
              return (
                <span key={m.id} className={`rounded-full px-2 py-1 text-[11px] font-semibold ${done ? "bg-emerald-400 text-emerald-950" : "bg-white/10 text-white/75"}`}>
                  {done ? "✓" : m.emoji} {pick(lang, m.darija, m.english, m.francais)}
                </span>
              );
            })}
          </div>
          {!reward ? (
            <button type="button" onClick={claimChest} aria-label={pick(lang, "افتح الصندوق", "Open the chest", "Ouvre le coffre")}
              className="ga-chest mt-1 flex min-h-[64px] w-full max-w-xs items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-amber-300 to-orange-500 text-lg font-black text-amber-950 active:scale-[.98]">
              <span className="text-3xl" aria-hidden>🎁</span>
              {pick(lang, "افتح الصندوق", "Open the chest", "Ouvre le coffre")}
            </button>
          ) : (
            <div className="grid w-full max-w-xs grid-cols-4 gap-2" aria-live="polite">
              <span className="rounded-2xl bg-white/10 px-1 py-2"><b className="block">+{reward.xp}</b><small>XP</small></span>
              <span className="rounded-2xl bg-white/10 px-1 py-2"><b className="block">+{reward.coins}</b><small>{pick(lang, "عملات", "coins", "pièces")}</small></span>
              <span className="rounded-2xl bg-white/10 px-1 py-2"><b className="block text-amber-300">{"★".repeat(reward.stars) || "☆"}</b><small>{pick(lang, "نجوم", "stars", "étoiles")}</small></span>
              <span className="rounded-2xl bg-white/10 px-1 py-2"><b className="block">+{reward.keys}</b><small>🔑</small></span>
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 px-3 pb-3">
          {nextLevel && nextUnlocked ? (
            <button type="button" onClick={() => startLevel(nextLevel.id)}
              className="min-h-[50px] rounded-2xl bg-gradient-to-r from-pink-500 to-violet-600 font-black text-white active:scale-[.98]">
              ▶ {nextLevel.boss ? pick(lang, "العرض الأخير", "Boss show", "Défilé boss") : pick(lang, "المستوى الجاي", "Next level", "Niveau suivant")}
            </button>
          ) : (
            <button type="button" onClick={() => startLevel(levelId)}
              className="min-h-[50px] rounded-2xl bg-gradient-to-r from-pink-500 to-violet-600 font-black text-white active:scale-[.98]">
              ⟳ {pick(lang, "عاود اللعب", "Replay", "Rejouer")}
            </button>
          )}
          <button type="button" onClick={onNext} className="min-h-[50px] rounded-2xl bg-white/10 font-bold text-white active:scale-[.98]">
            {pick(lang, "لعبة أخرى", "Next game", "Autre jeu")} →
          </button>
          <button type="button" onClick={() => setView("path")} className="min-h-[44px] rounded-2xl bg-white/10 text-sm font-bold text-white active:scale-[.98]">
            🗺️ {pick(lang, "الطريق", "Level path", "Parcours")}
          </button>
          <button type="button" onClick={onExit} className="min-h-[44px] rounded-2xl bg-white/10 text-sm font-bold text-white active:scale-[.98]">
            {pick(lang, "رجع للمدينة", "Back to city", "Retour à la ville")}
          </button>
        </div>
      </div>
    );
  }

  /* ---------------- play ---------------- */
  if (!round) {
    return (
      <div className="relative mx-auto flex w-full max-w-xl flex-col overflow-hidden rounded-3xl" style={shellStyle}>
        <style>{ATELIER_CSS}</style>
        {header(level.titleFr, () => setView("path"))}
        <div className="flex flex-1 items-center justify-center px-6 text-center text-white">
          <button type="button" onClick={() => startLevel(levelId)} className="rounded-2xl bg-pink-500 px-5 py-3 font-black">
            ▶ {pick(lang, "بدا", "Play", "Jouer")}
          </button>
        </div>
      </div>
    );
  }

  const kindLabel = KIND_LABEL[round.kind];
  const builtPhrase = built.map((i) => round.tiles[i]).join(" ");
  const mirrorTile = round.kind === "build" && hintShown
    ? round.correct.split(" ")[built.length]
    : null;

  return (
    <div className="relative mx-auto flex w-full max-w-xl flex-col overflow-hidden rounded-3xl shadow-float" style={shellStyle}>
      <style>{ATELIER_CSS}</style>
      <Confetti burst={burst} />
      {header(level.titleFr, () => setView("path"))}

      {/* objective + progress */}
      <div className="px-3 pt-1.5">
        <div className="h-2 overflow-hidden rounded-full bg-white/20" aria-hidden>
          <div className="h-full rounded-full bg-gradient-to-r from-pink-400 to-amber-300 transition-all duration-500"
            style={{ width: `${Math.min(100, (answered / Math.max(1, queue.length)) * 100)}%` }} />
        </div>
        <p className="mt-1 truncate text-[11px] text-white/75">
          🎯 {atelierObjective(level, lang)}
          {shield ? ` · ✨ ${pick(lang, "اللمعة حامية السلسلة", "sparkle shield on", "éclat protecteur actif")}` : ""}
        </p>
      </div>

      {/* customer + mannequin transformation */}
      <div className="grid grid-cols-[118px_1fr] gap-2 px-3 pt-1.5">
        <Mannequin round={round} transformed={!!feedback?.correct} wrong={!!feedback && !feedback.correct} boss={level.boss} seedIndex={index + level.step} compact />
        <div className="relative min-w-0 rounded-2xl bg-amber-50 px-3 py-2 text-slate-900">
          <span className="absolute -left-1.5 top-8 h-3 w-3 rotate-45 bg-amber-50" aria-hidden />
          <div className="flex items-center justify-between gap-2">
            <b className="truncate text-[13px]">{round.customer}</b>
            <span className="shrink-0 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-black text-violet-800">
              {pick(lang, kindLabel[0], kindLabel[1], kindLabel[2])}
            </span>
          </div>
          <p className="mt-0.5 text-[16px] font-bold leading-snug" lang="fr">{round.promptFr}</p>
          <p className="mt-1 text-[13px] leading-snug text-slate-700">
            {atelierMeaning(round, lang)}
            {lang !== "english" && <small className="block text-[11px] text-slate-500">{round.meaningEn}</small>}
            {lang === "english" && <small className="block text-[11px] text-slate-500">{darijaAr(round.meaningDarija)}</small>}
          </p>
        </div>
      </div>

      {/* combo specials */}
      <div className="flex items-center gap-2 px-3 pt-2">
        <button type="button" onClick={useMirror} disabled={mirrorCharges <= 0 || !!feedback || hintShown}
          className="min-h-[44px] flex-1 rounded-xl bg-cyan-400/90 px-2 text-[12px] font-black text-cyan-950 disabled:opacity-40 active:scale-[.98]">
          🪞 {pick(lang, "المراية", "Mirror hint", "Miroir")} ×{mirrorCharges}
          <small className="block text-[10px] font-semibold">{pick(lang, "سلسلة 3 كتربحها", "earn at combo 3", "combo 3")}</small>
        </button>
        <button type="button" onClick={useSparkle} disabled={sparkleCharges <= 0 || !!feedback || shield}
          className="min-h-[44px] flex-1 rounded-xl bg-amber-300 px-2 text-[12px] font-black text-amber-950 disabled:opacity-40 active:scale-[.98]">
          ✨ {pick(lang, "لمعة زايدة", "Extra sparkle", "Éclat extra")} ×{sparkleCharges}
          <small className="block text-[10px] font-semibold">{pick(lang, "كتحمي السلسلة · سلسلة 5", "protects combo · combo 5", "protège le combo · combo 5")}</small>
        </button>
        <span className="shrink-0 rounded-xl bg-white/10 px-2 py-2 text-center text-[11px] font-bold text-white">
          ✓ {correct}<small className="block text-white/60">{pick(lang, "صحاح", "correct", "bonnes")}</small>
        </span>
      </div>
      {hintShown && !feedback && (
        <p className="mx-3 mt-1.5 rounded-xl bg-cyan-950/70 px-3 py-1.5 text-[12px] leading-snug text-cyan-100" aria-live="polite">
          🪞 {atelierHint(round, lang)}
          {lang !== "english" && <small className="block text-[10px] text-cyan-200/70">{round.hintEn}</small>}
        </p>
      )}

      {/* answers / feedback — swaps in place so the phone never scrolls */}
      <div className="flex min-h-0 flex-1 flex-col justify-end px-3 pb-3 pt-2">
        {feedback ? (
          <div className={`ga-pop rounded-3xl px-4 py-3 text-white ${feedback.correct ? "bg-emerald-600" : "bg-rose-700"}`} aria-live="polite">
            <b className="text-[15px]">
              {feedback.correct
                ? pick(lang, "صحيح، اللوك تبدل", "Correct — look transformed", "Correct, le look a changé")
                : pick(lang, "ماشي هادي، شوف الصحيحة", "Not that one — here is the right form", "Pas celle-ci, voici la bonne forme")}
              {feedback.shielded ? ` ✨ ${pick(lang, "اللمعة حمات السلسلة", "sparkle saved your combo", "l'éclat a sauvé ton combo")}` : ""}
            </b>
            <p className="mt-1 text-[19px] font-black leading-snug" lang="fr">{round.phraseFr}</p>
            <p className="mt-0.5 text-[13px] leading-snug text-white/90">
              {atelierHint(round, lang)}
              <small className="block text-[11px] text-white/70">{round.meaningEn}</small>
            </p>
            {!feedback.correct && (
              <p className="mt-0.5 text-[12px] font-semibold text-white/90">
                {pick(lang, "هاد الجواب ما ربح والو، وغادي يجي زبون جديد من بعد", "That answer earned nothing — a fresh customer comes later", "Cette réponse ne rapporte rien — un nouveau client viendra")}
              </p>
            )}
            <button type="button" onClick={nextRound}
              className="mt-2 min-h-[50px] w-full rounded-2xl bg-amber-50 text-base font-black text-slate-900 active:scale-[.98]">
              {index + 1 >= queue.length
                ? pick(lang, "شوف الصندوق", "See the chest", "Voir le coffre")
                : pick(lang, "الزبون الجاي", "Next customer", "Client suivant")} ▶
            </button>
          </div>
        ) : round.kind === "build" ? (
          <div>
            <div className="flex min-h-[52px] flex-wrap items-center gap-1.5 rounded-2xl border-2 border-dashed border-white/40 bg-white/10 px-2 py-2" aria-live="polite">
              {built.length === 0 ? (
                <span className="text-[12px] text-white/60">{pick(lang, "قيس الكلمات بالترتيب", "Tap the words in order", "Touche les mots dans l'ordre")}</span>
              ) : built.map((tileIndex, pos) => (
                <button key={`${tileIndex}-${pos}`} type="button" lang="fr"
                  onClick={() => { setBuilt((b) => b.filter((_, i) => i !== pos)); playTop30Sound("tap", muted); }}
                  className="rounded-xl bg-amber-50 px-2.5 py-1.5 text-[15px] font-black text-slate-900 active:scale-95">
                  {round.tiles[tileIndex]}
                </button>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {round.tiles.map((tile, i) => {
                const used = built.includes(i);
                const isMirrorNext = mirrorTile === tile && !used;
                return (
                  <button key={`${tile}-${i}`} type="button" lang="fr" disabled={used}
                    onClick={() => { setBuilt((b) => [...b, i]); playTop30Sound("pop", muted); }}
                    className={`min-h-[46px] rounded-xl px-3 text-[15px] font-bold active:scale-95 disabled:opacity-25 ${isMirrorNext ? "bg-cyan-300 text-cyan-950 ring-4 ring-cyan-100" : "bg-white/20 text-white"}`}>
                    {tile}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 grid grid-cols-[auto_1fr] gap-2">
              <button type="button" disabled={built.length === 0} onClick={() => setBuilt([])}
                className="min-h-[50px] rounded-2xl bg-white/10 px-4 font-bold text-white disabled:opacity-40 active:scale-[.98]">
                {pick(lang, "خوّي", "Clear", "Vider")}
              </button>
              <button type="button" disabled={built.length !== round.tiles.length}
                onClick={() => answer(builtPhrase)}
                className="min-h-[50px] rounded-2xl bg-gradient-to-r from-pink-500 to-violet-600 font-black text-white disabled:opacity-40 active:scale-[.98]">
                👗 {pick(lang, "جرّب اللوك", "Try the look", "Essaie le look")}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {round.options.map((option) => {
              const isEliminated = eliminated.includes(option);
              return (
                <button key={option} type="button" lang="fr" disabled={isEliminated}
                  onClick={() => answer(option)}
                  className={`min-h-[58px] rounded-2xl px-2 py-2 text-[15px] font-black leading-tight active:scale-[.97] ${isEliminated ? "bg-white/10 text-white/40 line-through" : "bg-amber-50 text-slate-900 shadow-float"}`}>
                  {isEliminated ? "🪞 " : ""}{option}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export const AtelierStyleGame = GameAtelier;
export default GameAtelier;

const ATELIER_CSS = `
@keyframes ga-pop-k { 0%{transform:scale(.86)} 55%{transform:scale(1.06)} 100%{transform:scale(1)} }
@keyframes ga-shake-k { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-5px)} 75%{transform:translateX(5px)} }
@keyframes ga-float-k { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
@keyframes ga-idle-k { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-3px)} }
@keyframes ga-sparkle-k { 0%{opacity:0;transform:scale(.4) rotate(0deg)} 45%{opacity:1} 100%{opacity:0;transform:scale(1.35) rotate(50deg) translateY(-14px)} }
@keyframes ga-confetti-k { 0%{transform:translateY(-12px) rotate(0deg);opacity:1} 100%{transform:translateY(520px) rotate(560deg);opacity:0} }
@keyframes ga-glow-k { 0%,100%{box-shadow:0 0 0 0 rgba(255,214,10,.0)} 50%{box-shadow:0 0 18px 3px rgba(255,214,10,.65)} }
@keyframes ga-chest-k { 0%,100%{transform:scale(1)} 50%{transform:scale(1.035)} }
.ga-pop{animation:ga-pop-k .45s cubic-bezier(.2,1.6,.4,1)}
.ga-shake{animation:ga-shake-k .32s ease-in-out}
.ga-float{animation:ga-float-k 2.6s ease-in-out infinite}
.ga-idle{animation:ga-idle-k 3s ease-in-out infinite}
.ga-sparkle{animation:ga-sparkle-k 1.15s ease-out forwards}
.ga-confetti{animation:ga-confetti-k 1.5s ease-in forwards}
.ga-glow{animation:ga-glow-k 1.4s ease-in-out infinite}
.ga-chest{animation:ga-chest-k 1.6s ease-in-out infinite}
.ga-node{transition:transform .18s ease, box-shadow .18s ease}
@media (prefers-reduced-motion: reduce){
  .ga-pop,.ga-shake,.ga-float,.ga-idle,.ga-sparkle,.ga-confetti,.ga-glow,.ga-chest{animation:none}
}
`;
