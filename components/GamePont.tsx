"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { darijaAr, pick } from "../lib/i18n";
import type { AnimeReward, AnimeSessionResult } from "../lib/anime-city";
import { loadTop30SoundMuted, playTop30Sound, saveTop30SoundMuted, top30Haptic } from "../lib/top30-sound";
import {
  PONT_COMBO_FOR_CHARGE, PONT_LEVELS, PONT_MAX_INTEGRITY, PONT_MISSIONS,
  PONT_PROGRESS_KEY, applyPontRun, buildPontResult, buildPontSession,
  emptyPontProgress, mergePontProgress, pontLevel, pontMissionsDone,
  pontTotalStars,
  type PontProgress, type PontRound, type PontStats,
} from "../lib/game-pont";

/**
 * Grammar Pont Néon (district "pont") — full bridge-building game.
 * Correct grammar blocks build the bridge and the fox crosses; a wrong
 * block cracks it and the retry is always a fresh item. Combo charges
 * specials (repair / hint / extra block), missions run during play,
 * the last level is a mixed boss, and the chest claims through onClaim.
 * Objective checking only: no speaking, typing, self-grading or TTS.
 */

type Screen = "path" | "play" | "reward";

function loadProgress(): PontProgress {
  try {
    const raw = window.localStorage.getItem(PONT_PROGRESS_KEY);
    return raw ? mergePontProgress(JSON.parse(raw)) : { ...emptyPontProgress };
  } catch {
    return { ...emptyPontProgress };
  }
}

