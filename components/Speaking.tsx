"use client";

/**
 * 🗣️ Ana li kandwi — first-person speaking rehearsal.
 * First-person scripts: lines YOU speak, to memorize answers
 * for the recruiter call, the interview, work and daily life.
 * No audio (his rule): he reads aloud himself, chunk by chunk.
 * Orbit blocks only, quiet chrome; color = tense/state only.
 */
import { useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { withMistake, withSpeakingResult, withStreakTouch, withXp, dayKey } from "../lib/storage";
import { enroll } from "../lib/guided";
import { darijaAr, pick as L } from "../lib/i18n";
import { speakingScripts, emergencyPhrases, type SpeakingScript, type ScriptLine } from "../data/speaking-scripts";
import { fillSlots, clozeLine, checkRecall, shuffleDeterministic, scriptById } from "../lib/speaking";
import { getPersonalName } from "../lib/identity";
import { Btn, Card, CountPill, Empty, Figure, Heading, Meta, Panel, PanelTitle, Pill, Progress, Row, Segmented } from "./ui";

type Update = (fn: (s: ProgressState) => ProgressState) => void;

const TENSE_LABEL: Record<string, { emoji: string; fr: string }> = {
  present: { emoji: "🟢", fr: "Présent" },
  passeCompose: { emoji: "🟠", fr: "Passé composé" },
  futurSimple: { emoji: "🔵", fr: "Futur simple" },
  imparfait: { emoji: "🟣", fr: "Imparfait" },
  conditionnel: { emoji: "🟡", fr: "Conditionnel" },
  imperatif: { emoji: "🔴", fr: "Impératif" },
  mixte: { emoji: "⚪", fr: "Mixte" },
};

const SITUATIONS = [
  { id: "appel", emoji: "📞", darija: "مكالمة مسؤول التوظيف / الوكالة", en: "Recruiter / agency call", fr: "Appel recruteur / agence" },
  { id: "entretien", emoji: "🤝", darija: "مقابلة الخدمة", en: "Job interview", fr: "Entretien d'embauche" },
  { id: "travail", emoji: "🍽️", darija: "في الخدمة", en: "At work", fr: "Au travail" },
  { id: "vie", emoji: "🏠", darija: "الحياة اليومية", en: "Daily life", fr: "Vie quotidienne" },
] as const;

function profileOf(state: ProgressState) {
  const p = state.scriptProfile ?? { prenom: "", metier: "", ville: "", experience: "", telephone: "" };
  return {
    prenom: p.prenom || undefined,
    metier: p.metier || undefined,
    ville: p.ville || undefined,
    experience: p.experience || undefined,
    telephone: p.telephone || undefined,
  };
}

function lineText(state: ProgressState, script: SpeakingScript, line: ScriptLine): string {
  const mine = state.myScriptLines?.[`${script.id}:${line.id}`];
  return mine && mine.trim() ? mine : fillSlots(line.fr, profileOf(state));
}

/* ---------------- Hub ---------------- */

export function SpeakingHub({
  lang,
  state,
  update,
  onOpenScript,
  onExit,
}: {
  lang: HelpLang;
  state: ProgressState;
  update: Update;
  onOpenScript: (id: string) => void;
  onExit: () => void;
}) {
  const [showProfile, setShowProfile] = useState(false);
  const done = speakingScripts.filter((s) => state.speakingProgress?.[s.id]?.done).length;
  const p = state.scriptProfile ?? { prenom: "", metier: "", ville: "", experience: "", telephone: "" };
  const setField = (k: keyof typeof p, v: string) =>
    update((s) => ({ ...s, scriptProfile: { ...s.scriptProfile, [k]: v } }));

  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "Histoires", "Stories", "Histoires")}</Btn>
      <Heading
        title={`${L(lang, "Ana li kandwi", "I am the one speaking", "C'est moi qui parle")}`}
      />

      <div className="flex items-center gap-3 mt-4">
        <Figure value={`${done}/${speakingScripts.length}`} label={L(lang, "scripts t7afdou", "scripts mastered", "scripts maîtrisés")} />
        <div className="flex-1"><Progress value={speakingScripts.length ? done / speakingScripts.length : 0} /></div>
      </div>

      {/* Emergency phrases, pinned */}
      <Panel className="mt-4" title={<>{L(lang, "Phrases dyal secours — 7fadhom lawal", "Emergency phrases — learn these first", "Phrases de secours — apprends-les d'abord")}</>}>
        <div className="divide-y divide-line">
          {emergencyPhrases.map((e, i) => (
            <Row
              key={i}
              title={<span className="font-semibold">« {e.fr} »</span>}
              meta={<>{L(lang, e.darija, e.en, e.oral)}</>}
            />
          ))}
        </div>
      </Panel>

      {/* Personalization */}
      <Panel className="mt-4">
        <div className="flex items-center gap-3">
          <PanelTitle className="flex-1">{L(lang, "Les infos dyalek f scripts", "Your info inside the scripts", "Tes infos dans les scripts")}</PanelTitle>
          <Btn variant="small" onClick={() => setShowProfile(!showProfile)} className="min-h-[44px]">
            {showProfile ? L(lang, "Sedd", "Close", "Fermer") : L(lang, "Bdel", "Edit", "Modifier")}
          </Btn>
        </div>
        <Meta className="mt-1">
          {L(lang,
            "Smiytek, métier, ville, expérience w téléphone kaydkhlo automatiquement f jawabatek.",
            "Your name, job, city, experience and phone go into your answers automatically.",
            "Ton prénom, métier, ville, expérience et téléphone entrent automatiquement dans tes réponses.")}
        </Meta>
        {showProfile && (
          <div className="grid sm:grid-cols-2 gap-3 mt-3">
            <datalist id="cv-metiers">
              <option value="vendeur au comptoir" />
              <option value="livreur coursier" />
              <option value="plongeur" />
              <option value="équipier de nuit" />
              <option value="étudiant polyvalent" />
            </datalist>
            {([
              ["prenom", L(lang, "الاسم ديالي", "My name", "Mon prénom"), getPersonalName() ?? "Adam"],
              ["metier", L(lang, "المهنة", "Job", "Métier"), "plongeur"],
              ["ville", L(lang, "المدينة", "City", "Ville"), "Paris"],
              ["experience", L(lang, "التجربة", "Experience", "Expérience"), "deux ans d'expérience"],
              ["telephone", L(lang, "الهاتف", "Phone", "Téléphone"), "06 00 00 00 00"],
            ] as const).map(([k, label, ph]) => (
              <label key={k} className="block">
                <span className="t-meta block mb-1">{label}</span>
                <input
                  {...(k === "metier" ? { list: "cv-metiers" } : {})}
                  value={p[k]}
                  onChange={(e) => setField(k, e.target.value)}
                  placeholder={ph}
                  className="w-full min-h-[48px] rounded-[var(--r)] border border-line bg-surface2 px-3 py-2 text-ink outline-none focus:border-ink"
                />
              </label>
            ))}
          </div>
        )}
      </Panel>

      {SITUATIONS.map((sit) => {
        const scripts = speakingScripts.filter((s) => s.situation === sit.id);
        if (!scripts.length) return null;
        return (
          <div key={sit.id} className="mt-6">
            <PanelTitle count={scripts.length}>{L(lang, sit.darija, sit.en, sit.fr)}</PanelTitle>
            <Panel className="mt-2" bodyClassName="divide-y divide-line">
              {scripts.map((s, si) => {
                const prog = state.speakingProgress?.[s.id];
                return (
                  <Row
                    key={s.id}
                    onClick={() => onOpenScript(s.id)}
                    leading={<span className="w-8 h-8 rounded-full bg-surface2 flex items-center justify-center font-semibold text-sm shrink-0">{prog?.done ? "✓" : si + 1}</span>}
                    title={<>{L(lang, s.titleDarija, s.titleEn, s.titleFr)} <Pill>{s.level}</Pill></>}
                    meta={<>{s.lines.length} {L(lang, "jawab dyalek", "of your answers", "de tes réponses")}{prog?.modes?.length ? ` · ${prog.modes.length}/6 modes` : ""}</>}
                    trailing={prog?.done
                      ? <Pill tone="ok">✓ {prog.best}%</Pill>
                      : prog
                        ? <CountPill>{prog.best}%</CountPill>
                        : <span aria-hidden className="text-muted">›</span>}
                  />
                );
              })}
            </Panel>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Script player ---------------- */

type Mode = "lire" | "cloze" | "ordre" | "kteb" | "roleplay" | "flash";

const MODES: { id: Mode; emoji: string; darija: string; en: string; fr: string }[] = [
  { id: "lire", emoji: "📖", darija: "9ra b soutek", en: "Read aloud", fr: "Lis à voix haute" },
  { id: "cloze", emoji: "🕳️", darija: "Kammel lkelma", en: "Fill the word", fr: "Complète le mot" },
  { id: "ordre", emoji: "🔀", darija: "Rtab ljoumal", en: "Reorder lines", fr: "Remets en ordre" },
  { id: "kteb", emoji: "✍️", darija: "Kteb mn rassek", en: "Write from memory", fr: "Écris de mémoire" },
  { id: "roleplay", emoji: "🎭", darija: "Roleplay", en: "Roleplay", fr: "Jeu de rôle" },
  { id: "flash", emoji: "🃏", darija: "Flashcards SRS", en: "Flashcards SRS", fr: "Cartes SRS" },
];

export function ScriptPlayer({
  scriptId,
  lang,
  state,
  update,
  onExit,
}: {
  scriptId: string;
  lang: HelpLang;
  state: ProgressState;
  update: Update;
  onExit: () => void;
}) {
  const script = scriptById(scriptId);
  const [mode, setMode] = useState<Mode>("lire");
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(0); // chunks revealed (lire) / lines shown
  const [oral, setOral] = useState(false);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState<ReturnType<typeof checkRecall> | null>(null);
  const [scores, setScores] = useState<number[]>([]);
  const [finished, setFinished] = useState<number | null>(null);
  const [orderPick, setOrderPick] = useState<string[]>([]);
  const [flashFlip, setFlashFlip] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState("");
  const [seed] = useState(() => Math.floor(Math.random() * 100000));

  const lines = useMemo(() => {
    if (!script) return [];
    return mode === "roleplay" ? shuffleDeterministic(script.lines, seed) : script.lines;
  }, [script, mode, seed]);

  if (!script) {
    return <Empty icon="🦊" title={L(lang, "Script ma l9inach", "Script not found", "Script introuvable")} />;
  }
  const line = lines[Math.min(idx, lines.length - 1)];
  const today = dayKey(new Date());

  const reset = (m: Mode) => {
    setMode(m); setIdx(0); setRevealed(0); setTyped(""); setChecked(null);
    setScores([]); setFinished(null); setOrderPick([]); setFlashFlip(false); setEditing(false);
  };

  const finishMode = (allScores: number[]) => {
    const pct = allScores.length ? Math.round((allScores.reduce((a, b) => a + b, 0) / allScores.length) * 100) : 100;
    setFinished(pct);
    update((s) => {
      let next = withSpeakingResult(s, script.id, mode, pct);
      next = enroll(next, script.lines.map((l) => ({
        id: `phrase:script:${script.id}:${l.id}`,
        kind: "phrase" as const,
        front: lineText(s, script, l),
        back: l.en, backDarija: l.darija, backFr: l.frFacile,
        source: script.titleFr,
      })));
      return withStreakTouch(withXp(next, Math.max(5, Math.round(pct / 4)), today), today);
    });
  };

  const advance = (score: number) => {
    const all = [...scores, score];
    setScores(all);
    setTyped(""); setChecked(null); setRevealed(0); setFlashFlip(false); setEditing(false);
    if (idx + 1 >= lines.length) finishMode(all);
    else setIdx(idx + 1);
  };

  const header = (
    <div>
      <Btn variant="link" onClick={onExit}>← {L(lang, "Ana li kandwi", "I am the one speaking", "C'est moi qui parle")}</Btn>
      <Heading
        title={`${L(lang, script.titleDarija, script.titleEn, script.titleFr)}`}
        subtitle={L(lang, script.introDarija, script.introEn, script.introEn)}
      />
      <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar -mx-3 px-3 sm:mx-0 sm:px-0 pb-1" role="group" aria-label="Modes">
        {MODES.map((m) => {
          const doneMode = state.speakingProgress?.[script.id]?.modes?.includes(m.id);
          return (
            <Btn
              key={m.id}
              variant="small"
              aria-pressed={mode === m.id}
              onClick={() => reset(m.id)}
              className={`shrink-0 min-h-[44px] ${mode === m.id ? "bg-primary text-onPrimary" : ""}`}
            >
              {L(lang, m.darija, m.en, m.fr)}{doneMode ? " ✓" : ""}
            </Btn>
          );
        })}
      </div>
      <Segmented
        className="mt-3"
        value={oral ? "oral" : "formal"}
        onChange={(v) => setOral(v === "oral")}
        options={[
          { value: "formal", label: `${L(lang, "Formel", "Formal", "Formel")}` },
          { value: "oral", label: `${L(lang, "Naturel (oral)", "Natural (spoken)", "Naturel (oral)")}` },
        ]}
      />
    </div>
  );

  if (finished !== null) {
    return (
      <div className="pb-10">
        {header}
        <Panel className="mt-4 text-center">
          <div className="text-6xl" aria-hidden>{finished >= 80 ? "🏆" : finished >= 50 ? "💪" : "🌱"}</div>
          <Figure className="justify-center mt-2" value={`${finished}%`} label={L(lang, MODES.find((m) => m.id === mode)!.darija, MODES.find((m) => m.id === mode)!.en, MODES.find((m) => m.id === mode)!.fr)} />
          <Meta className="justify-center mt-2">
            {L(lang,
              "Jawabatek tzadou f révision SRS — ghadi yrj3ou lik 9bel ma tnsahom.",
              "Your answers joined the SRS review — they will come back before you forget.",
              "Tes réponses sont dans la révision SRS — elles reviendront avant que tu les oublies.")}
          </Meta>
          <div className="grid sm:grid-cols-2 gap-2 mt-4">
            <Btn variant="primary" onClick={() => reset(mode)}>{L(lang, "3awed had mode", "Retry this mode", "Refaire ce mode")}</Btn>
            <Btn variant="secondary" onClick={onExit}>{L(lang, "Script akhor", "Another script", "Autre script")}</Btn>
          </div>
        </Panel>
      </div>
    );
  }

  const npcBlock = line.npc ? (
    <Card flat className="mt-4">
      <Meta>{L(lang, "Kaygol lik", "They say to you", "On te dit")}</Meta>
      <p className="font-semibold text-lg break-words">« {fillSlots(line.npc, profileOf(state))} »</p>
      <Meta>{L(lang, line.npcDarija ?? "", line.npcEn ?? "", line.npcEn ?? "")}</Meta>
    </Card>
  ) : null;

  const myLine = oral ? fillSlots(line.oral, profileOf(state)) : lineText(state, script, line);
  const tense = TENSE_LABEL[line.tense] ?? TENSE_LABEL.mixte;

  const meaningBlock = (
    <div className="mt-3 space-y-1">
      <p dir="rtl" lang="ar" className="font-semibold break-words">{darijaAr(fillSlots(line.darija, profileOf(state)))}</p>
      <Meta>{fillSlots(line.en, profileOf(state))}</Meta>
      <Meta>{fillSlots(line.frFacile, profileOf(state))}</Meta>
    </div>
  );

  let body: React.ReactNode = null;

  if (mode === "lire") {
    const chunks = line.chunks.map((c) => fillSlots(c, profileOf(state)));
    body = (
      <Panel className="mt-4">
        {npcBlock}
        <div className="flex items-center gap-2 mt-4 flex-wrap">
          <Pill>{tense.emoji} {tense.fr}</Pill>
          <Meta>{idx + 1}/{lines.length} · {L(lang, "9ra b soutek, chunk b chunk", "Read aloud, chunk by chunk", "Lis à voix haute, morceau par morceau")}</Meta>
        </div>
        <p className="font-semibold text-2xl leading-relaxed break-words mt-3">
          {chunks.map((c, i) => (
            <span key={i} className={i < revealed ? "" : "opacity-25"}>{c}{i < chunks.length - 1 ? " · " : ""}</span>
          ))}
        </p>
        {revealed >= chunks.length && (
          <>
            <p className="font-semibold text-lg break-words mt-3">« {myLine} »</p>
            {meaningBlock}
            <div className="mt-3">
              {editing ? (
                <div>
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    rows={2}
                    className="w-full rounded-[var(--r)] border border-line bg-surface2 px-3 py-2 text-ink outline-none focus:border-ink"
                    aria-label={L(lang, "Version dyalek", "Your version", "Ta version")}
                  />
                  <div className="flex gap-2 mt-2">
                    <Btn variant="small" className="min-h-[44px]" onClick={() => {
                      update((s) => ({ ...s, myScriptLines: { ...s.myScriptLines, [`${script.id}:${line.id}`]: editText } }));
                      setEditing(false);
                    }}>{L(lang, "Save version dyali", "Save my version", "Enregistrer ma version")}</Btn>
                    <Btn variant="small" className="min-h-[44px]" onClick={() => setEditing(false)}>{L(lang, "Annuler", "Cancel", "Annuler")}</Btn>
                  </div>
                </div>
              ) : (
                <Btn variant="link" onClick={() => { setEditText(myLine); setEditing(true); }}>
                  ✏️ {L(lang, "Bdelha b kalimat dyalek", "Make it your own words", "Écris-la avec tes mots")}
                </Btn>
              )}
            </div>
          </>
        )}
        <div className="grid grid-cols-2 gap-2 mt-4">
          {revealed < chunks.length ? (
            <Btn variant="primary" className="col-span-2" onClick={() => setRevealed(revealed + 1)}>
              {L(lang, "Bayyen chunk jay", "Reveal next chunk", "Montrer la suite")} ({revealed}/{chunks.length})
            </Btn>
          ) : (
            <>
              <Btn variant="secondary" onClick={() => advance(0.5)}>↺ {L(lang, "Mazal", "Still learning", "Pas encore")}</Btn>
              <Btn variant="primary" onClick={() => advance(1)}>✓ {L(lang, "Kan3refha", "I know it", "Je la sais")}</Btn>
            </>
          )}
        </div>
      </Panel>
    );
  } else if (mode === "cloze" || mode === "kteb" || mode === "roleplay") {
    const cloze = clozeLine({ ...line, fr: lineText(state, script, line) });
    const prompt = mode === "cloze" ? cloze.prompt : null;
    body = (
      <Panel className="mt-4">
        {npcBlock}
        <Meta className="mt-4">{idx + 1}/{lines.length} · {mode === "cloze"
          ? L(lang, "Kammel lkelma li na9sa, men be3d 9ra ljoumla kamla b soutek", "Fill the missing word, then read the whole sentence aloud", "Complète le mot manquant, puis lis la phrase à voix haute")
          : mode === "kteb"
            ? L(lang, "Chouf lma3na, w kteb jawabek b français mn rassek", "See the meaning, write your answer in French from memory", "Vois le sens, écris ta réponse en français de mémoire")
            : L(lang, "Jawb b7al ila nta f situation b sah — kteb w 9ra b soutek", "Answer as if you were really there — type it and read aloud", "Réponds comme si tu y étais — écris et lis à voix haute")}</Meta>
        {prompt && <p className="font-semibold text-xl break-words mt-3">« {prompt} »</p>}
        {mode !== "cloze" && meaningBlock}
        <textarea
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          rows={2}
          placeholder={L(lang, "Kteb jawabek hna…", "Write your answer here…", "Écris ta réponse ici…")}
          aria-label={L(lang, "Jawabek", "Your answer", "Ta réponse")}
          className="w-full mt-3 rounded-[var(--r)] border border-line bg-surface2 px-3 py-2 text-ink outline-none focus:border-ink"
        />
        {!checked ? (
          <Btn variant="primary" className="w-full mt-3" disabled={!typed.trim()} onClick={() => {
            const target = mode === "cloze"
              ? { ...line, fr: cloze.answers.join(" "), keywords: cloze.answers }
              : { ...line, fr: lineText(state, script, line) };
            const res = checkRecall(target, typed);
            setChecked(res);
            if (!res.ok) {
              update((s) => withMistake(s, {
                prompt: line.npc ?? script.titleFr,
                yourAnswer: typed,
                correct: lineText(s, script, line),
                skill: "conversation",
              }));
            }
          }}>
            {L(lang, "Checki jawabek", "Check my answer", "Vérifier ma réponse")}
          </Btn>
        ) : (
          <div className="mt-3">
            <Pill tone={checked.ok ? "ok" : "warning"}>{checked.ok ? "✓" : "↺"} {Math.round(checked.score * 100)}%</Pill>
            {checked.missing.length > 0 && (
              <Meta className="mt-2">{L(lang, "Na9sin", "Missing", "Manquant")} : {checked.missing.join(" · ")}</Meta>
            )}
            {checked.notes.map((n, i) => <Meta key={i} className="mt-1">{n}</Meta>)}
            <p className="font-semibold text-lg break-words mt-3">« {myLine} »</p>
            {meaningBlock}
            <Btn variant="primary" className="w-full mt-4" onClick={() => advance(checked.score)}>
              {idx + 1 >= lines.length ? L(lang, "Sali", "Finish", "Terminer") : `${L(lang, "Jawab jay", "Next answer", "Réponse suivante")} →`}
            </Btn>
          </div>
        )}
      </Panel>
    );
  } else if (mode === "ordre") {
    const shuffled = shuffleDeterministic(script.lines, seed + 7);
    const remaining = shuffled.filter((l) => !orderPick.includes(l.id));
    const doneOrder = orderPick.length === script.lines.length;
    const correctCount = orderPick.filter((id, i) => script.lines[i]?.id === id).length;
    body = (
      <Panel className="mt-4">
        <Meta>{L(lang, "9iss ljoumal b tartib dyal conversation", "Tap the lines in conversation order", "Touche les phrases dans l'ordre de la conversation")} · {orderPick.length}/{script.lines.length}</Meta>
        <div className="grid gap-2 mt-3">
          {orderPick.map((id, i) => {
            const l = script.lines.find((x) => x.id === id)!;
            const good = script.lines[i]?.id === id;
            return (
              <Card key={id} flat>
                <span className="font-semibold">{i + 1}. {lineText(state, script, l)}</span>{" "}
                <Pill tone={good ? "ok" : "warning"}>{good ? "✓" : "↺"}</Pill>
              </Card>
            );
          })}
          {remaining.map((l) => (
            <Btn key={l.id} variant="outline" className="justify-start text-left" onClick={() => setOrderPick([...orderPick, l.id])}>
              {lineText(state, script, l)}
            </Btn>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4">
          <Btn variant="secondary" onClick={() => setOrderPick([])}>↺ {L(lang, "3awed", "Restart", "Recommencer")}</Btn>
          <Btn variant="primary" disabled={!doneOrder} onClick={() => finishMode([correctCount / script.lines.length])}>
            {L(lang, "Sali", "Finish", "Terminer")} {doneOrder ? `(${correctCount}/${script.lines.length})` : ""}
          </Btn>
        </div>
      </Panel>
    );
  } else {
    // flash
    body = (
      <Panel className="mt-4">
        {npcBlock}
        <Meta className="mt-4">{idx + 1}/{lines.length} · {L(lang, "Gol jawabek b soutek, men be3d 9leb lcarte", "Say your answer aloud, then flip the card", "Dis ta réponse à voix haute, puis retourne la carte")}</Meta>
        {!flashFlip ? (
          <div className="mt-3">
            {meaningBlock}
            <Btn variant="primary" className="w-full mt-4" onClick={() => setFlashFlip(true)}>
              🃏 {L(lang, "Bayyen jawab", "Show my answer", "Montrer ma réponse")}
            </Btn>
          </div>
        ) : (
          <div className="mt-3">
            <p className="font-semibold text-2xl break-words">« {myLine} »</p>
            <Meta className="mt-2">{tense.emoji} {tense.fr} · {line.chunks.map((c) => fillSlots(c, profileOf(state))).join(" · ")}</Meta>
            <div className="grid grid-cols-2 gap-2 mt-4">
              <Btn variant="secondary" onClick={() => advance(0.4)}>↺ {L(lang, "Mazal", "Still learning", "Pas encore")}</Btn>
              <Btn variant="primary" onClick={() => advance(1)}>✓ {L(lang, "Kan3refha", "I know it", "Je la sais")}</Btn>
            </div>
          </div>
        )}
      </Panel>
    );
  }

  return (
    <div className="pb-10">
      {header}
      <div className="flex items-center gap-3 mt-4">
        <div className="flex-1"><Progress value={lines.length ? idx / lines.length : 0} /></div>
        <CountPill>{Math.min(idx + 1, lines.length)}/{lines.length}</CountPill>
      </div>
      {body}
    </div>
  );
}
