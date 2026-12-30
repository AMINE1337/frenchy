"use client";

import { useState } from "react";
import type { HelpLang } from "../lib/types";
import { verbById, type MasterVerb } from "../data/verb-master";
import {
  TOP30_GROUPS,
  TOP30_PRONOUNS,
  TOP30_STORIES,
  TOP30_TENSE_MARKERS,
  advanceLearn,
  answerCurrent,
  answerStory,
  evidenceCount,
  evidenceFor,
  markSrsReported,
  nextAfterFeedback,
  nonJePronounCount,
  recommendedTop30Action,
  revealCurrent,
  storyChoices,
  tenseEvidenceCount,
  top30AllPronounForms,
  top30DarijaMeaning,
  top30ExampleSentence,
  top30MethodCounts,
  top30PresentLadder,
  top30Pronoun,
  top30PronounForm,
  top30PronounSentence,
  top30Timeline,
  type Top30MethodState,
  type Top30Phase,
  type Top30PronounId,
} from "../lib/top30-method";
import { Btn, Panel, Progress } from "./ui";

/** Darija copy is authored in Arabic script; never run it through Arabizi conversion. */
function copy(lang: HelpLang, darija: string, english: string, francais: string): string {
  return lang === "darija" ? darija : lang === "francais" ? francais : english;
}

function phaseLabel(lang: HelpLang, phase: Top30Phase): string {
  switch (phase) {
    case "learn": return copy(lang, "تعلم الفعل بكل الضمائر", "Learn the verb with every pronoun", "Apprendre le verbe avec tous les pronoms");
    case "drills": return copy(lang, "تمارين متنوعة", "Varied drills", "Exercices variés");
    case "story": return copy(lang, "قصة المجموعة", "Group story", "Histoire du groupe");
    case "cumulative": return copy(lang, "مراجعة مخلطة", "Mixed review", "Révision mélangée");
    case "review": return copy(lang, "مراجعة مخلطة", "Mixed review", "Révision mélangée");
    case "done": return copy(lang, "ساليتي", "Finished", "Terminé");
  }
}

function Meaning({ verbId, big = false }: { verbId: string; big?: boolean }) {
  const verb = verbById[verbId];
  if (!verb) return null;
  return (
    <div className="min-w-0">
      <p dir="rtl" lang="ar" className={`${big ? "text-3xl" : "text-2xl"} font-semibold leading-snug break-words`}>
        {top30DarijaMeaning(verb)}
      </p>
      <p lang="en" className="mt-1 text-sm font-semibold text-muted break-words">{verb.english}</p>
    </div>
  );
}

