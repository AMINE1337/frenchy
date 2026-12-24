"use client";

/**
 * Real human audio: play buttons exist ONLY where a verified native /
 * volunteer recording exists (Lingua Libre, Tatoeba). No robot voice,
 * nothing plays by itself — the learner taps, a real person speaks.
 */
import { useMemo, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { pick as L } from "../lib/i18n";
import { haptic } from "../lib/soul";
import {
  checkDictation, fetchTatoebaRecording, licenceUrl, recordingFor,
  type RealRecording,
} from "../lib/real-audio";
import { proxyUrlFor, recordingByProxyId, recordingProxyId } from "../lib/audio-proxy";
import { listeningItems, listeningRound, type ListeningMode } from "../lib/listening";
import { REGISTER_LABEL } from "../lib/street";
import { withSkillResult } from "../lib/street-pedagogy";
import { Btn, Empty, Heading, Meta, Panel, Pill, Progress, Stars } from "./ui";
import { Celebration, CharacterFace } from "./StreetWorld";
import { CompanionReaction } from "./Soul";

type Update = (fn: (s: ProgressState) => ProgressState) => void;

export function Attribution({ rec, lang }: { rec: RealRecording; lang: HelpLang }) {
  const lic = licenceUrl(rec);
  return (
    <span dir="auto" className="text-xs font-semibold text-muted break-words">
      {L(lang, "صوت إنسان حقيقي", "Real human voice", "Voix humaine réelle")}
      {rec.speaker ? ` · ${rec.speaker}` : ""}
      {" · "}
      <a href={rec.pageUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">
        {rec.source === "tatoeba" ? "Tatoeba" : "Lingua Libre"}
      </a>
      {" · "}
      {lic ? (
        <a href={lic} target="_blank" rel="noreferrer" className="underline underline-offset-2">{rec.licence}</a>
      ) : rec.licence}
    </span>
  );
}

/**
 * Play a verified human recording of `text`.
 * With `probe`, when no cached recording exists the learner may ask
 * Tatoeba live; if none is found we say so honestly — never fake it.
 */
export function RealAudioButton({ text, lang, probe = false, big = false, rate = 1, onEnded }: {
  text: string; lang: HelpLang; probe?: boolean; big?: boolean;
  rate?: number; onEnded?: () => void;
}) {
  const [rec, setRec] = useState<RealRecording | null>(() => recordingFor(text));
  const [state, setState] = useState<"idle" | "playing" | "loading" | "none" | "error">("idle");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  if (!rec && !probe) return null;
  if (!rec && state === "none") {
    return (
      <span dir="auto" className="text-sm font-semibold text-muted">
        {L(lang,
          "ما كاينش تسجيل حقيقي لهاد العبارة بعد، وما غاديش نعوضوه بصوت آلي",
          "No real recording for this phrase yet — we will not fake it with a robot voice.",
          "Pas encore d'enregistrement réel pour cette phrase.")}
      </span>
    );
  }

  const play = async () => {
    haptic(10);
    let current = rec;
    if (!current) {
      setState("loading");
      current = await fetchTatoebaRecording(text);
      // Playback streams same-origin through the allowlisted proxy, so
      // only verified manifest recordings can play. A live-found but
      // unverified recording is reported honestly, never hotlinked.
      const pid = current ? recordingProxyId(current) : null;
      if (!current || !pid || !recordingByProxyId(pid)) { setState("none"); return; }
      setRec(current);
    }
    const el = audioRef.current;
    if (!el) return;
    if (state === "playing") { el.pause(); setState("idle"); return; }
    const src = proxyUrlFor(current);
    if (!src) { setState("error"); return; }
    if (el.getAttribute("src") !== src) el.src = src;
    el.playbackRate = rate;
    try {
      await el.play();
      setState("playing");
    } catch {
      setState("error");
    }
  };

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {/* preload none + tap only, works offline-graceful */}
      <audio ref={audioRef} preload="none" onEnded={() => { setState("idle"); onEnded?.(); }}
        onError={() => setState("error")} />
      <Btn variant={big ? "primary" : "secondary"} onClick={play}
        aria-label={L(lang, "سمع صوت حقيقي", "Hear a real voice", "Écouter une vraie voix")}>
        <span aria-hidden>{state === "playing" ? "⏸" : "▶"}</span>{" "}
        {state === "loading"
          ? L(lang, "كنقلب على تسجيل حقيقي", "Looking for a real recording", "Recherche d'un enregistrement réel")
          : rec
            ? L(lang, "سمعها بصوت حقيقي", "Hear it, real voice", "Écouter, vraie voix")
            : L(lang, "قلب على صوت حقيقي", "Find a real voice", "Trouver une vraie voix")}
      </Btn>
      {rec && <Attribution rec={rec} lang={lang} />}
      {state === "error" && (
        <span dir="auto" className="text-sm font-semibold text-bad">
          {L(lang, "الصوت ما خدمش هاد المرة، يمكن بلا انترنت. كليكي مرة أخرى باش تعاود",
            "Audio did not load this time — maybe offline. Tap again to retry.",
            "L'audio n'a pas chargé. Touche encore pour réessayer.")}
        </span>
      )}
    </span>
  );
}

const MODE_TITLE: Record<ListeningMode, { darija: string; en: string; fr: string }> = {
  meaning: { darija: "سمع واختار المعنى", en: "Listen and pick the meaning", fr: "Écoute et choisis le sens" },
  dictation: { darija: "سمع واكتب شنو سمعتي", en: "Listen and type what you heard", fr: "Écoute et écris ce que tu entends" },
  register: { darija: "سمع واختار المقام", en: "Listen and pick the register", fr: "Écoute et choisis le registre" },
  shadow: { darija: "سمع وعاود بصوتك معاه", en: "Listen and shadow the real voice", fr: "Écoute et répète avec la voix" },
};

/** Adult listening training in the café: real voices only. */
export function StreetListening({ lang, update, onExit }: {
  lang: HelpLang; state: ProgressState; update: Update; onExit: () => void;
}) {
  const total = useMemo(() => listeningItems().length, []);
  const [round, setRound] = useState(0);
  const questions = useMemo(
    () => listeningRound(20261222 + round * 7919, 8),
    [round],
  );
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState<null | { ok: boolean; missing: string[] }>(null);
  const [revealed, setRevealed] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const q = questions[idx];

  const finish = (finalCorrect: number) => {
    const pct = questions.length ? Math.round((finalCorrect / questions.length) * 100) : 100;
    update((s) => withSkillResult(s, "listening-real", pct, finalCorrect * 10 + 10));
    setDone(true);
  };
  const next = (wasCorrect: boolean) => {
    const finalCorrect = correct + (wasCorrect ? 1 : 0);
    setCorrect(finalCorrect);
    setPicked(null); setTyped(""); setChecked(null); setRevealed(false);
    if (idx + 1 >= questions.length) finish(finalCorrect);
    else setIdx(idx + 1);
  };

  if (!total || !questions.length) {
    return (
      <div className="pb-10">
        <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
        <Heading title={L(lang, "السمع بصوت حقيقي", "Listening, real voices", "Écoute, vraies voix")} />
        <Empty title={L(lang, "ما كاين حتى تسجيل متحقق منو بعد",
          "No verified recording yet.", "Aucun enregistrement vérifié pour l'instant.")} />
      </div>
    );
  }

  if (done) {
    const pct = Math.round((correct / questions.length) * 100);
    return (
      <Panel className="mt-4 anim-pop">
        <CompanionReaction lang={lang} event={pct >= 70 ? "finish" : "wrong"} seed={correct} />
        <div className="flex items-center gap-3 mt-2">
          <Stars n={pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0} />
          <span className="font-semibold text-lg">{correct}/{questions.length} ({pct}%)</span>
          <span className="font-semibold text-muted">+{correct * 10 + 10} XP</span>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <Btn variant="primary" onClick={() => { setRound(round + 1); setIdx(0); setCorrect(0); setDone(false); }}>
            {L(lang, "جولة أخرى بأصوات أخرى", "Another round, other voices", "Un autre tour")}
          </Btn>
          <Btn variant="secondary" onClick={onExit}>{L(lang, "رجع للقهوة", "Back to the café", "Retour au café")}</Btn>
        </div>
      </Panel>
    );
  }

  const answered = picked !== null || checked !== null || revealed;
  const wasCorrect =
    q.mode === "meaning" ? picked === q.item.meaningDarija
    : q.mode === "register" ? picked === q.item.register
    : q.mode === "dictation" ? Boolean(checked?.ok)
    : revealed;

  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
      <Heading title={L(lang, "السمع بصوت حقيقي", "Listening, real voices", "Écoute, vraies voix")} />
      <Meta className="mt-1">
        {L(lang,
          `أصوات ناس حقيقيين، ماشي آلة. ${total} تسجيل حقيقي متحقق منو، والعبارات اللي ما عندهاش تسجيل كتبقى ساكتة حتى يلقى صوت حقيقي`,
          `Real people, not a machine. ${total} verified human recordings; phrases without one stay silent until a real recording exists.`,
          `De vraies personnes, pas une machine. ${total} phrases avec enregistrement vérifié.`)}
      </Meta>
      <div className="flex items-center gap-3 mt-4 mb-3">
        <div className="flex-1"><Progress value={idx / questions.length} /></div>
        <span className="font-semibold text-muted">{idx + 1}/{questions.length}</span>
        <Pill>{q.item.level}</Pill>
      </div>

      <Panel className="anim-slide-up" key={`${round}-${idx}`}>
        <div className="flex items-start gap-3">
          <CharacterFace id="lina" size={44} />
          <div className="min-w-0 flex-1">
            <p dir="auto" className="font-bold text-xl break-words">
              {L(lang, MODE_TITLE[q.mode].darija, MODE_TITLE[q.mode].en, MODE_TITLE[q.mode].fr)}
            </p>
            <p dir="auto" className="font-semibold text-muted break-words">
              {L(lang, "كليكي وسمع، عاود التسجيل شحال ما بغيتي قبل ما تجاوب",
                "Tap and listen; replay as many times as you need before answering.",
                "Écoute, réécoute autant que tu veux.")}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <RealAudioButton text={q.item.text} lang={lang} big />
        </div>

        {q.mode === "meaning" && (
          <div className="grid gap-2.5 mt-5">
            {q.options.map((opt) => {
              const isAnswer = opt === q.item.meaningDarija;
              return (
                <button key={opt} type="button" disabled={picked !== null}
                  onClick={() => { setPicked(opt); haptic(isAnswer ? 14 : 30); }}
                  dir="auto"
                  className={`text-start rounded-2xl border px-4 py-3.5 font-semibold break-words min-h-[52px] pressable ${
                    picked && isAnswer ? "border-leaf bg-good"
                    : picked === opt ? "border-coral bg-bad anim-shake"
                    : "border-line bg-surface2 hover:border-muted"}`}>
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {q.mode === "register" && (
          <div className="grid gap-2.5 mt-5">
            {(["safe", "street", "understand"] as const).map((r) => (
              <button key={r} type="button" disabled={picked !== null}
                onClick={() => { setPicked(r); haptic(r === q.item.register ? 14 : 30); }}
                className={`text-start rounded-2xl border px-4 py-3.5 font-semibold min-h-[52px] pressable ${
                  picked && r === q.item.register ? "border-leaf bg-good"
                  : picked === r ? "border-coral bg-bad anim-shake"
                  : "border-line bg-surface2 hover:border-muted"}`}>
                {L(lang, REGISTER_LABEL[r].darija, REGISTER_LABEL[r].en, REGISTER_LABEL[r].fr)}
              </button>
            ))}
          </div>
        )}

        {q.mode === "dictation" && !checked && (
          <div className="mt-5 grid gap-2">
            <input value={typed} onChange={(e) => setTyped(e.target.value)}
              placeholder={L(lang, "اكتب شنو سمعتي بالفرنسية", "Type what you heard, in French", "Écris ce que tu entends")}
              aria-label="Dictation"
              className="w-full rounded-xl border border-line bg-surface2 px-4 py-3 text-base font-semibold outline-none focus:border-muted" />
            <Btn variant="primary" disabled={!typed.trim()}
              onClick={() => {
                const res = checkDictation(typed, q.item.text);
                setChecked({ ok: res.correct, missing: res.missing });
                haptic(res.correct ? 14 : 30);
              }}>
              {L(lang, "تحقق", "Check", "Vérifier")}
            </Btn>
          </div>
        )}

        {q.mode === "shadow" && !revealed && (
          <div className="mt-5">
            <p dir="auto" className="font-semibold text-muted break-words">
              {L(lang, "عاود بصوت عالي مع التسجيل ثلاثة مرات، كل مرة أقرب لنبرة المتكلم، من بعد بين العبارة وقارن",
                "Repeat aloud with the recording three times, closer to the speaker's rhythm each time, then reveal and compare.",
                "Répète à voix haute trois fois, puis révèle et compare.")}
            </p>
            <Btn variant="primary" className="mt-3" onClick={() => setRevealed(true)}>
              {L(lang, "بين العبارة وقارن", "Reveal and compare", "Révéler et comparer")}
            </Btn>
          </div>
        )}

        {answered && (
          <div dir="auto" className={`mt-4 rounded-2xl px-4 py-3 font-semibold anim-pop break-words ${wasCorrect ? "bg-good" : "bg-bad text-bad"}`}>
            {wasCorrect && <Celebration xp={10} />}
            {q.mode === "shadow"
              ? L(lang, "قارن نبرتك مع المتكلم، وعاود مرة أخرى قبل ما تكمل",
                  "Compare your rhythm with the speaker, once more before continuing.",
                  "Compare ton rythme, encore une fois.")
              : wasCorrect
                ? L(lang, "صحيح، سمعتيها مزيان", "Right — you heard it well.", "Exact, bien entendu.")
                : L(lang, "قريبة. سمع مرة أخرى وانت كتشوف العبارة",
                    "Close. Listen again while reading the phrase.",
                    "Presque. Réécoute en lisant la phrase.")}
            <div className="mt-1 text-lg">« {q.item.text} »</div>
            {q.item.meaningDarija && <div className="mt-1">{q.item.meaningDarija}</div>}
            {checked && !checked.ok && checked.missing.length > 0 && (
              <div className="mt-1">
                {L(lang, "الكلمات اللي نقصاتك: ", "Words you missed: ", "Mots manqués : ")}
                {checked.missing.join(" · ")}
              </div>
            )}
          </div>
        )}
      </Panel>

      {answered && (
        <Btn variant="primary" className="mt-4 w-full" onClick={() => next(wasCorrect)}>
          {L(lang, "كمل", "Continue", "Continuer")} →
        </Btn>
      )}
    </div>
  );
}
