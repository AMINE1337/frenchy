"use client";

/**
 * Shadowing conversations (entretien + work), adult flow:
 * hear a real recording where an exact one exists, else read the
 * model in chunks (honest, no robot voice) -> repeat aloud in a
 * 3x loop, faster each time -> hide the text, say it unseen ->
 * record your own voice (stays on this device, never uploaded),
 * listen back, reveal and self-compare. Speaking only: no typing.
 */
import { useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { pick as L } from "../lib/i18n";
import { haptic } from "../lib/soul";
import {
  LOOP_RATES, chunkLine, recordingForLine,
  branchesFor, checklistFor, isFullInterview, scriptForTopic, scriptsFor, shadowStats, youLines,
  type ShadowArea, type ShadowLevel, type ShadowScript,
} from "../lib/shadowing";
import { withSkillResult } from "../lib/street-pedagogy";
import { Btn, Heading, Meta, Panel, Pill, Progress, Stars } from "./ui";
import { Celebration, CharacterFace } from "./StreetWorld";
import { CompanionReaction } from "./Soul";
import { RealAudioButton } from "./StreetListening";
import { VoiceRecorder } from "./VoiceRecorder";
import { paceVerdict, speakingScore } from "../lib/speaking-only";

type Update = (fn: (s: ProgressState) => ProgressState) => void;
type Stage = "model" | "hidden" | "check";

export function StreetShadowing({ lang, state, update, onExit, initialTopic }: {
  lang: HelpLang; state: ProgressState; update: Update; onExit: () => void;
  /** Home «مهم دابا» / deep link: open this exact script immediately. */
  initialTopic?: string;
}) {
  const stats = useMemo(() => shadowStats(), []);
  const initialScript = useMemo(
    () => (initialTopic ? scriptForTopic(initialTopic) : null), [initialTopic]);
  const [area, setArea] = useState<ShadowArea>(initialScript?.area ?? "entretien");
  const [level, setLevel] = useState<ShadowLevel>(
    initialScript?.level
      ?? (state.profile?.level === "A1" || state.profile?.level === "A2" || state.profile?.level === "B1" ? state.profile.level : "B1"),
  );
  const [script, setScript] = useState<ShadowScript | null>(initialScript);
  const [idx, setIdx] = useState(0);
  const [stage, setStage] = useState<Stage>(
    initialScript && isFullInterview(initialScript) ? "hidden" : "model");
  const [loops, setLoops] = useState(0);
  const [recSeconds, setRecSeconds] = useState(0);
  const [selfClose, setSelfClose] = useState<boolean | null>(null);
  const [scores, setScores] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const [revealedBranches, setRevealedBranches] = useState<Set<number>>(new Set());

  const list = scriptsFor(area, level);

  if (!script) {
    return (
      <div className="pb-10">
        <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
        <Heading title={L(lang, "عاود مع الصوت", "Shadowing conversations", "Répète avec la voix")} />
        <Meta className="mt-1">
          {L(lang,
            "محادثات حقيقية ديال مقابلة الخدمة والخدمة، سطر بسطر: سمع ولا قرا، عاود بصوتك ثلاثة مرات، خبي النص وقولو بلا ما تشوف، وسجل صوتك وقارن. صوتك كيبقى غير في هاد الجهاز، ما كيتصيفط حتى لبلاصة",
            "Real interview and work conversations, line by line: listen or read, repeat aloud three times, hide the text and say it unseen, record your voice and compare. Your recording stays on this device, never uploaded.",
            "Conversations d'entretien et de travail, ligne par ligne. Ton enregistrement reste sur cet appareil.")}
        </Meta>
        <div className="flex flex-wrap gap-2 mt-4">
          {(["entretien", "work"] as ShadowArea[]).map((a) => (
            <Btn key={a} variant={area === a ? "primary" : "secondary"} onClick={() => setArea(a)}>
              {a === "entretien"
                ? L(lang, "مقابلة الخدمة", "Job interview", "Entretien")
                : L(lang, "في الخدمة", "At work", "Au travail")}
            </Btn>
          ))}
          {(["A1", "A2", "B1"] as ShadowLevel[]).map((lv) => (
            <Btn key={lv} variant={level === lv ? "primary" : "secondary"} onClick={() => setLevel(lv)}>{lv}</Btn>
          ))}
        </div>
        <div className="grid gap-2.5 mt-4">
          {list.map((s) => (
            <button key={s.id} type="button"
              onClick={() => { setScript(s); setIdx(0); setStage(isFullInterview(s) ? "hidden" : "model"); setLoops(0); setScores([]); setDone(false); setRevealedBranches(new Set()); }}
              className="text-start rounded-2xl border border-line bg-surface px-4 py-3.5 pressable hover:border-muted min-h-[56px]">
              <span dir="auto" className="block font-bold break-words">
                {L(lang, s.titleDarija, s.titleEn, s.titleEn)}
              </span>
              <span dir="auto" className="mt-0.5 block text-sm font-semibold text-muted break-words">
                {L(lang, s.contextDarija, s.contextEn, s.contextEn)}
              </span>
              <span className="mt-1.5 flex gap-1.5"><Pill>{s.level}</Pill>
                <Pill>{youLines(s).length} {L(lang, "سطر ديالك", "your lines", "tes lignes")}</Pill></span>
            </button>
          ))}
        </div>
        <Meta className="mt-3">
          {stats.scripts} {L(lang, "محادثة", "conversations", "conversations")} · {stats.youLines}{" "}
          {L(lang, "سطر كتعاودو بصوتك", "lines you shadow", "lignes à répéter")}
        </Meta>
      </div>
    );
  }

  const lines = youLines(script);
  const line = lines[idx];
  const other = script.lines[script.lines.indexOf(line) - 1];
  const lineRecording = recordingForLine(line);

  const finish = (finalScores: number[]) => {
    const pct = finalScores.length
      ? Math.round(finalScores.reduce((a, b) => a + b, 0) / finalScores.length)
      : 80;
    update((s) => withSkillResult(s, "shadowing", pct, 30));
    setDone(true);
  };
  const nextLine = () => {
    const score = speakingScore({ recorded: recSeconds > 0, seconds: recSeconds, modelFr: line.fr, selfClose, loops });
    const finalScores = [...scores, score];
    setScores(finalScores);
    setRecSeconds(0); setSelfClose(null); setLoops(0); setStage(isFullInterview(script) ? "hidden" : "model")
    if (idx + 1 >= lines.length) finish(finalScores);
    else setIdx(idx + 1);
  };

  if (done) {
    const pct = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 80;
    return (
      <Panel className="mt-4 anim-pop">
        <CompanionReaction lang={lang} event={pct >= 70 ? "finish" : "wrong"} seed={pct} />
        <div className="flex items-center gap-3 mt-2">
          <Stars n={pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0} />
          <span className="font-semibold text-lg">{pct}%</span>
          <Celebration xp={30} />
        </div>
        <p dir="auto" className="mt-2 font-semibold text-muted break-words">
          {L(lang, "عاود نفس المحادثة غدا بلا ما تقرا، وغادي تحس بالفرق في السرعة",
            "Redo the same conversation tomorrow without reading — you will feel the speed difference.",
            "Refais la même conversation demain sans lire.")}
        </p>
        {branchesFor(script).length > 0 && (
          <div className="mt-4 grid gap-2">
            <p dir="auto" className="font-bold break-words">
              {L(lang, "أسئلة متفرعة أصعب: جاوب بصوتك قبل ما تبين الجواب",
                "Harder branching follow-ups: answer aloud before revealing.",
                "Questions plus dures : réponds avant de révéler.")}
            </p>
            {branchesFor(script).map((b, i) => (
              <div key={i} className="rounded-2xl bg-surface2 px-4 py-3">
                <p className="font-semibold break-words">« {b.questionFr} »</p>
                {revealedBranches.has(i) ? (
                  <>
                    <p className="mt-1 font-bold break-words">« {b.answerFr} »</p>
                    <p dir="auto" className="mt-1 font-semibold text-muted break-words">
                      {L(lang, b.noteDarija, b.noteEn, b.noteEn)}
                    </p>
                  </>
                ) : (
                  <Btn variant="secondary" className="mt-2" onClick={() => {
                    const next = new Set(revealedBranches); next.add(i); setRevealedBranches(next);
                  }}>
                    {L(lang, "جاوبت، بين الجواب النموذجي", "I answered — reveal the model", "J'ai répondu, révéler")}
                  </Btn>
                )}
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-2 mt-4">
          <Btn variant="primary" onClick={() => { setScript(null); setDone(false); }}>
            {L(lang, "محادثة أخرى", "Another conversation", "Une autre conversation")}
          </Btn>
          <Btn variant="secondary" onClick={onExit}>{L(lang, "رجع للقهوة", "Back to the café", "Retour au café")}</Btn>
        </div>
      </Panel>
    );
  }

  return (
    <div className="pb-10">
      <Btn variant="link" onClick={() => setScript(null)}>
        ← {L(lang, "المحادثات", "Conversations", "Conversations")}
      </Btn>
      <Heading title={L(lang, script.titleDarija, script.titleEn, script.titleEn)} />
      <div className="flex items-center gap-3 mt-3 mb-3">
        <div className="flex-1"><Progress value={idx / lines.length} /></div>
        <span className="font-semibold text-muted">{idx + 1}/{lines.length}</span>
        <Pill>{script.level}</Pill>
        <Pill>{line.register === "safe"
          ? L(lang, "آمن", "Safe", "Sûr")
          : L(lang, "شارع", "Street", "Rue")}</Pill>
      </div>

      {checklistFor(script) && (
        <details className="mt-3 rounded-2xl border border-line bg-surface px-4 py-3">
          <summary dir="auto" className="cursor-pointer font-bold break-words">
            {L(lang, "لائحة نهار المقابلة: شنو تحضر قبل ما تمشي", "Day-of checklist: prepare before you go", "Checklist du jour J")}
          </summary>
          <ul dir="auto" className="mt-2 grid gap-1.5 font-semibold break-words">
            {(lang === "darija" ? checklistFor(script)!.itemsDarija : checklistFor(script)!.itemsEn)
              .map((item, i) => <li key={i}>☐ {item}</li>)}
          </ul>
        </details>
      )}
      <Panel className="anim-slide-up mt-3" key={`${script.id}-${idx}`}>
        {other && (
          <div className="flex items-start gap-3">
            <CharacterFace id={script.area === "entretien" ? "sophie" : "karim"} size={44} />
            <div className="min-w-0 flex-1 rounded-2xl rounded-bl-sm bg-surface2 px-4 py-3">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">{other.nameFr}</p>
              <p className="mt-0.5 text-lg font-semibold break-words">« {other.fr} »</p>
            </div>
          </div>
        )}

        {stage === "model" && (
          <div className="mt-4">
            <p dir="auto" className="font-bold break-words">
              {L(lang, "السطر ديالك: سمع ولا قرا، وعاودو بصوت عالي ثلاثة مرات، كل مرة أسرع",
                "Your line: listen or read, repeat aloud three times, faster each time.",
                "Ta ligne : écoute ou lis, répète trois fois, plus vite à chaque fois.")}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5" dir="ltr">
              {chunkLine(line.fr).map((c, i) => (
                <span key={i} className="rounded-xl bg-surface2 px-3 py-2 text-lg font-bold break-words">{c}</span>
              ))}
            </div>
            <div className="mt-3">
              {lineRecording
                ? <RealAudioButton text={line.fr} lang={lang} big rate={LOOP_RATES[Math.min(loops, 2)]} />
                : (
                  <p dir="auto" className="text-sm font-semibold text-muted break-words">
                    {L(lang, "ما كاينش تسجيل حقيقي لهاد السطر بعد، قراه بصوت عالي وما غاديش نعوضوه بصوت آلي",
                      "No real recording for this line yet — read it aloud; we will not fake it with a robot voice.",
                      "Pas d'enregistrement réel pour cette ligne — lis-la à voix haute.")}
                  </p>
                )}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Btn variant="secondary" onClick={() => { setLoops(Math.min(3, loops + 1)); haptic(10); }}>
                {L(lang, "قلتها بصوت عالي", "I said it aloud", "Je l'ai dit à voix haute")} · {loops}/3
              </Btn>
              <Btn variant="primary" disabled={loops < 1} onClick={() => setStage("hidden")}>
                {L(lang, "خبي النص وقولو بلا ما تشوف", "Hide the text, say it unseen", "Cache le texte, dis-le sans voir")}
              </Btn>
            </div>
          </div>
        )}

        {stage !== "model" && (
          <div className="mt-4">
            <p dir="auto" className="font-bold break-words">
              {L(lang, "دابا قولو بلا ما تشوف، وسجل صوتك باش تسمع راسك وتقارن",
                "Now say it unseen, record your voice, listen back and compare.",
                "Dis-le sans voir, enregistre ta voix et compare.")}
            </p>
            <div className="mt-3">
              <VoiceRecorder lang={lang} resetKey={`${script.id}-${idx}`}
                onRecorded={(s) => setRecSeconds(s)} />
              {recSeconds > 0 && (
                <p dir="auto" className="mt-2 font-semibold text-muted break-words">
                  {paceVerdict(recSeconds, line.fr) === "good"
                    ? L(lang, "إيقاع طبيعي، سمع راسك وقارن مع النموذج", "Natural pace — listen back and compare with the model.", "Rythme naturel, compare avec le modèle.")
                    : paceVerdict(recSeconds, line.fr) === "too-short"
                      ? L(lang, "سريع بزاف، يمكن نقصتي كلمات. عاود بشوية", "Very fast — maybe words missing. Again, slower.", "Très vite, mots manqués ? Plus lentement.")
                      : L(lang, "بطيء شوية، عاود بثقة أكثر وأسرع", "A bit slow — again with more confidence, faster.", "Un peu lent, avec confiance, plus vite.")}
                </p>
              )}
            </div>

            {stage === "hidden" && (
              <div className="mt-4 flex flex-wrap gap-2">
                <Btn variant="primary" onClick={() => { setStage("check"); haptic(12); }}>
                  {L(lang, "بين السطر وقارن بصوتك", "Reveal and compare with your voice", "Révéler et comparer")}
                </Btn>
                <Btn variant="secondary" onClick={() => setStage("model")}>
                  {L(lang, "شوف السطر مرة أخرى", "See the line again", "Revoir la ligne")}
                </Btn>
              </div>
            )}

            {stage === "check" && (
              <div dir="auto" className="mt-4 rounded-2xl bg-surface2 px-4 py-3 font-semibold break-words anim-pop">
                <div className="text-lg">« {line.fr} »</div>
                <div className="mt-1">{L(lang, line.noteDarija, line.noteEn, line.noteEn)}</div>
                <p className="mt-2">{L(lang, "قولها مرة أخرى مع النموذج، من بعد اختار بصراحة",
                  "Say it once more with the model, then choose honestly.",
                  "Redis-la avec le modèle, puis choisis honnêtement.")}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Btn variant={selfClose === true ? "primary" : "secondary"} onClick={() => setSelfClose(true)}>
                    {L(lang, "قلتها قريبة بزاف", "I said it very close", "Je l'ai dite presque pareil")}
                  </Btn>
                  <Btn variant={selfClose === false ? "primary" : "secondary"} onClick={() => setSelfClose(false)}>
                    {L(lang, "باقي ناقصة، غادي تعاود ليا", "Still missing bits — bring it back", "Encore incomplet, à refaire")}
                  </Btn>
                </div>
                {lineRecording && <div className="mt-2"><RealAudioButton text={line.fr} lang={lang} /></div>}
              </div>
            )}
          </div>
        )}
      </Panel>

      {stage === "check" && (
        <Btn variant="primary" className="mt-4 w-full" onClick={nextLine}>
          {idx + 1 >= lines.length
            ? L(lang, "سالي المحادثة", "Finish the conversation", "Terminer")
            : L(lang, "السطر اللي جاي", "Next line", "Ligne suivante")} →
        </Btn>
      )}
    </div>
  );
}
