"use client";

import { useEffect, useRef, useState } from "react";
import type { Dialogue, HelpLang } from "../lib/types";
import { checkFreeWrite, normalizeFr } from "../lib/evaluate";
import { pick as L, t } from "../lib/i18n";
import { dialogueHintFr, dialogueIntroFr, dialogueKeyPhraseFr, dialogueTurnFr, dialogueWhyFr } from "../data/dialogue-fr";
import { Btn, Card, Confetti, Empty, Field, Heading, Meta, Panel, PanelTitle, Pill, Progress, Row, Stars } from "./ui";
import { dialogueLevel, sortByLevel, type LearnerLevel } from "../lib/level";
import { starsForScore } from "../lib/storage";

export function DialogueList({
  dialogues,
  lang,
  level = "A1",
  progress,
  onOpen,
}: {
  dialogues: Dialogue[];
  lang: HelpLang;
  level?: LearnerLevel;
  progress: Record<string, { best: number; done: boolean }>;
  onOpen: (d: Dialogue) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const ordered = sortByLevel(dialogues, dialogueLevel, level);
  const band = ordered.filter((d) => dialogueLevel(d) === level);
  const visible = showAll ? ordered : band;
  return (
    <div>
      <Heading title={`💬 ${t(lang, "dialogues")}`} subtitle={L(lang, "Mohadatat 7a9i9iya: khtar ljawb s7i7 w kamel lhiwar!", "Real conversations: pick the right reply and keep the chat going!", "Des conversations pour de vrai : choisis la bonne réponse et continue !")} />
      <div className="flex items-center gap-2 mt-4 flex-wrap">
        <Pill>{level}</Pill>
        <Meta className="flex-1">{visible.length}/{dialogues.length}</Meta>
        <Btn variant={showAll ? "primary" : "secondary"} onClick={() => setShowAll(!showAll)}>
          {showAll ? L(lang, `Ghir ${level}`, `Only ${level}`, `Seulement ${level}`) : L(lang, "Kol niveaux", "All levels", "Tous les niveaux")}
        </Btn>
      </div>
      {visible.length === 0 && <Empty title={L(lang, `Walo dialogues ${level} daba — chouf kol niveaux.`, `No ${level} dialogues yet — show all levels.`, `Pas encore de dialogues ${level} — tous les niveaux.`)} />}
      <div className="grid sm:grid-cols-2 gap-3 mt-4">
        {visible.map((d) => {
          const p = progress[d.id];
          return (
            <Card key={d.id} onClick={() => onOpen(d)} className="text-left">
              <div className="flex items-start justify-between">
                <span className="text-4xl">{d.emoji}</span><span aria-hidden className="ml-2 inline-block h-2 w-2 rounded-full align-middle" style={{ backgroundColor: d.color }} />
                {p?.done && <Stars n={starsForScore(p.best)} size="text-base" />}
              </div>
              <div className="font-semibold text-lg mt-2">{d.titleFr}{" "}
                <Pill>{dialogueLevel(d)}</Pill>
              </div>
              <Meta>{L(lang, d.titleDarija, d.titleEn, dialogueIntroFr[d.id] ?? d.titleEn)}</Meta>
              {p?.done && (
                <div className="mt-1 font-semibold text-leafdark">
                  ✓ {p.best}% {L(lang, "a7sen natija", "best", "meilleur résultat")}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

interface Bubble {
  from: "npc" | "me";
  speaker?: string;
  fr: string;
  translation?: string;
}

export function DialoguePlayer({
  dialogue,
  lang,
  onFinish,
  onExit,
}: {
  dialogue: Dialogue;
  lang: HelpLang;
  onFinish: (r: { pct: number; xp: number }) => void;
  onExit: () => void;
}) {
  const [turnIdx, setTurnIdx] = useState(0);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [showTranslation, setShowTranslation] = useState<Set<number>>(new Set());
  const [wrongPick, setWrongPick] = useState<number | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [scoredTurns, setScoredTurns] = useState(0);
  const [attempted, setAttempted] = useState(false);
  const [built, setBuilt] = useState<string[]>([]);
  const [freeText, setFreeText] = useState("");
  const [freeResult, setFreeResult] = useState<{ ok: boolean; missing: string[][] } | null>(null);
  const [done, setDone] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const turn = dialogue.turns[turnIdx];
  const totalScored = dialogue.turns.filter((x) => x.kind !== "npc").length;

  // Auto-add npc bubbles and advance past them
  useEffect(() => {
    if (!turn || done) return;
    if (turn.kind === "npc") {
      const timer = setTimeout(() => {
        setBubbles((b) => [
          ...b,
          { from: "npc", speaker: turn.speaker, fr: turn.fr, translation: L(lang, turn.darija, turn.english, dialogueTurnFr[`${dialogue.id}:${turnIdx}`] ?? turn.english) },
        ]);
        setTurnIdx((i) => i + 1);
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [turn, done, lang, dialogue.id, turnIdx]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [bubbles, turnIdx, done]);

  useEffect(() => {
    if (turnIdx >= dialogue.turns.length && !done) setDone(true);
  }, [turnIdx, dialogue.turns.length, done]);

  const pct = scoredTurns > 0 ? Math.round((score / scoredTurns) * 100) : 100;
  const xp = Math.round((pct / 100) * 50) + 10;

  if (done) {
    return (
      <div className="anim-pop">
        {pct >= 70 && <Confetti />}
        <div className="text-center py-4">
          <div className="text-8xl anim-bounce-soft">{dialogue.emoji}</div>
          <h2 className="text-3xl font-semibold mt-3">{t(lang, "sessionDone")}</h2>
          <div className="mt-2"><Stars n={starsForScore(pct)} size="text-3xl" /></div>
          <p className="font-semibold text-ink2 mt-2">
            {pct}% · +{xp} XP ⭐
          </p>
        </div>

        <Panel className="mt-4"><PanelTitle>📌 {t(lang, "keyPhrases")}</PanelTitle>
        <div className="grid gap-2 mt-3">
          {dialogue.keyPhrases.map((kp) => (
            <Row key={kp.fr} className="bg-surface2 rounded-xl px-4 py-3 flex flex-wrap gap-x-3 items-baseline">
              <span className="font-semibold">🇫🇷 {kp.fr}</span>
              <span className="font-semibold text-muted break-words">{L(lang, kp.darija, kp.english, dialogueKeyPhraseFr[kp.fr] ?? kp.english)}</span>
              {lang !== "francais" && <span className="font-semibold text-muted text-sm">{lang === "darija" ? kp.english : kp.darija}</span>}
            </Row>
          ))}
        </div></Panel>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center pb-8">
          <Btn variant="secondary"
            onClick={() => {
              setTurnIdx(0);
              setBubbles([]);
              setScore(0);
              setScoredTurns(0);
              setBuilt([]);
              setExplanation(null);
              setDone(false);
            }}
          >
            🔁 {t(lang, "playAgain")}
          </Btn>
          <Btn variant="primary" onClick={() => onFinish({ pct, xp })}>
            {t(lang, "continue")} →
          </Btn>
        </div>
      </div>
    );
  }

  const pickOption = (optIdx: number) => {
    if (!turn || turn.kind !== "choice") return;
    const opt = turn.options[optIdx];
    if (opt.correct) {
      if (!attempted) setScore((s) => s + 1);
      setScoredTurns((s) => s + 1);
      setBubbles((b) => [...b, { from: "me", fr: opt.text }]);
      setExplanation(null);
      setWrongPick(null);
      setAttempted(false);
      setTurnIdx((i) => i + 1);
    } else {
      setWrongPick(optIdx);
      setAttempted(true);
      setExplanation(L(lang, opt.whyDarija, opt.whyEn, dialogueWhyFr[`${dialogue.id}:${turnIdx}:${optIdx}`] ?? opt.whyEn));
    }
  };

  const checkBuild = () => {
    if (!turn || turn.kind !== "build") return;
    const ok = normalizeFr(built.join(" ")) === normalizeFr(turn.answer);
    if (ok) {
      if (!attempted) setScore((s) => s + 1);
      setScoredTurns((s) => s + 1);
      setBubbles((b) => [...b, { from: "me", fr: turn.answer }]);
      setBuilt([]);
      setExplanation(null);
      setAttempted(false);
      setTurnIdx((i) => i + 1);
    } else {
      setAttempted(true);
      setExplanation(
        L(lang, "9rib! Jarreb tartib akhor 🦊", "Close! Try a different order 🦊", "Presque ! Essaie un autre ordre 🦊"),
      );
    }
  };

  const pickBranch = (optIdx: number) => {
    if (!turn || turn.kind !== "branch") return;
    const opt = turn.options[optIdx];
    setScore((s) => s + 1);
    setScoredTurns((s) => s + 1);
    setBubbles((b) => [
      ...b,
      { from: "me", fr: opt.text },
      {
        from: "npc",
        speaker: opt.reply.speaker,
        fr: opt.reply.fr,
        translation: L(lang, opt.reply.darija, opt.reply.english, opt.reply.english),
      },
    ]);
    setTurnIdx((i) => i + 1);
  };

  const checkFree = () => {
    if (!turn || turn.kind !== "freewrite") return;
    const res = checkFreeWrite(freeText, turn.groups);
    setFreeResult(res);
    if (res.ok && !attempted) setScore((s) => s + 1);
    if (!attempted) setAttempted(true);
  };

  const continueFree = () => {
    if (!turn || turn.kind !== "freewrite") return;
    setScoredTurns((s) => s + 1);
    setBubbles((b) => [...b, { from: "me", fr: freeText.trim() || turn.model }]);
    setFreeText("");
    setFreeResult(null);
    setAttempted(false);
    setTurnIdx((i) => i + 1);
  };

  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-3">
        <Btn variant="icon" onClick={onExit} aria-label="Exit">✕</Btn>
        <span className="text-3xl">{dialogue.emoji}</span>
        <div className="flex-1">
          <div className="font-semibold text-lg leading-tight">{dialogue.titleFr}</div>
          <div className="text-sm font-semibold text-muted break-words">{L(lang, dialogue.introDarija, dialogue.introEn, dialogueIntroFr[dialogue.id] ?? dialogue.introEn)}</div>
        </div>
      </div>
      <Progress value={totalScored ? scoredTurns / totalScored : 0} />
      <p className="text-xs font-semibold text-muted mt-2">👆 {t(lang, "tapBubble")}</p>

      <div className="mt-4 space-y-3">
        {bubbles.map((b, i) => (
          <div key={i} className={`flex ${b.from === "me" ? "justify-end" : "justify-start"} anim-slide-up`}>
            <button
              type="button"
              onClick={() =>
                setShowTranslation((s) => {
                  const next = new Set(s);
                  if (next.has(i)) next.delete(i);
                  else next.add(i);
                  return next;
                })
              }
              className={`max-w-[88%] sm:max-w-[82%] min-w-0 text-left rounded-2xl px-4 py-3 ${
                b.from === "me"
                  ? "bg-surface2 rounded-br-md"
                  : "bg-surface border border-line rounded-bl-md"
              }`}
            >
              {b.speaker && <div className="text-xs font-semibold tracking-wide opacity-60">{b.speaker}</div>}
              <div className="font-semibold text-base sm:text-lg leading-snug break-words">{b.fr}</div>
              {showTranslation.has(i) && b.translation && (
                <div className={`font-semibold mt-1 text-muted`}>{b.translation}</div>
              )}
            </button>
          </div>
        ))}
        {turn?.kind === "npc" && (
          <div className="flex justify-start">
            <div className="bg-surface border border-line rounded-2xl rounded-bl-md px-4 py-3 font-semibold text-muted animate-pulse">•••</div>
          </div>
        )}
      </div>

      {turn?.kind === "choice" && (
        <div className="mt-6 anim-slide-up">
          <p className="font-semibold text-lg">🦊 {t(lang, "yourTurn")} {L(lang, turn.promptDarija, turn.promptEn, dialogueTurnFr[`${dialogue.id}:${turnIdx}`] ?? turn.promptEn)}</p>
          <div className="grid gap-2.5 mt-3">
            {turn.options.map((opt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => pickOption(i)}
                className={`text-left rounded-2xl border px-4 sm:px-5 py-4 font-semibold text-base sm:text-lg bg-surface2 break-words min-h-[52px] ${
                  wrongPick === i ? "border-coral bg-bad anim-shake" : "border-line hover:border-muted"
                }`}
              >
                {opt.text}
              </button>
            ))}
          </div>
          {explanation && (
            <div className="mt-3 bg-bad rounded-2xl px-4 py-3 font-semibold text-bad anim-pop">🦊 {explanation}</div>
          )}
        </div>
      )}

      {turn?.kind === "branch" && (
        <div className="mt-6 anim-slide-up">
          <p className="font-semibold text-lg">🦊 {t(lang, "yourTurn")} {L(lang, turn.promptDarija, turn.promptEn, dialogueTurnFr[`${dialogue.id}:${turnIdx}`] ?? turn.promptEn)}</p>
          <p className="font-semibold text-muted text-sm">{L(lang, "Jouj ikhtiyarat s7a7 — lhiwar ghadi ytbaddel 3la hsab ikhtiyarek!", "Both choices are valid — the conversation changes with your pick!", "Les deux réponses sont bonnes. La conversation change avec ton choix !")}</p>
          <div className="grid gap-2.5 mt-3">
            {turn.options.map((opt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => pickBranch(i)}
                className="text-left rounded-2xl border px-4 sm:px-5 py-4 font-semibold text-base sm:text-lg bg-surface2 border-line hover:border-muted break-words min-h-[52px]"
              >
                {opt.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {turn?.kind === "freewrite" && (
        <div className="mt-6 anim-slide-up">
          <p className="font-semibold text-lg">✍️ {t(lang, "yourTurn")} {L(lang, turn.promptDarija, turn.promptEn, dialogueTurnFr[`${dialogue.id}:${turnIdx}`] ?? turn.promptEn)}</p>
          <p className="font-semibold text-muted text-sm">💡 {L(lang, turn.hintDarija, turn.hintEn, dialogueHintFr[`${dialogue.id}:${turnIdx}`] ?? turn.hintEn)}</p>
          <Field label={t(lang, "typeFrench")}>
          <textarea
            value={freeText}
            onChange={(e) => setFreeText(e.target.value)}
            rows={3}
            placeholder={t(lang, "typeFrench")}
            className="mt-3 w-full rounded-xl border border-line bg-surface2 px-4 py-3 text-lg font-semibold outline-none focus:border-muted"
          />
          </Field>
          {freeResult && (
            <div className={`mt-3 rounded-2xl px-4 py-3 font-semibold anim-pop ${freeResult.ok ? "bg-good" : "bg-bad text-bad"}`}>
              {freeResult.ok
                ? L(lang, "🎉 Bravo! Jomla mfhoma w s7i7a!", "🎉 Bravo! Clear and correct sentence!", "🎉 Bravo ! Phrase claire et correcte !")
                : L(lang,
                    `9rib! Na9es: ${freeResult.missing.map((g) => g[0]).join(" · ")} — jarreb zidhom w 3awed.`,
                    `Close! Missing: ${freeResult.missing.map((g) => g[0]).join(" · ")} — add them and retry.`,
                    `Presque ! Il manque : ${freeResult.missing.map((g) => g[0]).join(" · ")}. Ajoute-les et réessaie.`)}
              <div className="mt-2 font-semibold">📌 {turn.model}</div>
              <div className="font-semibold opacity-80">{L(lang, turn.modelDarija, turn.modelEn, "Exemple de bonne phrase, en français simple.")}</div>
            </div>
          )}
          <div className="flex gap-2 mt-4">
            <Btn variant="primary" className="flex-1" disabled={freeText.trim().length === 0} onClick={checkFree}>
              {t(lang, "check")}
            </Btn>
            {freeResult && (
              <Btn variant="secondary" onClick={continueFree}>{t(lang, "continue")} →</Btn>
            )}
          </div>
        </div>
      )}

      {turn?.kind === "build" && (
        <div className="mt-6 anim-slide-up">
          <p className="font-semibold text-lg">🦊 {t(lang, "buildSentence")}: {L(lang, turn.promptDarija, turn.promptEn, dialogueTurnFr[`${dialogue.id}:${turnIdx}`] ?? turn.promptEn)}</p>
          <div className="mt-3 min-h-[60px] rounded-2xl border border-dashed border-line bg-surface p-3 flex flex-wrap gap-2 items-start">
            {built.map((tile, i) => (
              <button
                key={`${tile}-${i}`}
                type="button"
                onClick={() => setBuilt(built.filter((_, j) => j !== i))}
                className="bg-primary text-onPrimary font-semibold rounded-xl px-3 py-2"
              >
                {tile}
              </button>
            ))}
            {built.length === 0 && <span className="text-muted font-semibold px-2 py-2">…</span>}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {turn.tiles.map((tile, i) => {
              const usedCount = built.filter((b) => b === tile).length;
              const occurrence = turn.tiles.slice(0, i + 1).filter((x) => x === tile).length;
              const used = occurrence <= usedCount;
              return (
                <button
                  key={`${tile}-${i}`}
                  type="button"
                  disabled={used}
                  onClick={() => setBuilt([...built, tile])}
                  className={`font-semibold rounded-xl px-3 py-2 border ${
                    used ? "bg-control text-transparent border-transparent" : "bg-surface2 border-line"
                  }`}
                >
                  {tile}
                </button>
              );
            })}
          </div>
          {explanation && (
            <div className="mt-3 bg-bad rounded-2xl px-4 py-3 font-semibold text-bad anim-pop">{explanation}</div>
          )}
          <Btn variant="primary" className="mt-4 w-full" disabled={built.length === 0} onClick={checkBuild}>
            {t(lang, "check")}
          </Btn>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
