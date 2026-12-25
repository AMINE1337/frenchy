"use client";

/**
 * « Décrocher un entretien » — dialogue training Moi vs Recruteur.
 * Two modes per dialogue: « Lire un exemple » (full chat, tap a line for
 * Darija + approximate pronunciation) and « M'entraîner » (rule-based
 * recruteur: one question at a time, learner answers first, then a short
 * Darija correction + model sentence to repeat). No audio, no external AI.
 * Calm Orbit chrome; one row in Explore اهضر.
 */
import { useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { withEntretienResult, withMistake, withStreakTouch, withXp, dayKey } from "../lib/storage";
import { enroll } from "../lib/guided";
import { pick as L } from "../lib/i18n";
import { entretienDialogues, entretienKeyWords, type EntretienDialogue } from "../data/entretien";
import { lookupWord } from "../lib/lookup";
import { AddToDictionaryButton, typeLabel } from "./Dictionary";
import { inputFromLookup } from "../lib/dictionary";
import { darijaAr } from "../lib/i18n";
import {
  dialogueById, fillEntretien, helpFor, modelFor, oralFor,
  slotValues, summarize, trainingEnding, type AnswerCheck, type VisaStatus,
} from "../lib/entretien";
import { Btn, CountPill, Empty, Heading, Meta, Panel, PanelTitle, Pill, Progress, Row, Segmented, Stars } from "./ui";
import { CompanionReaction } from "./Soul";
import { VoiceRecorder } from "./VoiceRecorder";

type Update = (fn: (s: ProgressState) => ProgressState) => void;

const ENDING_LABEL: Record<string, string> = {
  entretien: "Entretien",
  cv: "CV à envoyer",
  rappel: "Rappeler",
};

/* ---------------- Hub ---------------- */

export function EntretienHub({ lang, state, update, onExit }: {
  lang: HelpLang; state: ProgressState; update: Update; onExit: () => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const done = entretienDialogues.filter((d) => state.entretienProgress?.[d.id]?.done).length;
  const profile = state.entretienProfile ?? { visaStatus: "" as VisaStatus, disponibilites: "" };
  const resume = state.entretienResume;

  if (openId) {
    return (
      <EntretienPlayer
        key={openId}
        dialogueId={openId}
        lang={lang}
        state={state}
        update={update}
        onExit={() => setOpenId(null)}
      />
    );
  }

  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "اكتشف", "Explore", "Explorer")}</Btn>
      <Heading title="Décrocher un entretien" />
      <div className="flex items-center gap-3 mt-4">
        <span className="t-figure">{done}/{entretienDialogues.length}</span>
        <div className="flex-1"><Progress value={done / entretienDialogues.length} /></div>
      </div>

      {resume && dialogueById(resume.dialogueId) && (
        <Panel className="mt-4">
          <Row
            onClick={() => setOpenId(resume.dialogueId)}
            title={<span className="font-semibold">{L(lang, "كمّل التدريب", "Continue training", "Continuer l'entraînement")}</span>}
            meta={dialogueById(resume.dialogueId)!.titleFr}
            trailing={<span aria-hidden className="text-muted">›</span>}
          />
        </Panel>
      )}

      {[
        { title: L(lang, "الأساسيات: أول مكالمة", "Basics: first call", "Bases : premier appel"), items: entretienDialogues.slice(0, 7) },
        { title: L(lang, "مواقف واقعية", "Real-life situations", "Situations réelles"), items: entretienDialogues.slice(7) },
      ].map((group) => (
        <div key={group.title}>
          <h3 className="font-semibold mt-5 mb-1">{group.title}</h3>
          <Panel bodyClassName="divide-y divide-line">
        {group.items.map((d) => {
          const prog = state.entretienProgress?.[d.id];
          return (
            <Row
              key={d.id}
              onClick={() => setOpenId(d.id)}
              title={<>{L(lang, d.titleDarija, d.titleFr, d.titleFr)}</>}
              meta={d.poste}
              trailing={prog?.done
                ? <Pill tone="ok">✓ {prog.best}%</Pill>
                : prog?.attempts
                  ? <CountPill>{prog.best}%</CountPill>
                  : <span aria-hidden className="text-muted">›</span>}
            />
          );
        })}
          </Panel>
        </div>
      ))}

      {/* Profile: visa opt-in + disponibilités (never assumed) */}
      <Panel className="mt-4">
        <div className="flex items-center gap-3">
          <PanelTitle className="flex-1">{L(lang, "البروفيل ديالي لهاد الحوارات", "My profile for these dialogues", "Mon profil pour ces dialogues")}</PanelTitle>
          <Btn variant="small" onClick={() => setShowProfile(!showProfile)} className="min-h-[44px]">
            {showProfile ? L(lang, "سد", "Close", "Fermer") : L(lang, "بدّل", "Edit", "Modifier")}
          </Btn>
        </div>
        {showProfile && (
          <div className="grid gap-3 mt-3">
            <label className="block">
              <span className="t-meta block mb-1">{L(lang, "المدينة اللي ساكن فيها", "City where you live", "Ville où tu habites")}</span>
              <input
                value={state.scriptProfile?.ville ?? ""}
                onChange={(e) => update((s) => ({ ...s, scriptProfile: { ...s.scriptProfile, ville: e.target.value } }))}
                placeholder="Paris"
                className="w-full min-h-[48px] rounded-[var(--r)] border border-line bg-surface2 px-3 py-2 text-ink outline-none focus:border-ink"
              />
            </label>
            <label className="block">
              <span className="t-meta block mb-1">{L(lang, "التوقيت اللي تقدر تخدم فيه (بالفرنسية)", "Your availability (in French)", "Tes disponibilités (en français)")}</span>
              <input
                value={profile.disponibilites}
                onChange={(e) => update((s) => ({ ...s, entretienProfile: { ...s.entretienProfile, disponibilites: e.target.value } }))}
                placeholder="Je suis disponible le soir et le week-end."
                className="w-full min-h-[48px] rounded-[var(--r)] border border-line bg-surface2 px-3 py-2 text-ink outline-none focus:border-ink"
              />
            </label>
            <div>
              <span className="t-meta block mb-1">{L(lang, "الوثائق (غير إلا بغيتي تدرّب عليها)", "Documents (only if you want to train this)", "Documents (seulement si tu veux t'entraîner)")}</span>
              <Segmented
                value={profile.visaStatus}
                onChange={(v) => update((s) => ({ ...s, entretienProfile: { ...s.entretienProfile, visaStatus: v as VisaStatus } }))}
                options={[
                  { value: "", label: L(lang, "ما نحددش", "Not set", "Non précisé") },
                  { value: "vls-ts-etudiant-valide", label: "VLS-TS étudiant validé" },
                  { value: "autre", label: L(lang, "حاجة أخرى", "Other", "Autre") },
                ]}
              />
              <Meta className="mt-1">
                {L(lang,
                  "إلا اخترتي VLS-TS étudiant مفعّل، غادي تدرّب على جملة الفيزا بالضبط. إلا لا، غادي تدرّب غير على « Je peux vous montrer mes documents ».",
                  "Only if you select a validated student VLS-TS will you train the exact visa sentence. Otherwise you train the generic documents line.",
                  "Seulement si tu choisis VLS-TS étudiant validé, tu entraînes la phrase visa exacte. Sinon, la phrase générique documents.")}
              </Meta>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}

/* ---------------- Player ---------------- */

type Mode = "lire" | "entrainer";

function EntretienPlayer({ dialogueId, lang, state, update, onExit }: {
  dialogueId: string; lang: HelpLang; state: ProgressState; update: Update; onExit: () => void;
}) {
  const dialogue = dialogueById(dialogueId);
  const [mode, setMode] = useState<Mode>("lire");
  if (!dialogue) return <Empty title={L(lang, "الحوار ما لقيناهش", "Dialogue not found", "Dialogue introuvable")} />;

  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← Décrocher un entretien</Btn>
      <Heading title={dialogue.titleFr} />
      <Meta className="mt-1">{dialogue.poste} · {dialogue.lieu}</Meta>
      <div className="mt-4">
        <Segmented
          value={mode}
          onChange={(v) => setMode(v as Mode)}
          options={[
            { value: "lire", label: "Lire un exemple" },
            { value: "entrainer", label: "M'entraîner" },
          ]}
        />
      </div>
      {mode === "lire"
        ? <LireExemple dialogue={dialogue} lang={lang} state={state} update={update} onTrain={() => setMode("entrainer")} />
        : <Entrainer dialogue={dialogue} lang={lang} state={state} update={update} onExit={onExit} />}
    </div>
  );
}

function Bubble({ who, text, darija, pron, open, onTap }: {
  who: "moi" | "recruteur"; text: string; darija?: string; pron?: string;
  open?: boolean; onTap?: () => void;
}) {
  const mine = who === "moi";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <button
        type="button"
        onClick={onTap}
        className={`max-w-[92%] sm:max-w-[85%] text-left rounded-[var(--r)] px-3 py-2 min-h-[44px] break-words ${mine ? "bg-ink text-canvas" : "bg-surface2 text-ink border border-line"}`}
      >
        <span className="t-meta block opacity-70">{mine ? "Moi" : "Recruteur"}</span>
        <span className="block break-words">{text}</span>
        {open && darija && <span className="block mt-1 text-sm opacity-80" dir="rtl">{darija}</span>}
        {open && pron && <span className="block mt-0.5 text-sm opacity-70" dir="rtl">النطق تقريبا: {pron}</span>}
      </button>
    </div>
  );
}