/** All pronoun categories as tappable chips; French labels stay French. */
export function Top30PronounSelector({
  lang,
  value,
  onChange,
}: {
  lang: HelpLang;
  value: Top30PronounId;
  onChange: (pronoun: Top30PronounId) => void;
}) {
  const rtl = lang === "darija";
  return (
    <div>
      <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="font-semibold break-words">
        {copy(lang, "اختار الضمير", "Choose the pronoun", "Choisis le pronom")}
      </p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={copy(lang, "الضمائر", "Pronouns", "Pronoms")}>
        {TOP30_PRONOUNS.map((pronoun) => {
          const active = pronoun.id === value;
          return (
            <button
              key={pronoun.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(pronoun.id)}
              className={`pressable min-h-[52px] rounded-full border px-4 py-2 font-semibold break-words ${
                active ? "bg-primary text-onPrimary border-primary" : "bg-surface text-ink border-line"
              }`}
            >
              <span lang="fr">{pronoun.label}</span>
              <span dir="rtl" lang="ar" className="ms-2 text-sm opacity-80">{pronoun.darija}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Present-tense ladder with every pronoun, ready to chant aloud. */
export function Top30PresentLadder({
  verb,
  lang,
  selected,
  onSelect,
}: {
  verb: MasterVerb;
  lang: HelpLang;
  selected?: Top30PronounId;
  onSelect?: (pronoun: Top30PronounId) => void;
}) {
  const rtl = lang === "darija";
  return (
    <div>
      <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="font-semibold break-words">
        {copy(
          lang,
          "سلم الضمائر في الحاضر: قولهم بصوت عالي واحد بواحد.",
          "Pronoun ladder in the present: chant them aloud one by one.",
          "Échelle des pronoms au présent : dis-les à voix haute un par un.",
        )}
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {top30PresentLadder(verb).map(({ pronoun, form }) => {
          const active = pronoun.id === selected;
          const content = (
            <>
              <span lang="fr" className="text-sm font-semibold text-muted">{pronoun.label}</span>
              <span lang="fr" className="block text-xl font-semibold leading-snug break-words">{form}</span>
              <span dir="rtl" lang="ar" className="block text-sm font-semibold text-muted break-words">{pronoun.darija}</span>
            </>
          );
          const className = `min-h-[64px] rounded-2xl border px-4 py-3 text-start break-words ${
            active ? "bg-primary text-onPrimary border-primary" : "bg-surface2 border-line text-ink"
          }`;
          return onSelect ? (
            <button
              key={pronoun.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(pronoun.id)}
              className={`pressable ${className}`}
            >
              {content}
            </button>
          ) : (
            <div key={pronoun.id} className={className}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}

/** Avant / Hier / Aujourd'hui / Demain timeline for the selected pronoun. */
export function Top30PronounTimeline({
  verb,
  lang,
  pronoun,
}: {
  verb: MasterVerb;
  lang: HelpLang;
  pronoun: Top30PronounId;
}) {
  const rtl = lang === "darija";
  const glosses: Record<string, string> = {
    imparfait: copy(lang, "قبل، كل نهار", "before, every day", "avant, chaque jour"),
    passeCompose: copy(lang, "البارح", "yesterday", "hier"),
    present: copy(lang, "اليوم", "today", "aujourd'hui"),
    futurSimple: copy(lang, "غدا", "tomorrow", "demain"),
  };
  return (
    <div className="space-y-2">
      {top30Timeline(verb, pronoun).map((row) => (
        <div key={row.tense} className="rounded-2xl border border-line bg-surface px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span lang="fr" className="rounded-full bg-control px-3 py-1 text-sm font-semibold">{row.marker}</span>
            <span dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-sm font-semibold text-muted">
              {glosses[row.tense]}
            </span>
          </div>
          <p lang="fr" className="mt-2 text-lg font-semibold leading-relaxed break-words">{row.sentence}</p>
        </div>
      ))}
    </div>
  );
}

function FullPronounReference({ verb, lang }: { verb: MasterVerb; lang: HelpLang }) {
  const rtl = lang === "darija";
  const all = top30AllPronounForms(verb);
  const tenseOrder = ["imparfait", "passeCompose", "present", "futurSimple"] as const;
  return (
    <details className="rounded-2xl border border-line bg-surface px-4 py-3">
      <summary className="min-h-[44px] cursor-pointer font-semibold break-words">
        <span dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined}>
          {copy(lang, "كل الضمائر وكل الأزمنة", "Every pronoun and every tense", "Tous les pronoms et tous les temps")}
        </span>
      </summary>
      <div className="mt-3 overflow-x-auto no-scrollbar">
        <table className="w-full min-w-[560px] border-separate" style={{ borderSpacing: 4 }}>
          <thead>
            <tr>
              <th className="text-start text-xs font-semibold text-muted" aria-label={copy(lang, "الضمير", "Pronoun", "Pronom")} />
              {tenseOrder.map((tense) => (
                <th key={tense} lang="fr" className="text-start text-xs font-semibold text-muted break-words">
                  {TOP30_TENSE_MARKERS[tense]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TOP30_PRONOUNS.map((pronoun, pronounIndex) => (
              <tr key={pronoun.id}>
                <th lang="fr" className="text-start font-semibold text-muted align-top pt-1.5 break-words">{pronoun.label}</th>
                {tenseOrder.map((tense) => (
                  <td key={tense} lang="fr" className="bg-surface2 rounded-xl px-2 py-1.5 align-top font-semibold text-sm leading-snug break-words">
                    {all[tense][pronounIndex].form}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function ChoiceButton({
  children,
  selected,
  correct,
  revealed,
  onClick,
  dir,
  langAttr,
}: {
  children: React.ReactNode;
  selected: boolean;
  correct: boolean;
  revealed: boolean;
  onClick: () => void;
  dir?: "rtl" | "ltr";
  langAttr?: string;
}) {
  const stateClass = revealed && correct
    ? "bg-good text-ink border-good"
    : revealed && selected
      ? "bg-bad text-ink border-bad"
      : "bg-surface text-ink border-line";
  return (
    <button
      type="button"
      dir={dir}
      lang={langAttr}
      disabled={revealed}
      onClick={onClick}
      className={`pressable min-h-[60px] w-full rounded-2xl border px-4 py-3 text-start text-lg font-semibold break-words disabled:opacity-100 ${stateClass}`}
    >
      {children}
      {revealed && correct ? <span aria-hidden> ✓</span> : null}
    </button>
  );
}

function LearnVerb({ verb, lang }: { verb: MasterVerb; lang: HelpLang }) {
  const [pronoun, setPronoun] = useState<Top30PronounId>("je");
  const rtl = lang === "darija";
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <p lang="fr" className="text-5xl font-black leading-tight break-words sm:text-6xl">{verb.infinitive}</p>
      <div className="mt-3"><Meaning verbId={verb.id} big /></div>
      <p lang="fr" className="mt-5 rounded-2xl bg-surface2 px-4 py-4 text-xl font-semibold leading-relaxed break-words">
        {top30ExampleSentence(verb)}
      </p>

      <div className="mt-6">
        <Top30PresentLadder verb={verb} lang={lang} selected={pronoun} onSelect={setPronoun} />
      </div>

      <div className="mt-6">
        <Top30PronounSelector lang={lang} value={pronoun} onChange={setPronoun} />
        <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-4 text-lg font-semibold break-words">
          {copy(
            lang,
            "قول هاد الجمل الأربعة بصوت عالي، وبدل الضمير حتى تدوز على الضمائر كاملين.",
            "Say these four sentences aloud, then change the pronoun until you have covered them all.",
            "Dis ces quatre phrases à voix haute, puis change de pronom jusqu'à les couvrir tous.",
          )}
        </p>
        <div className="mt-3">
          <Top30PronounTimeline verb={verb} lang={lang} pronoun={pronoun} />
        </div>
      </div>

      <div className="mt-5">
        <FullPronounReference verb={verb} lang={lang} />
      </div>
    </section>
  );
}

export function Top30MethodSession({
  lang,
  state,
  onStateChange,
  onVerbResult,
  onBack,
  onNextRecommended,
  onOpenCv,
}: {
  lang: HelpLang;
  state: Top30MethodState;
  onStateChange: (next: Top30MethodState) => void;
  onVerbResult: (verbId: string, correct: boolean) => void;
  onBack: () => void;
  onNextRecommended: () => void;
  /** Open CV questions filtered to this verb group (done screen). */
  onOpenCv?: (groupIndex: number | null) => void;
}) {
  const session = state.session;
  const rtl = lang === "darija";
  if (!session) return null;

  const counts = top30MethodCounts(state);
  const group = session.groupIndex === null ? null : TOP30_GROUPS[session.groupIndex];
  const title = session.kind === "group" && group
    ? copy(lang, `المجموعة ${group.index + 1} من 6`, `Group ${group.index + 1} of 6`, `Groupe ${group.index + 1} sur 6`)
    : session.kind === "day2Review"
      ? copy(lang, "مراجعة النهار الثاني", "Day 2 review", "Révision du jour 2")
      : copy(lang, "الاختبار الأخير", "Final mixed test", "Test final mélangé");

  const queueTotal = session.queue.length;
  const progressValue = session.phase === "done"
    ? 1
    : session.phase === "learn"
      ? (session.index + 1) / 5
      : session.phase === "story"
        ? Math.min(1, (session.storyStep + 1) / 6)
        : queueTotal
          ? (session.index + (session.feedback ? 1 : 0)) / queueTotal
          : 0;
  const progressText = session.phase === "learn"
    ? `${session.index + 1}/5`
    : session.phase === "story"
      ? `${Math.min(6, session.storyStep + 1)}/6`
      : queueTotal
        ? `${Math.min(queueTotal, session.index + 1)}/${queueTotal}`
        : "";

  const commit = (next: Top30MethodState) => {
    let finalState = next;
    if (next.session?.phase === "done" && !next.session.srsReported) {
      // One SRS result per verb for the whole session: objective answers are
      // already recorded as method evidence, so this avoids box inflation
      // from many prompts about the same five verbs.
      for (const [verbId, correct] of Object.entries(next.session.verbResults)) {
        onVerbResult(verbId, correct);
      }
      finalState = markSrsReported(next);
    }
    onStateChange(finalState);
  };

  const stickyAction = (() => {
    if (session.phase === "done") {
      return {
        label: copy(lang, "الخطوة اللي جاية", "Next step", "Étape suivante"),
        action: onNextRecommended,
      };
    }
    if (session.phase === "learn") {
      return {
        label: session.index < 4
          ? copy(lang, "قلتها بصوت عالي، اللي جاي", "I said it aloud, next", "Je l'ai dit à voix haute, suivant")
          : copy(lang, "قلتها بصوت عالي، بدا التمارين", "I said it aloud, start the drills", "Je l'ai dit à voix haute, commencer les exercices"),
        action: () => commit(advanceLearn(state)),
      };
    }
    if (session.phase === "story" && session.storyStep >= 5) {
      return {
        label: copy(lang, "قريت القصة بصوت عالي، المراجعة", "I read the story aloud, review", "J'ai lu l'histoire à voix haute, révision"),
        action: () => commit(nextAfterFeedback(state)),
      };
    }
    if (!session.revealed) {
      return {
        label: copy(lang, "قلت الجواب بصوت عالي", "I said my answer aloud", "J'ai dit ma réponse à voix haute"),
        action: () => commit(revealCurrent(state)),
      };
    }
    if (session.feedback) {
      return {
        label: copy(lang, "اللي جاي", "Next", "Suivant"),
        action: () => commit(nextAfterFeedback(state)),
      };
    }
    return null;
  })();

  const renderQueue = () => {
    const item = session.queue[session.index];
    if (!item) return null;
    const verb = verbById[item.verbId];
    const feedback = session.feedback;
    const targetPronoun = item.pronoun ? top30Pronoun(item.pronoun) : null;
    const choiceLabel = (choice: string) => {
      if (item.kind === "meaningToVerb") {
        const choiceVerb = verbById[choice];
        if (!choiceVerb) return choice;
        return item.pronoun
          ? `${choiceVerb.infinitive} — ${top30PronounForm(choiceVerb, item.pronoun, "present")}`
          : choiceVerb.infinitive;
      }
      if (item.kind === "verbToMeaning") {
        const choiceVerb = verbById[choice];
        return choiceVerb ? top30DarijaMeaning(choiceVerb) : choice;
      }
      return choice;
    };
    const correctText = (() => {
      if (item.kind === "meaningToVerb") {
        return item.pronoun
          ? `${verb.infinitive} — ${top30PronounForm(verb, item.pronoun, "present")}`
          : verb.infinitive;
      }
      if (item.kind === "verbToMeaning") return verb.infinitive;
      if (item.kind === "pronounFlip" || item.kind === "errorHunt") {
        return item.pronoun && item.tense
          ? top30PronounSentence(verb, item.pronoun, item.tense)
          : item.correctChoice;
      }
      if (item.kind === "pronounTense" && item.pronoun && item.tense) {
        return top30PronounSentence(verb, item.pronoun, item.tense, TOP30_TENSE_MARKERS[item.tense]);
      }
      return item.correctChoice;
    })();

    const instruction = (() => {
      switch (item.kind) {
        case "meaningToVerb":
          return copy(
            lang,
            "قول الفعل والجملة بالضمير اللي باين في الحاضر بصوت عالي.",
            "Say the verb and the present sentence with the shown pronoun aloud.",
            "Dis le verbe et la phrase au présent avec le pronom affiché, à voix haute.",
          );
        case "verbToMeaning":
          return copy(lang, "قول المعنى بالدارجة بصوت عالي.", "Say the Darija meaning aloud.", "Dis le sens en darija à voix haute.");
        case "pronounFlip":
          return copy(
            lang,
            "بدل الضمير: قول نفس الجملة بالضمير الجديد بصوت عالي.",
            "Flip the pronoun: say the same sentence with the new pronoun aloud.",
            "Change de pronom : dis la même phrase avec le nouveau pronom, à voix haute.",
          );
        case "pronounTense":
          return copy(
            lang,
            "قول الجملة كاملة بالضمير والزمن اللي باينين بصوت عالي.",
            "Say the full sentence with the shown pronoun and time aloud.",
            "Dis toute la phrase avec le pronom et le temps affichés, à voix haute.",
          );
        case "dialogue":
          return copy(
            lang,
            "جاوب على السؤال بصوت عالي بالضمير الصحيح.",
            "Answer the question aloud with the correct pronoun.",
            "Réponds à la question à voix haute avec le bon pronom.",
          );
        case "errorHunt":
          return copy(
            lang,
            "هاد الجملة فيها غلط. قول التصحيح بصوت عالي.",
            "This sentence has a mistake. Say the correction aloud.",
            "Cette phrase contient une erreur. Dis la correction à voix haute.",
          );
        case "ladder":
          return copy(
            lang,
            "قول سلم الضمائر كامل بصوت عالي بهاد الترتيب، ومن بعد جاوب على الضمير اللي باين.",
            "Chant the whole pronoun ladder aloud in this order, then answer for the shown pronoun.",
            "Dis toute l'échelle des pronoms à voix haute dans cet ordre, puis réponds pour le pronom affiché.",
          );
      }
    })();

    return (
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-lg font-semibold break-words">
          {instruction}
        </p>

        {item.kind === "meaningToVerb" && (
          <>
            <div className="mt-4"><Meaning verbId={verb.id} big /></div>
            {targetPronoun && (
              <p className="mt-4">
                <span lang="fr" className="rounded-full bg-control px-4 py-2 text-lg font-semibold">{targetPronoun.label}</span>
                <span dir="rtl" lang="ar" className="ms-2 font-semibold text-muted">{targetPronoun.darija}</span>
              </p>
            )}
          </>
        )}

        {item.kind === "verbToMeaning" && (
          <p lang="fr" className="mt-4 text-5xl font-black leading-tight break-words">{verb.infinitive}</p>
        )}

        {(item.kind === "pronounFlip" || item.kind === "dialogue" || item.kind === "errorHunt") && item.promptFr && (
          <>
            <p lang="fr" className="mt-4 rounded-2xl bg-surface2 px-4 py-4 text-2xl font-semibold leading-relaxed break-words">
              {item.promptFr}
            </p>
            {targetPronoun && item.kind !== "dialogue" && (
              <p className="mt-4">
                <span dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="font-semibold">
                  {copy(lang, "الضمير الجديد: ", "New pronoun: ", "Nouveau pronom : ")}
                </span>
                <span lang="fr" className="rounded-full bg-control px-4 py-2 text-lg font-semibold">{targetPronoun.label}</span>
                <span dir="rtl" lang="ar" className="ms-2 font-semibold text-muted">{targetPronoun.darija}</span>
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span lang="fr" className="text-2xl font-black break-words">{verb.infinitive}</span>
            </div>
            <div className="mt-2"><Meaning verbId={verb.id} /></div>
          </>
        )}

        {item.kind === "pronounTense" && item.tense && targetPronoun && (
          <>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span lang="fr" className="text-4xl font-black break-words">{verb.infinitive}</span>
              <span lang="fr" className="rounded-full bg-control px-4 py-2 text-lg font-semibold">{targetPronoun.label}</span>
              <span lang="fr" className="rounded-full bg-control px-4 py-2 text-lg font-semibold">{TOP30_TENSE_MARKERS[item.tense]}</span>
            </div>
            <p dir="rtl" lang="ar" className="mt-2 font-semibold text-muted">{targetPronoun.darija}</p>
            <div className="mt-3"><Meaning verbId={verb.id} /></div>
          </>
        )}

        {item.kind === "ladder" && targetPronoun && (
          <>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span lang="fr" className="text-4xl font-black break-words">{verb.infinitive}</span>
            </div>
            <div className="mt-2"><Meaning verbId={verb.id} /></div>
            <div className="mt-4 flex flex-wrap gap-2" aria-label={copy(lang, "ترتيب الضمائر", "Pronoun order", "Ordre des pronoms")}>
              {(item.sequence ?? TOP30_PRONOUNS.map((p) => p.id)).map((pronounId, i) => (
                <span
                  key={`${pronounId}-${i}`}
                  lang="fr"
                  className={`rounded-full px-3 py-2 font-semibold ${pronounId === item.pronoun ? "bg-primary text-onPrimary" : "bg-control"}`}
                >
                  {i + 1}. {top30Pronoun(pronounId).label}
                </span>
              ))}
            </div>
            <p className="mt-4">
              <span dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="font-semibold">
                {copy(lang, "الجواب خاصو يكون على: ", "Answer for: ", "Réponds pour : ")}
              </span>
              <span lang="fr" className="rounded-full bg-control px-4 py-2 text-lg font-semibold">{targetPronoun.label}</span>
              <span dir="rtl" lang="ar" className="ms-2 font-semibold text-muted">{targetPronoun.darija}</span>
            </p>
          </>
        )}

        {!session.revealed ? (
          <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-6 rounded-2xl bg-surface2 px-4 py-4 text-lg font-semibold break-words">
            {copy(lang, "الاختيارات مخبية حتى تقول جوابك بصوت عالي.", "Choices stay hidden until you say your answer aloud.", "Les choix restent cachés jusqu'à ta réponse à voix haute.")}
          </p>
        ) : (
          <div className="mt-6 grid gap-3">
            {item.choices.map((choice) => (
              <ChoiceButton
                key={choice}
                dir={item.kind === "verbToMeaning" ? "rtl" : "ltr"}
                langAttr={item.kind === "verbToMeaning" ? "ar" : "fr"}
                selected={feedback?.choice === choice}
                correct={choice === item.correctChoice}
                revealed={!!feedback}
                onClick={() => commit(answerCurrent(state, choice))}
              >
                {choiceLabel(choice)}
              </ChoiceButton>
            ))}
          </div>
        )}

        {feedback && (
          <div className={`mt-5 rounded-2xl px-4 py-4 ${feedback.correct ? "bg-good" : "bg-bad"}`} role="status">
            <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-lg font-semibold break-words">
              {feedback.correct
                ? copy(lang, "صحيح. هاد الدليل تسجل.", "Correct. This evidence is recorded.", "Correct. Cette preuve est enregistrée.")
                : copy(lang, "ماشي هادي. غادي ترجع ليك بعد ثلاثة، ومرة أخرى في الأخير.", "Not this one. It will return after three items, and again at the end.", "Pas celui-ci. Il reviendra après trois questions, puis à la fin.")}
            </p>
            <p lang="fr" className="mt-2 text-lg font-semibold break-words">{correctText}</p>
            <div className="mt-2"><Meaning verbId={verb.id} /></div>
          </div>
        )}
      </section>
    );
  };

  const renderStory = () => {
    if (!group) return null;
    const story = TOP30_STORIES[group.index];
    if (session.storyStep >= 5) {
      return (
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <h3 dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-2xl font-semibold break-words">
            {copy(lang, story.titleDarija, story.titleEnglish, story.titleFrancais)}
          </h3>
          <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-2 text-lg font-semibold break-words">
            {copy(lang, "قرا القصة كاملة بصوت عالي.", "Read the whole story aloud.", "Lis toute l'histoire à voix haute.")}
          </p>
          <p lang="fr" className="mt-5 text-2xl font-semibold leading-relaxed break-words">
            {story.segments.map((segment) => `${segment.before}${segment.answer}${segment.after}`).join("").trim()}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {story.segments.map((segment) => (
              <span key={segment.verbId} lang="fr" className="rounded-full bg-control px-3 py-2 font-semibold">
                {top30Pronoun(segment.pronoun).label} · {verbById[segment.verbId]?.infinitive}
              </span>
            ))}
          </div>
        </section>
      );
    }
    const segment = story.segments[session.storyStep];
    const verb = verbById[segment.verbId];
    const previous = story.segments.slice(0, session.storyStep)
      .map((s) => `${s.before}${s.answer}${s.after}`).join("").trim();
    const feedback = session.feedback;
    const correctChoice = top30PronounForm(verb, segment.pronoun, "present");
    return (
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h3 dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-2xl font-semibold break-words">
          {copy(lang, story.titleDarija, story.titleEnglish, story.titleFrancais)}
        </h3>
        <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-2 text-lg font-semibold break-words">
          {copy(lang, "قول الجملة كاملة بصوت عالي قبل ما تبان الاختيارات.", "Say the full sentence aloud before the choices appear.", "Dis toute la phrase à voix haute avant les choix.")}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span lang="fr" className="text-3xl font-black break-words">{verb.infinitive}</span>
          <span lang="fr" className="rounded-full bg-control px-4 py-2 text-lg font-semibold">
            {top30Pronoun(segment.pronoun).label}
          </span>
        </div>
        <div className="mt-2"><Meaning verbId={verb.id} /></div>
        {previous && <p lang="fr" className="mt-5 text-lg leading-relaxed text-ink2 break-words">{previous}</p>}
        <p lang="fr" className="mt-3 rounded-2xl bg-surface2 px-4 py-4 text-2xl font-semibold leading-relaxed break-words">
          {segment.before}____{segment.after}
        </p>
        {!session.revealed ? (
          <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-5 text-lg font-semibold break-words">
            {copy(lang, "الاختيارات مخبية حتى تقول الجملة.", "Choices stay hidden until you say the sentence.", "Les choix restent cachés jusqu'à la phrase dite.")}
          </p>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {storyChoices(group.index, session.storyStep).map((choice) => (
              <ChoiceButton
                key={choice}
                dir="ltr"
                langAttr="fr"
                selected={feedback?.choice === choice}
                correct={choice === correctChoice}
                revealed={!!feedback}
                onClick={() => commit(answerStory(state, choice))}
              >
                {choice}
              </ChoiceButton>
            ))}
          </div>
        )}
        {feedback && (
          <div className={`mt-5 rounded-2xl px-4 py-4 ${feedback.correct ? "bg-good" : "bg-bad"}`} role="status">
            <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-lg font-semibold break-words">
              {feedback.correct
                ? copy(lang, "صحيح.", "Correct.", "Correct.")
                : copy(lang, "ماشي هادي. شوف الجملة الصحيحة وقولها بصوت عالي.", "Not this one. Read the correct sentence aloud.", "Pas celui-ci. Lis la phrase correcte à voix haute.")}
            </p>
            <p lang="fr" className="mt-2 text-xl font-semibold break-words">
              {`${segment.before}${segment.answer}${segment.after}`.trim()}
            </p>
          </div>
        )}
      </section>
    );
  };

  const renderDone = () => {
    const pct = session.answered ? Math.round((session.correct / session.answered) * 100) : 100;
    const next = recommendedTop30Action(state);
    return (
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h3 dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-3xl font-semibold break-words">
          {copy(lang, "ساليتي هاد الخطوة", "This step is finished", "Cette étape est terminée")}
        </h3>
        <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-3 text-lg leading-relaxed break-words">
          {copy(
            lang,
            `جاوبتي صحيح على ${session.correct} من ${session.answered} (${pct}٪). تقنتي ${counts.mastered} من 30 فعل بالمعنى والضمائر والأزمنة والإنتاج.`,
            `You answered ${session.correct} of ${session.answered} correctly (${pct}%). You have mastered ${counts.mastered} of 30 verbs across meaning, pronouns, tenses and production.`,
            `Tu as répondu juste à ${session.correct} questions sur ${session.answered} (${pct} %). Tu maîtrises ${counts.mastered} verbes sur 30 : sens, pronoms, temps et production.`,
          )}
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Panel className="p-4">
            <p className="text-2xl font-semibold tabular-nums">{counts.meaningBoth}/30</p>
            <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-1 font-semibold text-muted break-words">
              {copy(lang, "المعنى في جوج اتجاهات", "Meaning both ways", "Sens dans les deux sens")}
            </p>
          </Panel>
          <Panel className="p-4">
            <p className="text-2xl font-semibold tabular-nums">{counts.pronounGate}/30</p>
            <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-1 font-semibold text-muted break-words">
              {copy(lang, "الضمائر من غير أنا", "Pronouns beyond je", "Pronoms au-delà de je")}
            </p>
          </Panel>
          <Panel className="p-4">
            <p className="text-2xl font-semibold tabular-nums">{counts.tense}/30</p>
            <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-1 font-semibold text-muted break-words">
              {copy(lang, "جوج أزمنة على الأقل", "At least two tenses", "Au moins deux temps")}
            </p>
          </Panel>
          <Panel className="p-4">
            <p className="text-2xl font-semibold tabular-nums">{counts.production}/30</p>
            <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-1 font-semibold text-muted break-words">
              {copy(lang, "حوار ولا تصحيح ولا سلم ولا قصة", "Dialogue, correction, ladder or story", "Dialogue, correction, échelle ou histoire")}
            </p>
          </Panel>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" aria-label={copy(lang, "التقدم على حساب الضمير", "Progress by pronoun", "Progrès par pronom")}>
          {TOP30_PRONOUNS.map((pronoun) => (
            <span key={pronoun.id} className="rounded-full bg-surface2 px-3 py-2 font-semibold tabular-nums">
              <span lang="fr">{pronoun.label}</span> {counts.pronouns[pronoun.id]}/30
            </span>
          ))}
        </div>
        {group && (
          <div className="mt-5 space-y-2">
            {group.verbs.map((verb) => {
              const evidence = evidenceFor(state, verb.id);
              return (
                <div key={verb.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-surface2 px-4 py-3">
                  <span lang="fr" className="text-lg font-semibold">{verb.infinitive}</span>
                  <span dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="font-semibold text-muted">
                    {evidenceCount(evidence)}/4 {copy(lang, "أدلة", "proofs", "preuves")}
                    {" · "}{nonJePronounCount(evidence)}/5 {copy(lang, "ضمائر", "pronouns", "pronoms")}
                    {" · "}{tenseEvidenceCount(evidence)}/4 {copy(lang, "أزمنة", "tenses", "temps")}
                    {evidenceCount(evidence) === 4 ? " ✓" : ""}
                  </span>
                </div>
              );
            })}
          </div>
        )}
        <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-5 font-semibold text-muted break-words">
          {next.kind === "final"
            ? copy(lang, "الخطوة اللي جاية هي الاختبار الأخير المختلط.", "Next is the final mixed test.", "La prochaine étape est le test final mélangé.")
            : next.kind === "day2Review"
              ? copy(lang, "الخطوة اللي جاية هي مراجعة أول خمسة عشر فعل.", "Next is the review of the first fifteen verbs.", "La prochaine étape est la révision des quinze premiers verbes.")
              : copy(lang, "الخطوة اللي جاية واضحة في الزر لتحت.", "Your next step is on the button below.", "Ta prochaine étape est sur le bouton ci-dessous.")}
        </p>
        {onOpenCv && (
          <Btn
            variant="secondary"
            className="mt-5 min-h-[64px] w-full text-lg"
            onClick={() => onOpenCv(group ? group.index : null)}
          >
            {group
              ? copy(lang, "نهضر على السيرة الذاتية ديالي بهاد الأفعال", "Talk about my CV with these verbs", "Parler de mon CV avec ces verbes")
              : copy(lang, "نهضر على السيرة الذاتية ديالي", "Talk about my CV", "Parler de mon CV")}
          </Btn>
        )}
      </section>
    );
  };

  return (
    <div className="anim-slide-up mx-auto w-full max-w-2xl pb-40 md:pb-32">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label={copy(lang, "رجع", "Back", "Retour")}
          className="pressable flex min-h-[52px] min-w-[52px] shrink-0 items-center justify-center rounded-full bg-control text-2xl font-semibold text-ink"
        >
          <span aria-hidden>←</span>
        </button>
        <div className="min-w-0">
          <h2 dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-2xl font-semibold leading-tight break-words sm:text-3xl">
            {title}
          </h2>
          <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-1 font-semibold text-muted break-words">
            {phaseLabel(lang, session.phase)}{progressText ? ` · ${progressText}` : ""}
          </p>
        </div>
      </div>
      <div className="mt-4"><Progress value={progressValue} label={title} /></div>

      <div className="mt-5">
        {session.phase === "learn" && group && (
          <LearnVerb key={group.verbs[session.index].id} verb={group.verbs[session.index]} lang={lang} />
        )}
        {(session.phase === "drills" || session.phase === "cumulative" || session.phase === "review") && renderQueue()}
        {session.phase === "story" && renderStory()}
        {session.phase === "done" && renderDone()}
      </div>

      {stickyAction && (
        <div className="fixed inset-x-0 bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))] z-20 border-t border-line bg-canvas px-3 py-3 md:bottom-4 md:border-0 md:bg-transparent md:px-0">
          <div className="mx-auto w-full max-w-2xl">
            <Btn variant="primary" className="min-h-[64px] w-full text-lg" onClick={stickyAction.action}>
              {stickyAction.label}
            </Btn>
          </div>
        </div>
      )}
    </div>
  );
}
