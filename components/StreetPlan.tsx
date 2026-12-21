"use client";

/**
 * Full street plan screens: deep phrase lessons (incl. B1), the long
 * 12-episode season, situation simulations, quick-reply challenge,
 * register map, outside missions with report-back, clear path.
 * French taught stays French; Darija explanation pure Arabic script.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { dayKey, type ProgressState } from "../lib/storage";
import { pick as L } from "../lib/i18n";
import { personalize } from "../lib/identity";
import { lookupWord, type LookupResult } from "../lib/lookup";
import { haptic } from "../lib/soul";
import { REGISTER_LABEL, type StreetRegister } from "../lib/street";
import {
  checkQuickReply, checkSimAnswer, deepCounts, filterDeep, outsideMissionForDay,
  outsideMissions, pathStageStates, quickReplyRound, registerMap, seasonStats,
  situationSimulations, streetSeason, withDeepKnown, withMissionReport,
  withSeasonResult, withSimResult, withStreetChoice,
  type StreetDeepEntry, type StreetDeepLevel,
} from "../lib/street-plan";
import { AddToDictionaryButton } from "./Dictionary";
import { CompanionBubble } from "./Soul";
import { Btn, Empty, Heading, Meta, Panel, Pill, Progress, Row, Segmented, Stars } from "./ui";

type Update = (fn: (s: ProgressState) => ProgressState) => void;
type OnWord = (r: LookupResult) => void;

const regLabel = (lang: HelpLang, r: StreetRegister) =>
  L(lang, REGISTER_LABEL[r].darija, REGISTER_LABEL[r].en, REGISTER_LABEL[r].fr);

function RegPill({ lang, register }: { lang: HelpLang; register: StreetRegister }) {
  const cls = register === "understand" ? "bg-bad text-bad" : register === "street" ? "bg-surface2 text-ink2" : "bg-good";
  return <span className={`text-xs font-semibold rounded-full px-2 py-0.5 whitespace-nowrap ${cls}`}>{regLabel(lang, register)}</span>;
}

function TapText({ text, onWord, className = "" }: { text: string; onWord: OnWord; className?: string }) {
  return (
    <span className={className}>
      {personalize(text).split(/(\s+)/).map((token, i) =>
        token.trim() ? (
          <button key={i} type="button" onClick={() => onWord(lookupWord(token))}
            className="rounded px-0.5 underline decoration-dotted decoration-muted/60 underline-offset-4">{token}</button>
        ) : <span key={i}>{token}</span>)}
    </span>
  );
}

const eraLabel = (lang: HelpLang, era: string) =>
  era === "dated" ? L(lang, "قديمة، ما تقولهاش", "Dated, do not say it", "Daté, à éviter")
    : era === "new" ? L(lang, "جديدة عند الشباب", "New youth word", "Nouveau chez les jeunes")
      : L(lang, "حية اليوم", "Alive today", "Vivant aujourd'hui");

/* ---------------- deep lessons ---------------- */