function LireExemple({ dialogue, lang, state, update, onTrain }: {
  dialogue: EntretienDialogue; lang: HelpLang; state: ProgressState; update: Update; onTrain: () => void;
}) {
  const [openLine, setOpenLine] = useState<string | null>(null);
  const [oral, setOral] = useState(false);
  const profile = state.entretienProfile ?? { visaStatus: "" as VisaStatus, disponibilites: "" };
  const slots = slotValues(state.scriptProfile, profile);

  const saveKey = (stepId: string) => {
    const step = dialogue.steps.find((s) => s.id === stepId)!;
    update((s) => enroll(s, [{
      id: `phrase:entretien:${dialogue.id}:${step.id}`,
      kind: "phrase",
      front: modelFor(step, profile, slots),
      back: step.darija, backDarija: step.darija,
      source: `Décrocher un entretien — ${dialogue.titleFr}`,
    }]));
  };

  return (
    <div className="mt-4">
      <div className="flex items-center gap-2">
        <Meta className="flex-1">{L(lang, "كليكي على أي جملة باش تشوف المعنى بالدارجة", "Tap any line for the Darija meaning", "Touche une phrase pour le sens en darija")}</Meta>
        <Btn variant="small" onClick={() => setOral(!oral)} className="min-h-[44px]">{oral ? "Formel" : "Oral"}</Btn>
      </div>
      <div className="grid gap-2 mt-3">
        {dialogue.steps.map((step) => (
          <div key={step.id} className="grid gap-2">
            <Bubble
              who="recruteur"
              text={step.recruteur}
              darija={step.recruteurDarija}
              open={openLine === `r-${step.id}`}
              onTap={() => setOpenLine(openLine === `r-${step.id}` ? null : `r-${step.id}`)}
            />
            <Bubble
              who="moi"
              text={oral ? oralFor(step, profile, slots) : modelFor(step, profile, slots)}
              darija={fillEntretien(step.darija, slots)}
              pron={step.pron ? fillEntretien(step.pron, slots) : undefined}
              open={openLine === step.id}
              onTap={() => setOpenLine(openLine === step.id ? null : step.id)}
            />
            {step.key && (
              <div className="flex justify-end">
                <Btn variant="link" onClick={() => saveKey(step.id)}>
                  {L(lang, "حفظ هاد الجملة للمراجعة", "Save this sentence for review", "Garder cette phrase pour réviser")}
                </Btn>
              </div>
            )}
          </div>
        ))}
      </div>
      <Panel className="mt-4" bodyClassName="divide-y divide-line">
        <PanelTitle>{L(lang, "كلمات مهمة في هاد الحوار", "Key words in this dialogue", "Mots importants de ce dialogue")}</PanelTitle>
        {entretienKeyWords(dialogue).map((w) => {
          const r = lookupWord(w);
          return (
            <Row
              key={w}
              title={<span className="font-semibold">{r.canonical} <span className="text-muted font-normal">· {typeLabel(r.pos, lang)}</span></span>}
              meta={<span dir="rtl" lang="ar">{darijaAr(r.darija)}</span>}
              trailing={<AddToDictionaryButton lang={lang} state={state} update={update} input={inputFromLookup(r, dialogue.titleFr)} variant="link" />}
            />
          );
        })}
      </Panel>
      <Meta className="mt-3">
        {L(lang, "النتيجة في هاد المثال:", "Outcome in this example:", "Résultat dans cet exemple :")} {ENDING_LABEL[dialogue.ending]}
      </Meta>
      <Btn variant="primary" onClick={onTrain} className="w-full mt-3 min-h-[52px]">{"M'entraîner"}</Btn>
    </div>
  );
}

