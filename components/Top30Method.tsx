"use client";

import type { HelpLang } from "../lib/types";
import { conjugate, trioSentences, verbById, withSubject } from "../data/verb-master";
import {
  TOP30_GROUPS,
  TOP30_STORIES,
  TOP30_TENSE_MARKERS,
  advanceLearn,
  answerCurrent,
  answerStory,
  evidenceCount,
  evidenceFor,
  markSrsReported,
  nextAfterFeedback,
  recommendedTop30Action,
  revealCurrent,
  storyChoices,
  top30DarijaMeaning,
  top30ExampleSentence,
  top30MethodCounts,
  type Top30MethodState,
  type Top30Phase,
} from "../lib/top30-method";
import { Btn, Panel, Progress } from "./ui";

/** Darija copy is authored in Arabic script; never run it through Arabizi conversion. */
function copy(lang: HelpLang, darija: string, english: string, francais: string): string {
  return lang === "darija" ? darija : lang === "francais" ? francais : english;
}

function phaseLabel(lang: HelpLang, phase: Top30Phase): string {
  switch (phase) {
    case "learn": return copy(lang, "تعلم الفعل", "Learn the verb", "Apprendre le verbe");
    case "recall": return copy(lang, "تذكر المعنى", "Recall the meaning", "Rappeler le sens");
    case "tense": return copy(lang, "زمن مفاجئ", "Tense surprise", "Temps surprise");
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
      // from ten prompts about the same five verbs.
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
          : copy(lang, "قلتها بصوت عالي، بدا التذكر", "I said it aloud, start recall", "Je l'ai dit à voix haute, commencer le rappel"),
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

  const renderLearn = () => {
    if (!group) return null;
    const verb = group.verbs[session.index];
    const trio = trioSentences(verb, 0);
    const glosses = [
      copy(lang, "قبل، كل نهار", "before, every day", "avant, chaque jour"),
      copy(lang, "البارح", "yesterday", "hier"),
      copy(lang, "اليوم", "today", "aujourd'hui"),
      copy(lang, "غدا", "tomorrow", "demain"),
    ];
    return (
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <p lang="fr" className="text-5xl font-black leading-tight break-words sm:text-6xl">{verb.infinitive}</p>
        <div className="mt-3"><Meaning verbId={verb.id} big /></div>
        <p lang="fr" className="mt-5 rounded-2xl bg-surface2 px-4 py-4 text-xl font-semibold leading-relaxed break-words">
          {top30ExampleSentence(verb)}
        </p>
        <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-5 text-lg font-semibold break-words">
          {copy(lang, "قول هاد الجمل بصوت عالي، غير بصيغة أنا.", "Say these sentences aloud, only with je.", "Dis ces phrases à voix haute, seulement avec je.")}
        </p>
        <div className="mt-3 space-y-2">
          {trio.map((row, i) => (
            <div key={row.tense} className="rounded-2xl border border-line bg-surface px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span lang="fr" className="rounded-full bg-control px-3 py-1 text-sm font-semibold">{row.marker}</span>
                <span dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-sm font-semibold text-muted">{glosses[i]}</span>
              </div>
              <p lang="fr" className="mt-2 text-lg font-semibold leading-relaxed break-words">{row.sentence}</p>
            </div>
          ))}
        </div>
      </section>
    );
  };

  const renderQueue = () => {
    const item = session.queue[session.index];
    if (!item) return null;
    const verb = verbById[item.verbId];
    const feedback = session.feedback;
    const correctVerb = verbById[item.correctChoice];
    const choiceLabel = (choice: string) => {
      if (item.kind === "tense") return choice;
      const choiceVerb = verbById[choice];
      if (!choiceVerb) return choice;
      return item.kind === "meaningToVerb"
        ? `${choiceVerb.infinitive} — ${withSubject(0, conjugate(choiceVerb, "present")[0])}`
        : top30DarijaMeaning(choiceVerb);
    };
    const correctSentence = item.kind === "tense" && item.tense
      ? trioSentences(verb, 0).find((row) => row.tense === item.tense)?.sentence
      : undefined;

    return (
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        {item.kind === "meaningToVerb" && (
          <>
            <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-lg font-semibold break-words">
              {copy(lang, "قول الفعل وصيغة أنا في الحاضر بصوت عالي.", "Say the verb and je in the present aloud.", "Dis le verbe et je au présent à voix haute.")}
            </p>
            <div className="mt-4"><Meaning verbId={verb.id} big /></div>
          </>
        )}
        {item.kind === "verbToMeaning" && (
          <>
            <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-lg font-semibold break-words">
              {copy(lang, "قول المعنى بالدارجة بصوت عالي.", "Say the Darija meaning aloud.", "Dis le sens en darija à voix haute.")}
            </p>
            <p lang="fr" className="mt-4 text-5xl font-black leading-tight break-words">{verb.infinitive}</p>
          </>
        )}
        {item.kind === "tense" && item.tense && (
          <>
            <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-lg font-semibold break-words">
              {copy(lang, "قول الجملة كاملة بصيغة أنا وبصوت عالي.", "Say the full je sentence aloud.", "Dis toute la phrase avec je à voix haute.")}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span lang="fr" className="text-4xl font-black break-words">{verb.infinitive}</span>
              <span lang="fr" className="rounded-full bg-control px-4 py-2 text-lg font-semibold">{TOP30_TENSE_MARKERS[item.tense]}</span>
            </div>
            <div className="mt-3"><Meaning verbId={verb.id} /></div>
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
            <p lang="fr" className="mt-2 text-lg font-semibold break-words">
              {item.kind === "tense"
                ? correctSentence
                : correctVerb
                  ? `${correctVerb.infinitive} — ${withSubject(0, conjugate(correctVerb, "present")[0])}`
                  : ""}
            </p>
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
            {group.verbs.map((verb) => (
              <span key={verb.id} lang="fr" className="rounded-full bg-control px-3 py-2 font-semibold">{verb.infinitive}</span>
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
                correct={choice === segment.answer}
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
            `جاوبتي صحيح على ${session.correct} من ${session.answered} (${pct}٪). تقنتي ${counts.mastered} من 30 فعل بثلاثة أدلة منفصلة.`,
            `You answered ${session.correct} of ${session.answered} correctly (${pct}%). You have mastered ${counts.mastered} of 30 verbs with three separated proofs.`,
            `Tu as répondu juste à ${session.correct} questions sur ${session.answered} (${pct} %). Tu maîtrises ${counts.mastered} verbes sur 30 avec trois preuves séparées.`,
          )}
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <Panel className="p-4">
            <p className="text-2xl font-semibold tabular-nums">{counts.meaningToVerb}/30</p>
            <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-1 font-semibold text-muted break-words">
              {copy(lang, "من المعنى للفعل", "Meaning to verb", "Sens vers verbe")}
            </p>
          </Panel>
          <Panel className="p-4">
            <p className="text-2xl font-semibold tabular-nums">{counts.verbToMeaning}/30</p>
            <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-1 font-semibold text-muted break-words">
              {copy(lang, "من الفعل للمعنى", "Verb to meaning", "Verbe vers sens")}
            </p>
          </Panel>
          <Panel className="p-4">
            <p className="text-2xl font-semibold tabular-nums">{counts.tense}/30</p>
            <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-1 font-semibold text-muted break-words">
              {copy(lang, "الأزمنة الأربعة", "Four tenses", "Quatre temps")}
            </p>
          </Panel>
        </div>
        {group && (
          <div className="mt-5 space-y-2">
            {group.verbs.map((verb) => {
              const evidence = evidenceFor(state, verb.id);
              return (
                <div key={verb.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-surface2 px-4 py-3">
                  <span lang="fr" className="text-lg font-semibold">{verb.infinitive}</span>
                  <span dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="font-semibold text-muted">
                    {evidenceCount(evidence)}/3 {copy(lang, "أدلة", "proofs", "preuves")}
                    {evidenceCount(evidence) === 3 ? " ✓" : ""}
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
        {session.phase === "learn" && renderLearn()}
        {(session.phase === "recall" || session.phase === "tense" || session.phase === "cumulative" || session.phase === "review") && renderQueue()}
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