function DeepCard({ e, lang, state, update, onWord }: {
  e: StreetDeepEntry; lang: HelpLang; state: ProgressState; update: Update; onWord: OnWord;
}) {
  const [open, setOpen] = useState(false);
  const known = (state.streetSeen ?? []).includes(`deep:${e.id}`);
  const darija = lang === "darija";
  return (
    <div className="bg-surface border border-line rounded-2xl px-4 py-3">
      <button type="button" className="w-full text-left pressable" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-lg break-words">« {personalize(e.street)} »</span>
          <RegPill lang={lang} register={e.register} />
          <Pill>{e.level}{e.challenge ? ` · ${L(lang, "تحدي", "challenge", "défi")}` : ""}</Pill>
          {e.era !== "current" && <Pill>{eraLabel(lang, e.era)}</Pill>}
          {known && <span className="text-xs font-semibold text-muted">{L(lang, "تعلمتها ✓", "Known ✓", "Appris ✓")}</span>}
          <span aria-hidden className="ml-auto text-muted">{open ? "▾" : "›"}</span>
        </span>
        <span className="block font-semibold text-ink2 mt-0.5 break-words" dir="auto">
          {darija ? e.meaningDarija : lang === "english" ? e.meaningEn : e.safe}
        </span>
      </button>
      {open && (
        <div className="mt-3 grid gap-2 anim-slide-up text-[15px]">
          <div><span className="font-semibold text-muted">{L(lang, "الآمنة: ", "Safe: ", "Sûre : ")}</span>
            <TapText text={e.safe} onWord={onWord} className="font-semibold" /></div>
          <div><span className="font-semibold text-muted">{L(lang, "ديال الشارع: ", "Street: ", "Rue : ")}</span>
            <TapText text={e.street} onWord={onWord} className="font-semibold" /></div>
          {darija && <>
            <p dir="rtl" lang="ar"><b>{L(lang, "المعنى الحقيقي: ", "", "")}</b>{e.meaningDarija}</p>
            <p dir="rtl" lang="ar"><b>منين جات: </b>{e.originDarija}</p>
            <p dir="rtl" lang="ar"><b>شكون كيقولها: </b>{e.whoDarija}</p>
            <p dir="rtl" lang="ar"><b>إمتى تستعملها: </b>{e.whenDarija}</p>
            <p dir="rtl" lang="ar" className="text-bad"><b>غلط شائع: </b>{e.mistakeDarija}</p>
          </>}
          {!darija && <p className="font-semibold text-muted">{e.meaningEn}</p>}
          <div className="grid gap-1">
            <div><span className="font-semibold text-muted">{L(lang, "مع صاحب: ", "With a friend: ", "Avec un ami : ")}</span>
              <TapText text={e.examples.friend} onWord={onWord} /></div>
            <div><span className="font-semibold text-muted">{L(lang, "في الخدمة: ", "At work: ", "Au travail : ")}</span>
              <TapText text={e.examples.work} onWord={onWord} /></div>
            <div><span className="font-semibold text-muted">{L(lang, "في الزنقة: ", "In the street: ", "Dans la rue : ")}</span>
              <TapText text={e.examples.street} onWord={onWord} /></div>
          </div>
          {e.register === "understand" && (
            <p dir="auto" className="font-semibold text-bad">
              {L(lang, "هادي غير باش تفهمها. ما تقولهاش للمسؤول ولا لواحد ما كتعرفوش",
                "Understand only. Never say it to a boss or a stranger.",
                "À comprendre seulement. Jamais à un chef ou à un inconnu.")}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Btn variant={known ? "secondary" : "primary"}
              onClick={() => { haptic(12); update((s) => withDeepKnown(s, e)); }}>
              {known ? L(lang, "في المراجعة ✓", "In review ✓", "En révision ✓")
                : L(lang, "تعلمتها، زيدها للمراجعة", "I know it, add to review", "Je la connais, à réviser")}
            </Btn>
            <AddToDictionaryButton lang={lang} state={state} update={update}
              input={{ fr: e.street, pos: "expression", darija: e.meaningDarija, english: e.meaningEn, defFr: e.safe, example: e.examples.friend, source: "فرنسية الشارع والعبارات" }} />
          </div>
        </div>
      )}
    </div>
  );
}

export function DeepLessons({ lang, state, update, onExit, onWord }: {
  lang: HelpLang; state: ProgressState; update: Update; onExit: () => void; onWord: OnWord;
}) {
  const [level, setLevel] = useState<StreetDeepLevel | "all">("all");
  const [register, setRegister] = useState<StreetRegister | "all">("all");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(30);
  const counts = useMemo(() => deepCounts(), []);
  const list = useMemo(() => filterDeep({ level, register, query }), [level, register, query]);
  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
      <Heading title={L(lang, "دروس عميقة", "Deep lessons", "Leçons profondes")} />
      <Meta className="mt-1">
        {L(lang,
          `${counts.total} عبارة بشرح كامل: المعنى، الأصل، شكون كيقولها، والغلط الشائع. المستوى المتقدم فيه السخرية والتلميح والرد السريع`,
          `${counts.total} phrases with full explanation: meaning, origin, who says it, common mistake. The advanced level covers irony, hinting and comebacks.`,
          `${counts.total} phrases expliquées en profondeur.`)}
      </Meta>
      <div className="flex flex-wrap gap-2 mt-3">
        <Pill>A1 · {counts.byLevel.A1}</Pill><Pill>A2 · {counts.byLevel.A2}</Pill>
        <Pill>B1 · {counts.byLevel.B1}</Pill>
        <Pill>B2 · {counts.byLevel.B2} {L(lang, "تحدي، ماشي منهج كامل", "challenge, not a full course", "défi, pas un cours complet")}</Pill>
      </div>
      <input value={query} onChange={(ev) => { setQuery(ev.target.value); setShown(30); }}
        placeholder={L(lang, "قلب بالمعنى ولا بالعبارة", "Search by meaning or phrase", "Chercher par sens ou phrase")}
        aria-label="Search deep lessons"
        className="mt-4 w-full rounded-xl border border-line bg-surface2 px-4 py-3 text-base font-semibold outline-none focus:border-muted" />
      <div className="mt-3 overflow-x-auto no-scrollbar">
        <Segmented value={level} onChange={(v) => { setLevel(v as StreetDeepLevel | "all"); setShown(30); }}
          options={[
            { value: "all", label: L(lang, "كل المستويات", "All levels", "Tous") },
            { value: "A1", label: "A1" }, { value: "A2", label: "A2" },
            { value: "B1", label: "B1" }, { value: "B2", label: `B2 ${L(lang, "تحدي", "challenge", "défi")}` },
          ]} />
      </div>
      <div className="mt-2 overflow-x-auto no-scrollbar">
        <Segmented value={register} onChange={(v) => { setRegister(v as StreetRegister | "all"); setShown(30); }}
          options={[
            { value: "all", label: L(lang, "كل المقامات", "All registers", "Tous") },
            { value: "safe", label: regLabel(lang, "safe") },
            { value: "street", label: regLabel(lang, "street") },
            { value: "understand", label: regLabel(lang, "understand") },
          ]} />
      </div>
      <div className="grid gap-2.5 mt-4">
        {list.slice(0, shown).map((e) => (
          <DeepCard key={e.id} e={e} lang={lang} state={state} update={update} onWord={onWord} />
        ))}
        {list.length === 0 && <Empty title={L(lang, "ما لقينا والو", "Nothing found.", "Rien trouvé.")} />}
      </div>
      {list.length > shown && (
        <Btn variant="secondary" className="mt-4 w-full" onClick={() => setShown(shown + 30)}>
          {L(lang, "بين المزيد", "Show more", "Voir plus")} ({list.length - shown})
        </Btn>
      )}
    </div>
  );
}

/* ---------------- long season ---------------- */

export function SeasonList({ lang, state, onExit, onOpen }: {
  lang: HelpLang; state: ProgressState; onExit: () => void; onOpen: (id: string) => void;
}) {
  const stats = useMemo(() => seasonStats(), []);
  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
      <Heading title={L(lang, "موسم الحومة", "The neighbourhood season", "La saison du quartier")} />
      <Meta className="mt-1">
        {L(lang,
          `${stats.episodes} حلقة طويلة، ${stats.scenes} مشهد، الشخصيات كتكبر واختياراتك كترجع ليك`,
          `${stats.episodes} long episodes, ${stats.scenes} scenes, characters grow and your choices come back.`,
          `${stats.episodes} épisodes longs, ${stats.scenes} scènes.`)}
      </Meta>
      <Panel className="mt-4">
        <div className="divide-y divide-line">
          {streetSeason.map((ep) => {
            const prog = state.streetSeasonProgress?.[ep.id];
            return (
              <Row key={ep.id} onClick={() => onOpen(ep.id)}
                title={`${ep.number}. ${lang === "darija" ? ep.titleDarija : ep.titleFr}`}
                meta={`${ep.level} · ${ep.scenes.length} ${L(lang, "مشهد", "scenes", "scènes")} · ${lang === "darija" ? ep.summaryDarija : ep.titleFr}`}
                trailing={prog?.done
                  ? <Stars n={prog.best >= 90 ? 3 : prog.best >= 70 ? 2 : 1} />
                  : <span aria-hidden className="text-muted">›</span>} />
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

export function SeasonReader({ id, lang, state, update, onExit, onWord }: {
  id: string; lang: HelpLang; state: ProgressState; update: Update; onExit: () => void; onWord: OnWord;
}) {
  const ep = streetSeason.find((e) => e.id === id) ?? streetSeason[0];
  const [sceneIdx, setSceneIdx] = useState(0);
  const [revealed, setRevealed] = useState(4);
  const [choices, setChoices] = useState<Record<string, number>>({});
  const [challengeText, setChallengeText] = useState("");
  const [finished, setFinished] = useState(false);
  const scene = ep.scenes[Math.min(sceneIdx, ep.scenes.length - 1)];
  const last = sceneIdx >= ep.scenes.length - 1;
  const darija = lang === "darija";

  function finish() {
    setFinished(true);
    update((s) => withSeasonResult(s, ep.id, 100, 30));
  }

  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "موسم الحومة", "The season", "La saison")}</Btn>
      <Heading title={`${ep.number}. ${darija ? ep.titleDarija : ep.titleFr}`} />
      <Meta className="mt-1">{ep.level} · {darija ? ep.summaryDarija : ep.titleFr}</Meta>
      {ep.callbackDarija && darija && (
        <Panel className="mt-3"><p dir="rtl" lang="ar" className="font-semibold">{ep.callbackDarija}</p></Panel>
      )}
      <div className="flex items-center gap-3 mt-3">
        <div className="flex-1"><Progress value={(sceneIdx + 1) / ep.scenes.length} /></div>
        <span className="font-semibold text-muted text-sm">{sceneIdx + 1}/{ep.scenes.length}</span>
      </div>

      {!finished ? (
        <>
          <Panel className="mt-4" title={darija ? scene.placeDarija : ep.titleFr}>
            <div className="grid gap-3">
              {scene.lines.slice(0, revealed).map((line, i) => (
                <div key={i} className={line.speaker === "Adam" ? "text-right" : ""}>
                  <div className="text-xs font-semibold text-muted">{personalize(line.speaker)}</div>
                  <div className={`inline-block rounded-2xl px-3 py-2 font-semibold break-words ${line.speaker === "Adam" ? "bg-primary text-onPrimary" : "bg-surface2"}`}>
                    <TapText text={line.fr} onWord={onWord} />
                  </div>
                  {line.noteDarija && darija && (
                    <p dir="rtl" lang="ar" className="text-sm font-semibold text-muted mt-1">{line.noteDarija}</p>
                  )}
                </div>
              ))}
            </div>
            {revealed < scene.lines.length && (
              <Btn variant="secondary" className="mt-3 w-full" onClick={() => setRevealed(revealed + 4)}>
                {L(lang, "كمل المشهد", "Continue the scene", "Continuer la scène")}
              </Btn>
            )}
            {scene.choice && revealed >= scene.lines.length && (
              <div className="mt-4 grid gap-2">
                <p dir="auto" className="font-semibold">{darija ? scene.choice.promptDarija : "Que dis-tu ?"}</p>
                {scene.choice.options.map((opt, i) => {
                  const picked = choices[scene.id] === i;
                  return (
                    <div key={i}>
                      <Btn variant={picked ? "primary" : "secondary"} className="w-full"
                        onClick={() => {
                          setChoices({ ...choices, [scene.id]: i });
                          update((s) => withStreetChoice(s, `${ep.id}:${scene.id}`, opt.flag));
                        }}>
                        « {personalize(opt.fr)} »
                      </Btn>
                      {picked && darija && (
                        <p dir="rtl" lang="ar" className="font-semibold text-muted mt-1">{opt.resultDarija}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>

          <Panel className="mt-4" title={L(lang, "عبارات هاد الحلقة", "Key phrases", "Phrases clés")}>
            <div className="divide-y divide-line">
              {ep.keyPhrases.map((k, i) => (
                <div key={i} className="py-2 flex flex-wrap items-center gap-2">
                  <span className="font-semibold break-words">« <TapText text={k.fr} onWord={onWord} /> »</span>
                  <RegPill lang={lang} register={k.register === "formal" ? "safe" : k.register} />
                  {darija && <span dir="rtl" lang="ar" className="font-semibold text-muted">{k.meaningDarija}</span>}
                  <span className="ml-auto">
                    <AddToDictionaryButton lang={lang} state={state} update={update}
                      input={{ fr: k.fr, pos: "expression", darija: k.meaningDarija, english: "", defFr: k.fr, example: k.fr, source: "فرنسية الشارع والعبارات" }} />
                  </span>
                </div>
              ))}
            </div>
          </Panel>

          <div className="flex flex-wrap gap-2 mt-4">
            {sceneIdx > 0 && (
              <Btn variant="secondary" onClick={() => { setSceneIdx(sceneIdx - 1); setRevealed(4); }}>
                {L(lang, "المشهد اللي قبل", "Previous scene", "Scène précédente")}
              </Btn>
            )}
            {!last ? (
              <Btn variant="primary" onClick={() => { setSceneIdx(sceneIdx + 1); setRevealed(4); }}>
                {L(lang, "المشهد الجاي", "Next scene", "Scène suivante")}
              </Btn>
            ) : (
              <Btn variant="primary" onClick={finish}>
                {L(lang, "سالي الحلقة", "Finish the episode", "Terminer l'épisode")} · +30 XP
              </Btn>
            )}
          </div>
        </>
      ) : (
        <Panel className="mt-4" title={L(lang, "تحدي الهضرة", "Speaking challenge", "Défi oral")}>
          <CompanionBubble lang={lang} mood="celebrating" size={52}
            line={L(lang, "ساليتي الحلقة. دابا دورك تهضر بصوتك", "Episode done. Now speak in your own voice.", "Épisode terminé. À toi de parler.")} />
          {darija && <p dir="rtl" lang="ar" className="font-semibold mt-2">{ep.challenge.promptDarija}</p>}
          <textarea value={challengeText} onChange={(e) => setChallengeText(e.target.value)} rows={3}
            placeholder={L(lang, "كتب جوابك هنا من بعد ما تقولو بصوت عالي", "Write your answer after saying it aloud", "Écris ta réponse après l'avoir dite")}
            className="mt-3 w-full rounded-xl border border-line bg-surface2 px-4 py-3 text-base font-semibold outline-none focus:border-muted" />
          <div className="grid gap-1 mt-3">
            <Meta>{L(lang, "جمل تعاونك:", "Lines to help you:", "Phrases pour t'aider :")}</Meta>
            {ep.challenge.model.map((m, i) => (
              <p key={i} className="font-semibold break-words">« <TapText text={m} onWord={onWord} /> »</p>
            ))}
          </div>
          <Btn variant="primary" className="mt-4" onClick={onExit}>
            {L(lang, "رجع للحلقات", "Back to episodes", "Retour aux épisodes")}
          </Btn>
        </Panel>
      )}
    </div>
  );
}

/* ---------------- simulations ---------------- */

export function Simulations({ lang, state, update, onExit, onWord, onMistake }: {
  lang: HelpLang; state: ProgressState; update: Update; onExit: () => void; onWord: OnWord;
  onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
}) {
  const [simId, setSimId] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [text, setText] = useState("");
  const [help, setHelp] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; close: boolean; wrongRegister: boolean } | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const sim = situationSimulations.find((s) => s.id === simId);
  const darija = lang === "darija";

  if (!sim) {
    return (
      <div className="pb-10">
        <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
        <Heading title={L(lang, "محاكاة المواقف", "Situation simulations", "Simulations")} />
        <Meta className="mt-1">
          {L(lang, "مواقف حقيقية: القهوة، الخدمة، الزنقة، الهاتف، مشكل مع غريب. جاوب وكيتصحح ليك المقام",
            "Real situations: café, work, street, phone, a problem with a stranger. Answer and get register feedback.",
            "Situations réelles avec correction du registre.")}
        </Meta>
        <Panel className="mt-4" count={situationSimulations.length}>
          <div className="divide-y divide-line">
            {situationSimulations.map((s) => {
              const prog = state.streetSimProgress?.[s.id];
              return (
                <Row key={s.id}
                  onClick={() => { setSimId(s.id); setStep(0); setScore(0); setDone(false); setFeedback(null); setText(""); setHelp(0); }}
                  title={darija ? s.titleDarija : s.titleDarija}
                  meta={`${s.level} · ${s.steps.length} ${L(lang, "خطوة", "steps", "étapes")}${darija ? ` · ${s.goalDarija}` : ""}`}
                  trailing={prog?.done ? <Stars n={prog.best >= 90 ? 3 : prog.best >= 70 ? 2 : 1} />
                    : <span aria-hidden className="text-muted">›</span>} />
              );
            })}
          </div>
        </Panel>
      </div>
    );
  }

  const cur = sim.steps[Math.min(step, sim.steps.length - 1)];
  function check() {
    if (!sim || feedback) return;
    const r = checkSimAnswer(text, sim, step);
    setFeedback(r);
    if (r.correct) setScore(score + 1);
    else onMistake?.({ prompt: cur.npcFr, yourAnswer: text, correct: cur.expectedFr[0] });
  }
  function next() {
    if (!sim) return;
    if (step + 1 >= sim.steps.length) {
      const pct = Math.round(((score + (feedback?.correct ? 0 : 0)) / sim.steps.length) * 100);
      update((s) => withSimResult(s, sim.id, Math.max(pct, Math.round((score / sim.steps.length) * 100)), 20));
      setDone(true);
    } else {
      setStep(step + 1); setText(""); setHelp(0); setFeedback(null);
    }
  }

  return (
    <div className="pb-10">
      <Btn variant="link" onClick={() => setSimId(null)}>← {L(lang, "محاكاة المواقف", "Simulations", "Simulations")}</Btn>
      <Heading title={sim.titleDarija} />
      <Meta className="mt-1">{sim.level}{darija ? ` · ${sim.settingDarija} ${sim.goalDarija}` : ""}</Meta>
      <div className="flex items-center gap-3 mt-3">
        <div className="flex-1"><Progress value={(step + (done ? 1 : 0)) / sim.steps.length} /></div>
        <span className="font-semibold text-muted text-sm">{Math.min(step + 1, sim.steps.length)}/{sim.steps.length}</span>
      </div>
      {done ? (
        <Panel className="mt-4">
          <CompanionBubble lang={lang} mood="celebrating" size={52}
            line={L(lang, `ساليتي الموقف: ${score}/${sim.steps.length}`, `Simulation done: ${score}/${sim.steps.length}`, `Simulation terminée : ${score}/${sim.steps.length}`)} />
          <Btn variant="primary" className="mt-3" onClick={() => setSimId(null)}>
            {L(lang, "موقف آخر", "Another situation", "Autre situation")}
          </Btn>
        </Panel>
      ) : (
        <Panel className="mt-4">
          <div className="text-xs font-semibold text-muted">{L(lang, "هو كيقول:", "They say:", "Il dit :")}</div>
          <p className="font-semibold text-xl break-words mt-1">« <TapText text={cur.npcFr} onWord={onWord} /> »</p>
          {darija && <p dir="rtl" lang="ar" className="font-semibold text-muted mt-2">{cur.hintDarija}</p>}
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} disabled={Boolean(feedback)}
            placeholder={L(lang, "قول جوابك بصوت عالي، من بعد كتبو هنا", "Say your answer aloud, then write it here", "Dis ta réponse, puis écris-la")}
            className="mt-3 w-full rounded-xl border border-line bg-surface2 px-4 py-3 text-base font-semibold outline-none focus:border-muted" />
          {help >= 1 && (
            <p className="font-semibold text-muted mt-2 break-words">
              {cur.expectedFr[0].split(/\s+/).slice(0, help === 1 ? 2 : 99).join(" ")}…
            </p>
          )}
          {feedback && (
            <div className="mt-3 grid gap-1">
              <CompanionBubble lang={lang} mood={feedback.correct ? "happy" : "thinking"} size={52}
                line={feedback.wrongRegister
                  ? L(lang, "المعنى مفهوم، ولكن المقام غلط مع هاد الشخص", "Understood, but wrong register for this person.", "Compris, mais mauvais registre.")
                  : feedback.correct
                    ? L(lang, "صحيح، والمقام مناسب", "Correct, and the register fits.", "Correct, bon registre.")
                    : feedback.close
                      ? L(lang, "قريبة. شوف الجواب الصحيح وعاودو بصوتك", "Close. See the right answer and say it aloud.", "Presque. Vois la bonne réponse.")
                      : L(lang, "ماشي مشكل. شوف الجواب وعاودو بصوتك", "No problem. See the answer and say it aloud.", "Pas grave. Vois la réponse.")} />
              <p className="font-semibold break-words">« <TapText text={cur.expectedFr[0]} onWord={onWord} /> »</p>
              {darija && <p dir="rtl" lang="ar" className="font-semibold text-muted">{cur.registerNoteDarija}</p>}
              {cur.wrongRegisterFr && (
                <p className="font-semibold text-bad break-words">
                  {L(lang, "ما تقولش هنا: ", "Do not say here: ", "À éviter ici : ")}« {cur.wrongRegisterFr} »
                </p>
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-2 mt-3">
            {!feedback ? (
              <>
                <Btn variant="primary" onClick={check}>{L(lang, "تحقق", "Check", "Vérifier")}</Btn>
                <Btn variant="secondary" onClick={() => setHelp(Math.min(2, help + 1))}>
                  {L(lang, "عاوني نجاوب", "Help me answer", "Aide-moi")}
                </Btn>
              </>
            ) : (
              <Btn variant="primary" onClick={next}>
                {step + 1 >= sim.steps.length
                  ? L(lang, "سالي", "Finish", "Terminer")
                  : L(lang, "الخطوة الجاية", "Next step", "Étape suivante")}
              </Btn>
            )}
          </div>
        </Panel>
      )}
    </div>
  );
}

/* ---------------- quick reply ---------------- */

export function QuickReply({ lang, update, onExit, onMistake }: {
  lang: HelpLang; state: ProgressState; update: Update; onExit: () => void;
  onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
}) {
  const [round, setRound] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- round reshuffles
  const items = useMemo(() => quickReplyRound(10), [round]);
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<{ correct: boolean; close: boolean } | null>(null);
  const [score, setScore] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);
  const started = useRef(Date.now());
  const item = items[Math.min(idx, items.length - 1)];
  const darija = lang === "darija";

  useEffect(() => {
    if (done) return;
    const t = setInterval(() => setSeconds(Math.floor((Date.now() - started.current) / 1000)), 500);
    return () => clearInterval(t);
  }, [done, round]);

  function check() {
    if (feedback) return;
    const r = checkQuickReply(text, item);
    setFeedback(r);
    if (r.correct) setScore(score + 1);
    else onMistake?.({ prompt: item.npcFr, yourAnswer: text, correct: item.answersFr[0] });
  }
  function next() {
    if (idx + 1 >= items.length) {
      update((s) => withSimResult(s, "quick-reply", Math.round((score / items.length) * 100), 20));
      setDone(true);
    } else { setIdx(idx + 1); setText(""); setFeedback(null); }
  }

  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
      <Heading title={L(lang, "تحدي الرد السريع", "Quick-reply challenge", "Défi réponse rapide")} />
      <Meta className="mt-1">
        {L(lang, "سمع الموقف وجاوب بسرعة، بحال الحقيقة", "Hear the situation and answer fast, like real life.", "Réponds vite, comme en vrai.")}
        {" "}· {seconds}s · {Math.min(idx + 1, items.length)}/{items.length}
      </Meta>
      {done ? (
        <Panel className="mt-4">
          <CompanionBubble lang={lang} mood="celebrating" size={52}
            line={L(lang, `ساليتي: ${score}/${items.length} في ${seconds} ثانية`, `Done: ${score}/${items.length} in ${seconds}s`, `Terminé : ${score}/${items.length} en ${seconds}s`)} />
          <Btn variant="primary" className="mt-3" onClick={() => {
            setRound(round + 1); setIdx(0); setScore(0); setDone(false); setFeedback(null); setText("");
            started.current = Date.now(); setSeconds(0);
          }}>{L(lang, "جولة أخرى", "Another round", "Autre manche")}</Btn>
        </Panel>
      ) : (
        <Panel className="mt-4">
          {darija && <p dir="rtl" lang="ar" className="font-semibold text-muted">{item.situationDarija}</p>}
          <p className="font-semibold text-xl break-words mt-1">« {personalize(item.npcFr)} »</p>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} disabled={Boolean(feedback)}
            placeholder={L(lang, "جاوب بسرعة بصوت عالي، من بعد كتب", "Answer fast aloud, then write", "Réponds vite à voix haute, puis écris")}
            className="mt-3 w-full rounded-xl border border-line bg-surface2 px-4 py-3 text-base font-semibold outline-none focus:border-muted" />
          {feedback && (
            <div className="mt-3 grid gap-1">
              <p className="font-semibold">{feedback.correct
                ? L(lang, "صحيح وسريع", "Correct and fast.", "Correct et rapide.")
                : L(lang, "شوف الجواب وعاودو بصوتك", "See the answer and say it aloud.", "Vois la réponse et dis-la.")}</p>
              <p className="font-semibold break-words">« {item.answersFr[0]} »</p>
            </div>
          )}
          <div className="flex flex-wrap gap-2 mt-3">
            {!feedback
              ? <Btn variant="primary" onClick={check}>{L(lang, "تحقق", "Check", "Vérifier")}</Btn>
              : <Btn variant="primary" onClick={next}>
                  {idx + 1 >= items.length ? L(lang, "سالي", "Finish", "Terminer") : L(lang, "الجاي", "Next", "Suivant")}
                </Btn>}
          </div>
        </Panel>
      )}
    </div>
  );
}

/* ---------------- register map ---------------- */

export function RegisterMap({ lang, onExit, onWord }: { lang: HelpLang; onExit: () => void; onWord: OnWord }) {
  const [audience, setAudience] = useState(registerMap[0].audience);
  const guide = registerMap.find((g) => g.audience === audience) ?? registerMap[0];
  const darija = lang === "darija";
  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
      <Heading title={L(lang, "خريطة المقامات", "Register map", "Carte des registres")} />
      <Meta className="mt-1">
        {L(lang, "شنو يتقال وشنو ما يتقالش، على حساب الشخص اللي قدامك",
          "What to say and what not to say, depending on who is in front of you.",
          "Que dire selon la personne en face.")}
      </Meta>
      <div className="mt-3 overflow-x-auto no-scrollbar">
        <Segmented value={audience} onChange={(v) => setAudience(v as typeof audience)}
          options={registerMap.map((g) => ({ value: g.audience, label: g.titleDarija }))} />
      </div>
      {darija && (
        <div className="grid gap-3 mt-4 md:grid-cols-2">
          <Panel title="قول هاد الشي">
            <ul dir="rtl" lang="ar" className="grid gap-1 font-semibold">
              {guide.sayDarija.map((s, i) => <li key={i}>✓ {s}</li>)}
            </ul>
          </Panel>
          <Panel title="تجنب هاد الشي">
            <ul dir="rtl" lang="ar" className="grid gap-1 font-semibold">
              {guide.avoidDarija.map((s, i) => <li key={i}>✗ {s}</li>)}
            </ul>
          </Panel>
        </div>
      )}
      <Panel className="mt-4" count={guide.examples.length}>
        <div className="divide-y divide-line">
          {guide.examples.map((ex, i) => (
            <div key={i} className="py-3 grid gap-1">
              <p className="font-semibold break-words">
                <span className="text-muted">{L(lang, "المناسبة هنا: ", "Fits here: ", "Adapté ici : ")}</span>
                « <TapText text={ex.safeFr} onWord={onWord} /> »
              </p>
              <p className="font-semibold text-muted break-words">
                <span>{L(lang, "المقارنة: ", "Compare: ", "À comparer : ")}</span>
                « <TapText text={ex.streetFr} onWord={onWord} /> »
              </p>
              {darija && <p dir="rtl" lang="ar" className="font-semibold text-muted">{ex.noteDarija}</p>}
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

/* ---------------- outside missions + path ---------------- */

export function OutsideMissions({ lang, state, update, onExit, onWord }: {
  lang: HelpLang; state: ProgressState; update: Update; onExit: () => void; onWord: OnWord;
}) {
  const today = dayKey(new Date());
  const mission = useMemo(() => outsideMissionForDay(today), [today]);
  const [note, setNote] = useState("");
  const reported = state.streetMissionReports?.[`${today}:${mission.id}`];
  const darija = lang === "darija";
  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
      <Heading title={L(lang, "مهمات حقيقية برا", "Real outside missions", "Missions réelles dehors")} />
      <Meta className="mt-1">
        {L(lang, "عبارة وحدة تستعملها اليوم في الحقيقة، وترجع تحكي شنو وقع",
          "One phrase to really use outside today, then come back and tell what happened.",
          "Une phrase à utiliser dehors, puis raconte.")}
      </Meta>
      <Panel className="mt-4" title={L(lang, "مهمة اليوم", "Today's mission", "Mission du jour")}>
        {darija && <p dir="rtl" lang="ar" className="font-semibold">{mission.missionDarija}</p>}
        <p className="font-semibold text-xl break-words mt-2">« <TapText text={mission.phraseFr} onWord={onWord} /> »</p>
        {darija && <p dir="rtl" lang="ar" className="font-semibold text-muted mt-2">{mission.reportPromptDarija}</p>}
        {reported ? (
          <p className="font-semibold mt-3">{L(lang, "حكيتي اليوم ✓", "Reported today ✓", "Raconté aujourd'hui ✓")} {reported}</p>
        ) : (
          <>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2}
              placeholder={L(lang, "شنو وقع؟ كتب جملة وحدة", "What happened? Write one line.", "Que s'est-il passé ? Une ligne.")}
              className="mt-3 w-full rounded-xl border border-line bg-surface2 px-4 py-3 text-base font-semibold outline-none focus:border-muted" />
            <Btn variant="primary" className="mt-3" onClick={() => { haptic(16); update((s) => withMissionReport(s, mission.id, note || "درتها", today)); }}>
              {L(lang, "درتها، هاشنو وقع", "I did it, here is what happened", "Je l'ai fait")} · +20 XP
            </Btn>
          </>
        )}
      </Panel>
      <Panel className="mt-4" title={L(lang, "مهمات أخرى", "More missions", "Autres missions")} count={outsideMissions.length}>
        <div className="divide-y divide-line">
          {outsideMissions.slice(0, 12).map((m) => (
            <Row key={m.id} title={darija ? m.missionDarija : m.phraseFr} meta={`« ${m.phraseFr} »`} />
          ))}
        </div>
      </Panel>
    </div>
  );
}

export function StreetPath({ lang, state, onExit }: { lang: HelpLang; state: ProgressState; onExit: () => void }) {
  const stages = pathStageStates(state);
  const darija = lang === "darija";
  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
      <Heading title={L(lang, "طريق الشارع", "The street path", "Le chemin de la rue")} />
      <Meta className="mt-1">
        {L(lang, "من الأساسي حتى المتقدم، مرحلة بعد مرحلة بلا ضياع",
          "From basic to advanced, stage by stage without getting lost.",
          "Du débutant à l'avancé, étape par étape.")}
      </Meta>
      <Panel className="mt-4">
        <div className="divide-y divide-line">
          {stages.map(({ stage, unlocked, done }, i) => (
            <Row key={stage.id}
              leading={<span className="font-semibold text-muted w-6 text-center">{done ? "✓" : i + 1}</span>}
              title={darija ? stage.titleDarija : stage.titleDarija}
              meta={darija ? `${stage.descDarija} ${unlocked ? "" : stage.unlockDarija}` : stage.focus}
              trailing={<span className="font-semibold text-muted text-sm">
                {done ? L(lang, "ساليتيها", "Done", "Terminé")
                  : unlocked ? L(lang, "مفتوحة", "Open", "Ouvert")
                    : L(lang, "مسدودة", "Locked", "Fermé")}
              </span>} />
          ))}
        </div>
      </Panel>
    </div>
  );
}