function Entrainer({ dialogue, lang, state, update, onExit }: {
  dialogue: EntretienDialogue; lang: HelpLang; state: ProgressState; update: Update; onExit: () => void;
}) {
  const profile = useMemo(
    () => state.entretienProfile ?? { visaStatus: "" as VisaStatus, disponibilites: "" },
    [state.entretienProfile],
  );
  const slots = useMemo(() => slotValues(state.scriptProfile, profile), [state.scriptProfile, profile]);
  const resume = state.entretienResume?.dialogueId === dialogue.id ? state.entretienResume : null;
  const [idx, setIdx] = useState(() => Math.min(resume?.step ?? 0, dialogue.steps.length - 1));
  const [scores, setScores] = useState<number[]>(() => resume?.scores ?? []);
  const [checks, setChecks] = useState<AnswerCheck[]>([]);
  const [feedback, setFeedback] = useState<AnswerCheck | null>(null);
  const [helpLevel, setHelpLevel] = useState(0);
  const [finished, setFinished] = useState<ReturnType<typeof summarize> | null>(null);
  const today = dayKey(new Date());
  const step = dialogue.steps[Math.min(idx, dialogue.steps.length - 1)];

  const persistResume = (nextIdx: number, nextScores: number[]) => {
    update((s) => ({ ...s, entretienResume: { dialogueId: dialogue.id, step: nextIdx, scores: nextScores } }));
  };

  const answer = (saidIt: boolean) => {
    if (feedback) return;
    // Speaking only: no typing, no speech recognition. He says it,
    // records/listen back, then compares with the model honestly.
    const check = saidIt
      ? { score: 0.85, ok: true, missing: [], errors: [], correctionDarija: "مزيان! دابا قارن جوابك مع الجملة النموذج وعاودها بصوت عالي معاها." } as AnswerCheck
      : { score: 0.3, ok: false, missing: [], errors: [], correctionDarija: "ماشي مشكل. سمع الجملة النموذج في راسك، قولها بصوت عالي ثلاثة مرات، وغادي تعاود ليك من بعد." } as AnswerCheck;
    setFeedback(check);
    if (!check.ok) {
      update((s) => withMistake(s, {
        prompt: step.recruteur, yourAnswer: "(spoken)", correct: modelFor(step, profile, slots),
        skill: "conversation",
      }));
    }
  };

  const next = () => {
    if (!feedback) return;
    const nextScores = [...scores, feedback.score];
    const nextChecks = [...checks, feedback];
    setScores(nextScores);
    setChecks(nextChecks);
    setFeedback(null);
    setHelpLevel(0);
    if (idx + 1 >= dialogue.steps.length) {
      const summary = summarize(dialogue, nextChecks, profile, slots);
      setFinished(summary);
      update((s) => {
        let n = withEntretienResult(s, dialogue.id, summary.pct);
        n = enroll(n, dialogue.steps.filter((st) => st.key).map((st) => ({
          id: `phrase:entretien:${dialogue.id}:${st.id}`,
          kind: "phrase" as const,
          front: modelFor(st, profile, slots),
          back: st.darija, backDarija: st.darija,
          source: `Décrocher un entretien — ${dialogue.titleFr}`,
        })));
        return withStreakTouch(withXp(n, Math.max(5, Math.round(summary.pct / 4)), today), today);
      });
    } else {
      setIdx(idx + 1);
      persistResume(idx + 1, nextScores);
    }
  };

  const restart = () => {
    setIdx(0); setScores([]); setChecks([]); setFeedback(null); setHelpLevel(0); setFinished(null);
    update((s) => ({ ...s, entretienResume: null }));
  };

  if (finished) {
    const ending = trainingEnding(dialogue, scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0);
    return (
      <Panel className="mt-4">
        <div className="text-center grid gap-2">
          <Stars n={finished.stars} size="text-2xl" />
          <p className="t-figure">{finished.pct}%</p>
          <Meta>{L(lang, "النتيجة:", "Outcome:", "Résultat :")} {ENDING_LABEL[ending]}</Meta>
        </div>
        <PanelTitle className="mt-4">{L(lang, "جوج جمل تحفظهم", "Two sentences to memorize", "Deux phrases à garder")}</PanelTitle>
        <div className="divide-y divide-line">
          {finished.keySentences.map((s, i) => <Row key={i} title={<span className="font-semibold">« {s} »</span>} />)}
        </div>
        <Meta className="mt-3" >
          <span dir="rtl">{L(lang, "حاجة وحدة تحسّنها المرة الجاية: ", "One thing to improve next time: ", "Une chose à améliorer : ")}{finished.improveDarija}</span>
        </Meta>
        <div className="grid gap-2 mt-4">
          <Btn variant="primary" onClick={restart} className="min-h-[52px]">{L(lang, "عاود المحاولة", "Try again", "Réessayer")}</Btn>
          <Btn variant="outline" onClick={onExit} className="min-h-[48px]">{L(lang, "رجع للقائمة", "Back to list", "Retour à la liste")}</Btn>
        </div>
      </Panel>
    );
  }

  return (
    <div className="mt-4">
      <div className="flex items-center gap-3">
        <Meta>{idx + 1}/{dialogue.steps.length}</Meta>
        <div className="flex-1"><Progress value={idx / dialogue.steps.length} /></div>
      </div>

      <div className="grid gap-2 mt-4">
        <Bubble who="recruteur" text={step.recruteur} darija={step.recruteurDarija} open />
      </div>

      {!feedback ? (
        <div className="grid gap-3 mt-4">
          <p dir="auto" className="font-semibold break-words">
            {L(lang, "بلا كتابة: جاوب بصوت عالي بصيغة الاحترام، سجل صوتك وسمع راسك، من بعد بين النموذج وقارن",
              "No writing: answer aloud with vous, record and listen back, then reveal the model and compare.",
              "Sans écrire : réponds à voix haute avec vous, enregistre-toi, puis révèle le modèle.")}
          </p>
          <VoiceRecorder lang={lang} resetKey={`${dialogue.id}-${idx}`} />
          {helpLevel > 0 && (
            <Panel>
              <Meta>{helpFor(step, Math.min(helpLevel, 3) as 1 | 2 | 3, profile, slots)}</Meta>
            </Panel>
          )}
          <Btn variant="primary" onClick={() => answer(true)} className="min-h-[52px]">
            {L(lang, "قلتها بصوت عالي، بين النموذج", "I said it aloud — reveal the model", "Je l'ai dite, révéler le modèle")}
          </Btn>
          <div className="grid gap-2 min-[430px]:flex">
            <Btn variant="outline" onClick={() => setHelpLevel(Math.min(3, helpLevel + 1))} className="flex-1 min-h-[48px]">
              Aide-moi à répondre{helpLevel ? ` (${helpLevel}/3)` : ""}
            </Btn>
            <Btn variant="outline" onClick={() => answer(false)} className="flex-1 min-h-[48px]">
              {L(lang, "تعطلت، بين النموذج", "I got stuck — reveal", "Bloqué, révéler")}
            </Btn>
          </div>
        </div>
      ) : (
        <Panel className="mt-4">
          <CompanionReaction lang={lang} event={feedback.ok ? "correct" : "wrong"} seed={idx} />
          <p dir="rtl" className="break-words mt-3">{feedback.correctionDarija}</p>
          <p className="mt-2 font-semibold break-words">« {modelFor(step, profile, slots)} »</p>
          {step.pron && <Meta className="mt-1"><span dir="rtl">النطق تقريبا: {fillEntretien(step.pron, slots)}</span></Meta>}
          <Meta className="mt-1">{L(lang, "عاود قول هاد الجملة بصوت عالي، من بعد كمّل.", "Repeat this sentence aloud, then continue.", "Répète cette phrase à voix haute, puis continue.")}</Meta>
          <Btn variant="primary" onClick={next} className="w-full mt-3 min-h-[52px]">
            {idx + 1 >= dialogue.steps.length
              ? L(lang, "شوف النتيجة", "See result", "Voir le résultat")
              : L(lang, "كمّل", "Continue", "Continuer")}
          </Btn>
        </Panel>
      )}
    </div>
  );
}