export function GamePontGame({ lang, today, onExit, onNext, onClaim }: {
  lang: HelpLang;
  today: string;
  onExit: () => void;
  onNext: () => void;
  onClaim: (result: AnimeSessionResult) => AnimeReward;
}) {
  const [screen, setScreen] = useState<Screen>("path");
  const [progress, setProgress] = useState<PontProgress>(emptyPontProgress);
  const [muted, setMuted] = useState(false);
  const [levelId, setLevelId] = useState(PONT_LEVELS[0].id);
  const [queue, setQueue] = useState<PontRound[]>([]);
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState(0);
  const [placedWords, setPlacedWords] = useState<string[]>([]);
  const [integrity, setIntegrity] = useState(PONT_MAX_INTEGRITY);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [charges, setCharges] = useState(0);
  const [specialsUsed, setSpecialsUsed] = useState(0);
  const [correctIds, setCorrectIds] = useState<string[]>([]);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ correct: boolean; chosen: string } | null>(null);
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [burst, setBurst] = useState(0);
  const [result, setResult] = useState<AnimeSessionResult | null>(null);
  const [finalStats, setFinalStats] = useState<PontStats | null>(null);
  const [reward, setReward] = useState<AnimeReward | null>(null);
  const sessionId = useRef("");
  const claimedRef = useRef<string | null>(null);

  useEffect(() => {
    setProgress(loadProgress());
    setMuted(loadTop30SoundMuted());
  }, []);

  const level = pontLevel(levelId);
  const levelIndex = PONT_LEVELS.findIndex((l) => l.id === levelId);
  const round = queue[index];
  const helpDir = lang === "darija" ? "rtl" : "ltr";

  const saveProgress = useCallback((next: PontProgress) => {
    setProgress(next);
    try {
      window.localStorage.setItem(PONT_PROGRESS_KEY, JSON.stringify(next));
    } catch { /* local only */ }
  }, []);

  const toggleMuted = () => {
    setMuted((m) => {
      saveTop30SoundMuted(!m);
      return !m;
    });
  };

  const startLevel = useCallback((id: string) => {
    const seed = Date.now() + Math.floor(Math.random() * 100000);
    sessionId.current = `pont:${id}:${seed}`;
    claimedRef.current = null;
    setLevelId(id);
    setQueue(buildPontSession(id, { seed }));
    setIndex(0);
    setPlaced(0);
    setPlacedWords([]);
    setIntegrity(PONT_MAX_INTEGRITY);
    setCombo(0);
    setBestCombo(0);
    setCharges(0);
    setSpecialsUsed(0);
    setCorrectIds([]);
    setWrongIds([]);
    setFeedback(null);
    setEliminated([]);
    setResult(null);
    setFinalStats(null);
    setReward(null);
    setScreen("play");
    playTop30Sound("tap", muted);
  }, [muted]);

  const finish = useCallback((cleared: boolean, finalIntegrity: number, specialsOverride?: number) => {
    const stats: PontStats = {
      correct: correctIds.length,
      wrong: wrongIds.length,
      bestCombo,
      specialsUsed: specialsOverride ?? specialsUsed,
      integrityLeft: finalIntegrity,
      cleared,
    };
    setFinalStats(stats);
    setResult(buildPontResult({
      levelId, sessionId: sessionId.current, correctIds, wrongIds, bestCombo, day: today,
    }));
    saveProgress(applyPontRun(loadProgress(), {
      levelId, correct: correctIds.length, total: correctIds.length + wrongIds.length, cleared,
    }));
    setScreen("reward");
    playTop30Sound(cleared ? "win" : "lose", muted);
    if (cleared) top30Haptic([30, 40, 30], muted);
  }, [bestCombo, correctIds, levelId, muted, saveProgress, specialsUsed, today, wrongIds]);

  const answer = (choice: string) => {
    if (!round || feedback || eliminated.includes(choice)) return;
    const isCorrect = choice === round.correct;
    setFeedback({ correct: isCorrect, chosen: choice });
    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      if (nextCombo % PONT_COMBO_FOR_CHARGE === 0) setCharges((c) => c + 1);
      setPlaced((p) => p + 1);
      setPlacedWords((w) => [...w, round.correct]);
      setCorrectIds((ids) => [...ids, round.id]);
      setBurst((b) => b + 1);
      playTop30Sound(nextCombo % PONT_COMBO_FOR_CHARGE === 0 ? "comboCharge" : "pop", muted);
      top30Haptic(15, muted);
    } else {
      setCombo(0);
      setIntegrity((i) => Math.max(0, i - 1));
      setWrongIds((ids) => [...ids, round.id]);
      playTop30Sound("invalid", muted);
      top30Haptic([40, 30, 40], muted);
    }
  };

  const next = () => {
    if (!feedback) return;
    playTop30Sound("tap", muted);
    if (placed >= level.target && integrity > 0) return finish(true, integrity);
    if (integrity <= 0) return finish(false, integrity);
    if (index + 1 >= queue.length) return finish(placed >= level.target, integrity);
    setFeedback(null);
    setEliminated([]);
    setIndex((i) => i + 1);
  };

  const spendSpecial = (kind: "repair" | "hint" | "extra") => {
    if (charges <= 0 || feedback || !round) return;
    if (kind === "repair" && integrity >= PONT_MAX_INTEGRITY) return;
    if (kind === "hint" && eliminated.length > 0) return;
    setCharges((c) => c - 1);
    setSpecialsUsed((s) => s + 1);
    playTop30Sound("special", muted);
    if (kind === "repair") setIntegrity((i) => Math.min(PONT_MAX_INTEGRITY, i + 1));
    if (kind === "hint") {
      setEliminated(round.choices.filter((c) => c !== round.correct).slice(0, 2));
    }
    if (kind === "extra") {
      const nextPlaced = placed + 1;
      setPlaced(nextPlaced);
      setPlacedWords((w) => [...w, "★"]);
      setBurst((b) => b + 1);
      if (nextPlaced >= level.target) finish(integrity > 0, integrity, specialsUsed + 1);
    }
  };

  const claim = () => {
    if (!result || reward || claimedRef.current === result.sessionId) return;
    claimedRef.current = result.sessionId;
    playTop30Sound("chestReveal", muted);
    setReward(onClaim(result));
  };

  const liveStats: PontStats = useMemo(() => ({
    correct: correctIds.length,
    wrong: wrongIds.length,
    bestCombo,
    specialsUsed,
    integrityLeft: integrity,
    cleared: placed >= level.target && integrity > 0,
  }), [bestCombo, correctIds.length, integrity, level.target, placed, specialsUsed, wrongIds.length]);
  const missionsDone = pontMissionsDone(liveStats);

  const header = (
    <div className="pont-head">
      <button type="button" className="pont-icon-btn" onClick={screen === "play" ? () => setScreen("path") : onExit}
        aria-label={pick(lang, "رجع", "Back", "Retour")}>←</button>
      <div className="min-w-0 flex-1">
        <b className="pont-title" dir="ltr">🌉 Pont Néon</b>
        <div className="pont-sub" dir={helpDir}>
          {pick(lang, "قنطرة القواعد", "Grammar bridge", "Le pont de grammaire")} · ★ {pontTotalStars(progress)}
        </div>
      </div>
      <button type="button" className="pont-icon-btn" onClick={toggleMuted} aria-label="Son">
        {muted ? "🔇" : "🔊"}
      </button>
    </div>
  );

  return (
    <div className="pont-game" aria-label="Pont Néon — grammaire">
      <style>{PONT_CSS}</style>
      {header}

      {screen === "path" && (
        <div className="pont-path">
          <p className="pont-how" dir={helpDir}>
            {pick(lang,
              "كل جواب صحيح كيحط بلوك في القنطرة. الغلط كيشققها وكيجيك مثال جديد. سلسلة ديال ثلاثة كتعطيك قوة خاصة.",
              "Each correct answer places a bridge block. A wrong one cracks it and a fresh item comes. A combo of 3 charges a special.",
              "Chaque bonne réponse pose un bloc. Une erreur fissure le pont et un nouvel exemple arrive. Un combo de 3 charge un pouvoir.")}
          </p>
          <div className="pont-nodes">
            {PONT_LEVELS.map((l, i) => {
              const locked = i > progress.unlocked;
              const stars = progress.stars[l.id] ?? 0;
              return (
                <button key={l.id} type="button" disabled={locked}
                  className={`pont-node ${l.boss ? "pont-node-boss" : ""} ${locked ? "pont-node-locked" : ""}`}
                  style={{ marginInlineStart: `${(i % 3) * 18}%`, borderColor: l.color }}
                  onClick={() => startLevel(l.id)}>
                  <span className="pont-node-badge" style={{ background: l.color }}>
                    {locked ? "🔒" : l.boss ? "👑" : i + 1}
                  </span>
                  <span className="min-w-0 flex-1 text-start">
                    <b dir="ltr">{l.titleFr}</b>
                    <small dir={helpDir}>{pick(lang, l.missionDarija, l.missionEn, l.missionFr)}</small>
                  </span>
                  <span className="pont-node-stars" aria-label={`${stars}/3`}>
                    {"★".repeat(stars)}{"☆".repeat(3 - stars)}
                  </span>
                </button>
              );
            })}
          </div>
          <button type="button" className="pont-chip-btn" onClick={onNext}>
            {pick(lang, "الحي اللي جاي", "Next district", "Quartier suivant")} ▶
          </button>
        </div>
      )}

      {screen === "play" && round && (
        <div className="pont-play">
          <div className="pont-hud" dir="ltr">
            <span aria-label="integrity">{"💙".repeat(integrity)}{"🖤".repeat(PONT_MAX_INTEGRITY - integrity)}</span>
            <span>🧱 {placed}/{level.target}</span>
            <span className={combo >= 2 ? "pont-combo-hot" : ""}>🔥 {combo}</span>
            <span>⚡ {charges}</span>
            {level.boss && <span>👑 BOSS</span>}
          </div>

          <div className={`pont-scene ${feedback && !feedback.correct ? "pont-scene-crack" : ""}`}
            style={{ ["--pont-color" as string]: level.color }}>
            <div className="pont-skyline" aria-hidden>
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} style={{ height: `${26 + ((i * 37) % 44)}%` }} />
              ))}
            </div>
            <div className="pont-fox" aria-hidden
              style={{ left: `calc(${4 + (placed / level.target) * 86}% - 14px)` }}>🦊</div>
            {burst > 0 && feedback?.correct && (
              <div key={burst} className="pont-sparks" aria-hidden>
                {Array.from({ length: 8 }, (_, i) => (
                  <span key={i} style={{ left: `${8 + (placed / level.target) * 84}%`, animationDelay: `${i * 40}ms` }} />
                ))}
              </div>
            )}
            <div className="pont-deck" aria-hidden>
              {Array.from({ length: level.target }, (_, i) => (
                <span key={i} className={i < placed ? "pont-block pont-block-on" : "pont-block"}>
                  {placedWords[i] ?? ""}
                </span>
              ))}
            </div>
            <div className="pont-river" aria-hidden />
            {feedback && !feedback.correct && <div className="pont-crack" aria-hidden>⚡</div>}
          </div>

          <div className="pont-missions" dir={helpDir}>
            {PONT_MISSIONS.map((m) => (
              <span key={m.id} className={missionsDone.includes(m.id) ? "pont-mission pont-mission-done" : "pont-mission"}>
                {missionsDone.includes(m.id) ? "✓ " : "○ "}
                {pick(lang, m.labelDarija, m.labelEn, m.labelFr)}
              </span>
            ))}
          </div>

          <div className="pont-card">
            <small className="pont-context" dir="ltr">{round.contextFr} · {level.titleFr}</small>
            <p className="pont-sentence" dir="ltr">
              {feedback?.correct ? round.fullFr : (
                <>
                  {round.before}{round.before && !round.before.endsWith("'") ? " " : ""}
                  <span className="pont-blank">{feedback ? round.correct : "___"}</span>
                  {round.after.startsWith(",") || round.after.startsWith(".") ? round.after : ` ${round.after}`}
                </>
              )}
            </p>
            {!feedback && (
              <p className="pont-ask" dir={helpDir}>
                {pick(lang, "شنو هو البلوك الصحيح؟", "Which block fits?", "Quel bloc va ici ?")}
              </p>
            )}
            {feedback && (
              <div className="pont-feedback" aria-live="polite">
                <b dir={helpDir}>
                  {feedback.correct
                    ? pick(lang, "صحيح! البلوك تحط.", "Correct! Block placed.", "Correct ! Bloc posé.")
                    : pick(lang, "تشققات القنطرة! شوف علاش، ومن بعد مثال جديد.", "Crack! See why, then a fresh item.", "Fissure ! Regarde pourquoi, puis un nouvel exemple.")}
                </b>
                <p dir={helpDir}>{pick(lang, darijaAr(round.whyDarija), round.whyEn, level.ruleFr)}</p>
                {lang !== "english" && <p className="pont-why-en" dir="ltr">{round.whyEn}</p>}
              </div>
            )}
          </div>

          {!feedback ? (
            <>
              <div className="pont-choices" dir="ltr">
                {round.choices.map((choice) => (
                  <button key={choice} type="button" disabled={eliminated.includes(choice)}
                    className={`pont-choice ${eliminated.includes(choice) ? "pont-choice-out" : ""}`}
                    onClick={() => answer(choice)}>
                    {choice}
                  </button>
                ))}
              </div>
              <div className="pont-specials" dir={helpDir}>
                <button type="button" disabled={charges <= 0 || integrity >= PONT_MAX_INTEGRITY}
                  onClick={() => spendSpecial("repair")}>
                  🛠️ {pick(lang, "صلّح", "Repair", "Réparer")}
                </button>
                <button type="button" disabled={charges <= 0 || eliminated.length > 0}
                  onClick={() => spendSpecial("hint")}>
                  💡 {pick(lang, "تلميح", "Hint", "Indice")}
                </button>
                <button type="button" disabled={charges <= 0}
                  onClick={() => spendSpecial("extra")}>
                  🧱 {pick(lang, "بلوك زايد", "Extra block", "Bloc bonus")}
                </button>
              </div>
            </>
          ) : (
            <button type="button" className="pont-primary" onClick={next}>
              {placed >= level.target || integrity <= 0
                ? pick(lang, "شوف الصندوق", "To the chest", "Vers le coffre")
                : pick(lang, "البلوك اللي جاي", "Next block", "Bloc suivant")} ▶
            </button>
          )}
        </div>
      )}

      {screen === "reward" && result && finalStats && (
        <div className="pont-reward">
          <div className="pont-reward-fox" aria-hidden>{finalStats.cleared ? "🦊🎉" : "🦊💧"}</div>
          <h2 dir={helpDir}>
            {finalStats.cleared
              ? pick(lang, "عبرتي القنطرة!", "You crossed the bridge!", "Tu as traversé le pont !")
              : pick(lang, "طاحت القنطرة… عاود المحاولة", "The bridge fell… try again", "Le pont est tombé… réessaie")}
          </h2>
          <p dir="ltr">{result.correct}/{result.total} · 🔥 {result.bestCombo} · 🧱 {placed}/{level.target}</p>
          <div className="pont-missions" dir={helpDir}>
            {PONT_MISSIONS.map((m) => (
              <span key={m.id} className={pontMissionsDone(finalStats).includes(m.id) ? "pont-mission pont-mission-done" : "pont-mission"}>
                {pontMissionsDone(finalStats).includes(m.id) ? "✓ " : "○ "}
                {pick(lang, m.labelDarija, m.labelEn, m.labelFr)}
              </span>
            ))}
          </div>
          {!reward ? (
            <button type="button" className="pont-chest" onClick={claim}
              aria-label={pick(lang, "افتح الصندوق", "Open the chest", "Ouvre le coffre")}>
              <span aria-hidden>🎁</span>
              <b dir={helpDir}>{pick(lang, "افتح الصندوق", "Open the chest", "Ouvre le coffre")}</b>
            </button>
          ) : (
            <div className="pont-reward-grid" aria-live="polite" dir="ltr">
              <span><b>+{reward.xp}</b> XP</span>
              <span><b>+{reward.coins}</b> 🪙</span>
              <span><b>{"★".repeat(reward.stars) || "☆"}</b></span>
              {reward.keys > 0 && <span><b>+{reward.keys}</b> 🔑</span>}
            </div>
          )}
          <div className="pont-reward-actions">
            {finalStats.cleared && levelIndex + 1 < PONT_LEVELS.length && (
              <button type="button" className="pont-primary"
                onClick={() => startLevel(PONT_LEVELS[levelIndex + 1].id)}>
                ▶ <span dir="ltr">{PONT_LEVELS[levelIndex + 1].titleFr}</span>
              </button>
            )}
            <button type="button" className="pont-chip-btn" onClick={() => startLevel(levelId)}>
              {pick(lang, "عاود اللعب", "Replay", "Rejouer")}
            </button>
            <button type="button" className="pont-chip-btn" onClick={() => setScreen("path")}>
              {pick(lang, "خريطة المستويات", "Level map", "Carte des niveaux")}
            </button>
            <button type="button" className="pont-chip-btn" onClick={onNext}>
              {pick(lang, "الحي اللي جاي", "Next district", "Quartier suivant")} ▶
            </button>
            <button type="button" className="pont-chip-btn" onClick={onExit}>
              {pick(lang, "رجع للمدينة", "Back to city", "Retour à la ville")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export const GamePont = GamePontGame;

const PONT_CSS = `
.pont-game{display:flex;flex-direction:column;height:calc(100dvh - 168px);min-height:440px;overflow:hidden;border-radius:20px;padding:10px;background:linear-gradient(180deg,#111133,#0b0620);color:#f4f6ff}
.pont-head{display:flex;align-items:center;gap:8px;padding:2px 2px 8px}
.pont-icon-btn{width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.1);font-size:18px;flex:none}
.pont-title{font-size:19px}
.pont-sub{font-size:12px;opacity:.75}
.pont-path{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding-bottom:6px}
.pont-how{font-size:14px;line-height:1.55;background:rgba(255,255,255,.07);border-radius:14px;padding:10px 12px}
.pont-nodes{display:flex;flex-direction:column;gap:9px}
.pont-node{display:flex;align-items:center;gap:10px;width:min(88%,430px);text-align:start;background:rgba(255,255,255,.08);border:2px solid;border-radius:16px;padding:10px 12px;color:inherit}
.pont-node small{display:block;font-size:12px;opacity:.75;margin-top:2px}
.pont-node-boss{background:linear-gradient(90deg,rgba(230,57,70,.35),rgba(255,209,102,.2))}
.pont-node-locked{opacity:.45}
.pont-node-badge{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:#10102a;flex:none}
.pont-node-stars{color:#ffd166;letter-spacing:2px;flex:none}
.pont-play{flex:1;display:flex;flex-direction:column;gap:8px;min-height:0}
.pont-hud{display:flex;justify-content:space-between;gap:6px;font-weight:700;font-size:15px;padding:0 2px}
.pont-combo-hot{color:#ffb347;animation:pont-pulse .5s ease-in-out infinite alternate}
.pont-scene{position:relative;height:118px;flex:none;border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#1b1b4d 0%,#27306e 58%,#123a5e 59%,#0a2a4a 100%)}
.pont-scene-crack{animation:pont-shake .45s ease-in-out}
.pont-skyline{position:absolute;inset:auto 0 34px 0;height:74px;display:flex;align-items:flex-end;gap:3px;padding:0 6px;opacity:.55}
.pont-skyline span{flex:1;background:#0d0d2b;border-top:2px solid var(--pont-color);border-radius:3px 3px 0 0}
.pont-fox{position:absolute;bottom:44px;font-size:27px;transition:left .55s ease;animation:pont-bob 1.1s ease-in-out infinite alternate;z-index:3}
.pont-deck{position:absolute;left:3%;right:3%;bottom:30px;display:flex;gap:3px;z-index:2}
.pont-block{flex:1;height:17px;border:2px dashed rgba(255,255,255,.35);border-radius:5px;font-size:10px;font-weight:800;display:grid;place-items:center;color:#10102a;overflow:hidden;white-space:nowrap}
.pont-block-on{background:var(--pont-color);border-style:solid;border-color:rgba(255,255,255,.7);animation:pont-drop .35s ease-out;box-shadow:0 0 10px var(--pont-color)}
.pont-river{position:absolute;left:0;right:0;bottom:0;height:27px;background:repeating-linear-gradient(90deg,rgba(76,201,240,.35) 0 22px,rgba(67,97,238,.35) 22px 44px);animation:pont-flow 1.6s linear infinite}
.pont-crack{position:absolute;inset:0;display:grid;place-items:center;font-size:52px;z-index:4;animation:pont-crack-pop .45s ease-out}
.pont-sparks span{position:absolute;bottom:52px;width:7px;height:7px;border-radius:50%;background:#ffd166;animation:pont-spark .7s ease-out forwards}
.pont-missions{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}
.pont-mission{font-size:11.5px;background:rgba(255,255,255,.08);border-radius:999px;padding:3px 9px;opacity:.8}
.pont-mission-done{background:rgba(6,214,160,.3);opacity:1;font-weight:700}
.pont-card{background:rgba(255,255,255,.08);border-radius:16px;padding:10px 13px;flex:none}
.pont-context{font-size:11.5px;opacity:.7;letter-spacing:.02em}
.pont-sentence{font-size:clamp(18px,5.4vw,24px);font-weight:700;line-height:1.35;margin-top:3px}
.pont-blank{color:#4cc9f0;border-bottom:3px solid #4cc9f0;padding:0 6px}
.pont-ask{font-size:13.5px;opacity:.85;margin-top:5px}
.pont-feedback b{font-size:15px}
.pont-feedback p{font-size:14.5px;line-height:1.55;margin-top:3px}
.pont-why-en{font-size:12px!important;opacity:.65}
.pont-choices{display:grid;grid-template-columns:1fr 1fr;gap:9px;flex:none}
.pont-choice{min-height:54px;border-radius:14px;background:linear-gradient(180deg,rgba(76,201,240,.28),rgba(67,97,238,.28));border:2px solid rgba(255,255,255,.25);font-size:19px;font-weight:800;color:inherit;transition:transform .12s}
.pont-choice:active{transform:scale(.96)}
.pont-choice-out{opacity:.25;text-decoration:line-through}
.pont-specials{display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;flex:none}
.pont-specials button{min-height:42px;border-radius:12px;background:rgba(255,209,102,.16);border:1.5px solid rgba(255,209,102,.55);font-size:13.5px;font-weight:700;color:inherit}
.pont-specials button:disabled{opacity:.35}
.pont-primary{min-height:54px;border-radius:14px;background:linear-gradient(90deg,#4cc9f0,#4361ee);font-size:17px;font-weight:800;color:#fff;width:100%}
.pont-chip-btn{min-height:46px;border-radius:13px;background:rgba(255,255,255,.1);font-weight:700;color:inherit;padding:0 14px}
.pont-reward{flex:1;overflow-y:auto;display:flex;flex-direction:column;align-items:center;gap:11px;text-align:center;padding:8px 4px}
.pont-reward-fox{font-size:52px;animation:pont-bob .8s ease-in-out infinite alternate}
.pont-reward h2{font-size:23px;font-weight:800}
.pont-chest{display:flex;flex-direction:column;align-items:center;gap:4px;background:rgba(255,209,102,.16);border:2px solid #ffd166;border-radius:18px;padding:14px 30px;color:inherit;animation:pont-pulse .6s ease-in-out infinite alternate}
.pont-chest span{font-size:46px}
.pont-reward-grid{display:flex;gap:9px;flex-wrap:wrap;justify-content:center}
.pont-reward-grid span{background:rgba(255,255,255,.1);border-radius:13px;padding:9px 14px;font-size:16px}
.pont-reward-actions{display:flex;flex-direction:column;gap:8px;width:min(100%,380px)}
@keyframes pont-bob{from{transform:translateY(0)}to{transform:translateY(-6px)}}
@keyframes pont-drop{from{transform:translateY(-16px) scale(1.25)}to{transform:translateY(0) scale(1)}}
@keyframes pont-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px)}45%{transform:translateX(6px)}70%{transform:translateX(-4px)}}
@keyframes pont-crack-pop{from{transform:scale(.4);opacity:0}to{transform:scale(1.15);opacity:1}}
@keyframes pont-spark{from{transform:translateY(0);opacity:1}to{transform:translateY(-42px);opacity:0}}
@keyframes pont-flow{from{background-position:0 0}to{background-position:44px 0}}
@keyframes pont-pulse{from{transform:scale(1)}to{transform:scale(1.06)}}
@media (max-height:700px){.pont-scene{height:92px}.pont-choice{min-height:47px}.pont-sentence{font-size:18px}}
@media (prefers-reduced-motion:reduce){.pont-game *{animation:none!important;transition:none!important}}
`;
