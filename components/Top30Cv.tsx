"use client";

import { useEffect, useState } from "react";
import type { HelpLang } from "../lib/types";
import { verbById } from "../data/verb-master";
import { CV_CATEGORIES, cvQuestionById, type CvQuestion } from "../data/top30-cv";
import {
  TOP30_GROUPS,
  top30DarijaMeaning,
  top30FarmFriend,
  type Top30PronounId,
} from "../lib/top30-method";
import {
  Top30FarmAvatar,
  Top30PresentLadder,
  Top30PronounTimeline,
} from "./Top30Method";
import {
  advanceCvMock,
  backCvMock,
  currentMockQuestionId,
  cvCounts,
  cvProgressFor,
  markCvPractised,
  openCvHub,
  openCvQuestion,
  randomCvQuestionId,
  repeatCvQuestion,
  setCvCategory,
  setCvGroupFilter,
  setCvHelpLevel,
  startCvMock,
  stepCvQuestion,
  toggleCvHard,
  toggleCvMastered,
  visibleCvQuestionIds,
  type Top30CvState,
} from "../lib/top30-cv";
import { Btn, Panel, Progress } from "./ui";
import { VoiceRecorder } from "./VoiceRecorder";

/** Darija copy is authored in Arabic script; never run it through Arabizi conversion. */
function copy(lang: HelpLang, darija: string, english: string, francais: string): string {
  return lang === "darija" ? darija : lang === "francais" ? francais : english;
}

function VerbTagPanel({ verbId, lang }: { verbId: string; lang: HelpLang }) {
  const verb = verbById[verbId];
  const [pronoun, setPronoun] = useState<Top30PronounId>("je");
  if (!verb) return null;
  return (
    <div className="top30-farm top30-plot rounded-[24px] border-2 border-[#B45309]/50 p-4">
      <div className="flex items-center gap-3">
        <Top30FarmAvatar verbId={verb.id} size={84} />
        <div className="min-w-0">
          <p lang="fr" className="text-4xl font-black leading-tight break-words">{verb.infinitive}</p>
          <p dir="rtl" lang="ar" className="mt-1 text-3xl font-bold leading-snug break-words">
            {top30DarijaMeaning(verb)}
          </p>
          <p lang="en" className="mt-1 text-sm font-semibold text-muted break-words">{verb.english}</p>
          <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-2 inline-block rounded-full bg-[#FFFBEB] px-3 py-1 font-black">
            {copy(lang, top30FarmFriend(verb.id).nameDarija, top30FarmFriend(verb.id).nameEnglish, top30FarmFriend(verb.id).nameFrancais)}
            {" · "}
            {copy(lang, `الحصاد: ${top30FarmFriend(verb.id).produceDarija}`, `Harvest: ${top30FarmFriend(verb.id).produceEnglish}`, `Récolte : ${top30FarmFriend(verb.id).produceFrancais}`)}
          </p>
        </div>
      </div>
      <div className="mt-4">
        <Top30PresentLadder verb={verb} lang={lang} selected={pronoun} onSelect={setPronoun} />
      </div>
      <div className="mt-4">
        <Top30PronounTimeline verb={verb} lang={lang} pronoun={pronoun} />
      </div>
    </div>
  );
}

export function Top30Cv({
  lang,
  state,
  onStateChange,
  onBack,
}: {
  lang: HelpLang;
  state: Top30CvState;
  onStateChange: (next: Top30CvState) => void;
  onBack: () => void;
}) {
  const rtl = lang === "darija";
  const counts = cvCounts(state);
  const [openVerbId, setOpenVerbId] = useState<string | null>(null);
  const [activeFollowUp, setActiveFollowUp] = useState<string | null>(null);

  const questionId = state.mode === "mock" ? currentMockQuestionId(state) : state.currentId;
  const question: CvQuestion | null = questionId ? cvQuestionById[questionId] ?? null : null;

  useEffect(() => {
    setOpenVerbId(null);
    setActiveFollowUp(null);
  }, [questionId]);

  const dirProps = {
    dir: rtl ? ("rtl" as const) : undefined,
    lang: rtl ? "ar" : undefined,
  };

  const header = (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={state.mode === "hub" ? onBack : () => onStateChange(openCvHub(state))}
        aria-label={copy(lang, "رجع", "Back", "Retour")}
        className="pressable flex min-h-[52px] min-w-[52px] shrink-0 items-center justify-center rounded-full bg-control text-2xl font-semibold text-ink"
      >
        <span aria-hidden>←</span>
      </button>
      <div className="min-w-0">
        <h2 {...dirProps} className="text-2xl font-semibold leading-tight break-words sm:text-3xl">
          {copy(lang, "نهضر على السيرة الذاتية ديالي", "Talk about my CV", "Parler de mon CV")}
        </h2>
        <p {...dirProps} className="mt-1 font-semibold text-muted break-words">
          {copy(
            lang,
            `تدربتي على ${counts.practised} من ${counts.total} سؤال · تقنتي ${counts.mastered}`,
            `Practised ${counts.practised} of ${counts.total} questions · mastered ${counts.mastered}`,
            `${counts.practised} questions pratiquées sur ${counts.total} · ${counts.mastered} maîtrisées`,
          )}
        </p>
      </div>
    </div>
  );

  /* ---------------- hub ---------------- */
  if (state.mode === "hub" || !question) {
    const visibleIds = visibleCvQuestionIds(state);
    return (
      <div className="anim-slide-up mx-auto w-full max-w-2xl pb-16">
        {header}
        <div className="mt-4">
          <Progress value={counts.total ? counts.mastered / counts.total : 0} label={copy(lang, "تقدم السيرة الذاتية", "CV progress", "Progrès CV")} />
        </div>
        <p {...dirProps} className="mt-4 text-lg leading-relaxed break-words">
          {copy(
            lang,
            "كل سؤال كيجيك أولاً بوحدو: جاوب بصوت عالي قبل ما تشوف الجواب. إلا تعطلتي، بين الكلمات المفتاحية، من بعد الجواب القصير، من بعد الجواب المفصل. الأفعال اللي تحت كل سؤال هي أفعال Top 30 اللي كتستعملها في الجواب.",
            "Each question comes first on its own: answer aloud before seeing the model. If you are stuck, reveal keywords, then the short answer, then the detailed one. The verbs under each question are the Top 30 verbs the answer uses.",
            "Chaque question arrive d'abord seule : réponds à voix haute avant de voir le modèle. Si tu bloques, révèle les mots-clés, puis la réponse courte, puis la réponse détaillée.",
          )}
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Btn variant="primary" className="min-h-[64px] w-full text-lg" onClick={() => onStateChange(startCvMock(state))}>
            {state.mockDone
              ? copy(lang, "عاود المقابلة الكاملة", "Redo the full mock interview", "Refaire l'entretien complet")
              : copy(lang, "مقابلة كاملة من الأول للأخير", "Full mock interview, start to finish", "Entretien complet, du début à la fin")}
          </Btn>
          <Btn
            variant="secondary"
            className="min-h-[64px] w-full text-lg"
            onClick={() => onStateChange(openCvQuestion(state, randomCvQuestionId(state)))}
          >
            {copy(lang, "سؤال عشوائي", "Random question", "Question au hasard")}
          </Btn>
        </div>
        {state.mockDone && (
          <p {...dirProps} className="mt-3 font-semibold text-muted break-words">
            {copy(lang, "ساليتي المقابلة الكاملة مرة على الأقل. عاودها حتى تولي الأجوبة طبيعية.", "You finished the full mock at least once. Repeat it until the answers feel natural.", "Tu as terminé l'entretien complet au moins une fois. Refais-le jusqu'à ce que les réponses soient naturelles.")}
          </p>
        )}

        <h3 {...dirProps} className="mt-7 text-lg font-semibold break-words">
          {copy(lang, "الأقسام", "Categories", "Catégories")}
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={state.category === "all"}
            onClick={() => onStateChange(setCvCategory(state, "all"))}
            className={`pressable min-h-[52px] rounded-full border px-4 py-2 font-semibold ${state.category === "all" ? "bg-primary text-onPrimary border-primary" : "bg-surface text-ink border-line"}`}
          >
            <span {...dirProps}>{copy(lang, "الكل", "All", "Tout")}</span> · {counts.total}
          </button>
          {CV_CATEGORIES.map((category) => {
            const bucket = counts.byCategory[category.id];
            const active = state.category === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={active}
                onClick={() => onStateChange(setCvCategory(state, active ? "all" : category.id))}
                className={`pressable min-h-[52px] rounded-full border px-4 py-2 font-semibold ${active ? "bg-primary text-onPrimary border-primary" : "bg-surface text-ink border-line"}`}
              >
                <span {...dirProps}>{copy(lang, category.titleDarija, category.titleEnglish, category.titleFrancais)}</span>
                {" · "}{bucket.mastered}/{bucket.total}
              </button>
            );
          })}
        </div>
        {state.category !== "all" && (
          <p {...dirProps} className="mt-3 font-semibold leading-relaxed text-ink2 break-words">
            {CV_CATEGORIES.find((c) => c.id === state.category)?.goalDarija}
          </p>
        )}

        <h3 {...dirProps} className="mt-7 text-lg font-semibold break-words">
          {copy(lang, "أسئلة على حساب مجموعة الأفعال", "Questions by verb group", "Questions par groupe de verbes")}
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={state.groupFilter === null}
            onClick={() => onStateChange(setCvGroupFilter(state, null))}
            className={`pressable min-h-[52px] rounded-full border px-4 py-2 font-semibold ${state.groupFilter === null ? "bg-primary text-onPrimary border-primary" : "bg-surface text-ink border-line"}`}
          >
            <span {...dirProps}>{copy(lang, "كل المجموعات", "All groups", "Tous les groupes")}</span>
          </button>
          {TOP30_GROUPS.map((group) => {
            const active = state.groupFilter === group.index;
            return (
              <button
                key={group.index}
                type="button"
                aria-pressed={active}
                onClick={() => onStateChange(setCvGroupFilter(state, active ? null : group.index))}
                className={`pressable min-h-[52px] rounded-full border px-4 py-2 font-semibold ${active ? "bg-primary text-onPrimary border-primary" : "bg-surface text-ink border-line"}`}
              >
                <span {...dirProps}>{copy(lang, `المجموعة ${group.index + 1}`, `Group ${group.index + 1}`, `Groupe ${group.index + 1}`)}</span>
                {" · "}<span lang="fr">{group.verbs.map((v) => v.infinitive).join(" ")}</span>
              </button>
            );
          })}
        </div>

        <p {...dirProps} className="mt-6 font-semibold text-muted break-words">
          {copy(lang, `${visibleIds.length} سؤال باين`, `${visibleIds.length} questions shown`, `${visibleIds.length} questions affichées`)}
        </p>
        <div className="mt-3 space-y-2">
          {visibleIds.map((id) => {
            const q = cvQuestionById[id];
            const p = cvProgressFor(state, id);
            const category = CV_CATEGORIES.find((c) => c.id === q.category);
            return (
              <button
                key={id}
                type="button"
                onClick={() => onStateChange(openCvQuestion(state, id))}
                className="pressable min-h-[72px] w-full rounded-2xl border border-line bg-surface px-4 py-3 text-start"
              >
                <span className="flex flex-wrap items-start justify-between gap-2">
                  <span lang="fr" className="min-w-0 flex-1 text-lg font-semibold leading-snug break-words">{q.questionFr}</span>
                  <span className="flex shrink-0 gap-1.5">
                    {p.mastered && <span className="rounded-full bg-good px-2.5 py-1 text-xs font-semibold">✓</span>}
                    {p.hard && (
                      <span {...dirProps} className="rounded-full bg-bad px-2.5 py-1 text-xs font-semibold">
                        {copy(lang, "صعيبة", "Hard", "Difficile")}
                      </span>
                    )}
                    {p.practised && !p.mastered && <span aria-hidden className="rounded-full bg-control px-2.5 py-1 text-xs font-semibold">●</span>}
                  </span>
                </span>
                <span dir="rtl" lang="ar" className="mt-1 block font-semibold text-ink2 break-words">{q.questionDarija}</span>
                <span className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span {...dirProps} className="text-xs font-semibold text-muted">
                    {category ? copy(lang, category.titleDarija, category.titleEnglish, category.titleFrancais) : ""}
                  </span>
                  {q.verbs.map((verbId) => (
                    <span key={verbId} lang="fr" className="rounded-full bg-control px-2 py-0.5 text-xs font-semibold">
                      {verbById[verbId]?.infinitive ?? verbId}
                    </span>
                  ))}
                </span>
              </button>
            );
          })}
          {visibleIds.length === 0 && (
            <Panel>
              <p {...dirProps} className="font-semibold break-words">
                {copy(lang, "ما كاين حتى سؤال بهاد الاختيار. بدّل القسم ولا المجموعة.", "No question matches this filter. Change the category or group.", "Aucune question avec ce filtre. Change la catégorie ou le groupe.")}
              </p>
            </Panel>
          )}
        </div>
      </div>
    );
  }

  /* ---------------- question / mock ---------------- */
  const progress = cvProgressFor(state, question.id);
  const category = CV_CATEGORIES.find((c) => c.id === question.category);
  const isMock = state.mode === "mock";
  const helpLevel = state.helpLevel;

  const stickyPrev = isMock
    ? { label: copy(lang, "اللي قبل", "Previous", "Précédent"), action: () => onStateChange(backCvMock(state)), disabled: state.mockIndex === 0 }
    : { label: copy(lang, "اللي قبل", "Previous", "Précédent"), action: () => onStateChange(stepCvQuestion(state, -1)), disabled: false };
  const stickyNext = isMock
    ? {
        label: state.mockIndex + 1 >= state.mockQueue.length
          ? copy(lang, "سالي المقابلة", "Finish the mock", "Terminer l'entretien")
          : copy(lang, "السؤال اللي جاي", "Next question", "Question suivante"),
        action: () => onStateChange(advanceCvMock(markCvPractised(state, question.id))),
        disabled: false,
      }
    : {
        label: copy(lang, "السؤال اللي جاي", "Next question", "Question suivante"),
        action: () => onStateChange(stepCvQuestion(markCvPractised(state, question.id), 1)),
        disabled: false,
      };

  return (
    <div className="anim-slide-up mx-auto w-full max-w-2xl pb-40 md:pb-32">
      {header}
      <p {...dirProps} className="mt-4 font-semibold text-muted break-words">
        {category ? copy(lang, category.titleDarija, category.titleEnglish, category.titleFrancais) : ""}
        {isMock ? ` · ${copy(lang, "مقابلة كاملة", "Full mock", "Entretien complet")} ${state.mockIndex + 1}/${state.mockQueue.length}` : ""}
        {progress.repeats > 0 ? ` · ${copy(lang, `عاودتها ${progress.repeats} مرة`, `Repeated ${progress.repeats} times`, `Répétée ${progress.repeats} fois`)}` : ""}
      </p>
      {isMock && (
        <div className="mt-3">
          <Progress value={state.mockQueue.length ? (state.mockIndex + 1) / state.mockQueue.length : 0} label={copy(lang, "تقدم المقابلة", "Mock progress", "Progrès de l'entretien")} />
        </div>
      )}

      <section className="mt-4 rounded-2xl border border-line bg-surface p-5 sm:p-6">
        {activeFollowUp ? (
          <>
            <p {...dirProps} className="font-semibold text-muted break-words">
              {copy(lang, "سؤال متابعة: جاوب عليه بصوت عالي بنفس الأفكار.", "Follow-up: answer it aloud with the same ideas.", "Question de suivi : réponds à voix haute avec les mêmes idées.")}
            </p>
            <p lang="fr" className="mt-3 text-3xl font-semibold leading-snug break-words sm:text-4xl">{activeFollowUp}</p>
            <button
              type="button"
              onClick={() => { setActiveFollowUp(null); onStateChange(setCvHelpLevel(state, 0)); }}
              className="pressable mt-4 min-h-[52px] rounded-full border border-line bg-surface px-4 py-2 font-semibold"
            >
              <span {...dirProps}>{copy(lang, "رجع للسؤال الأصلي", "Back to the main question", "Retour à la question principale")}</span>
            </button>
          </>
        ) : (
          <>
            <p lang="fr" className="text-3xl font-semibold leading-snug break-words sm:text-4xl">{question.questionFr}</p>
            <p dir="rtl" lang="ar" className="mt-3 text-2xl font-semibold leading-snug break-words">{question.questionDarija}</p>
            <p lang="en" className="mt-1 text-sm font-semibold text-muted break-words">{question.questionEn}</p>
          </>
        )}

        <p {...dirProps} className="mt-5 rounded-2xl bg-surface2 px-4 py-4 text-lg font-semibold leading-relaxed break-words">
          {copy(
            lang,
            "جاوب بصوت عالي أولاً، بلا ما تشوف الجواب. سجل صوتك إلا بغيتي وسمع راسك. التسجيل كيبقى غير في هاد الجهاز.",
            "Answer aloud first, without looking at the model. Record yourself if you want and listen back. The recording stays only on this device.",
            "Réponds d'abord à voix haute, sans regarder le modèle. Enregistre-toi si tu veux. L'enregistrement reste sur cet appareil.",
          )}
        </p>

        <div className="mt-4">
          <VoiceRecorder
            lang={lang}
            resetKey={`${question.id}-${activeFollowUp ?? "main"}`}
            onRecorded={() => onStateChange(markCvPractised(state, question.id))}
          />
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Btn
            variant="secondary"
            className="min-h-[56px] w-full"
            onClick={() => onStateChange(repeatCvQuestion(state, question.id))}
          >
            {copy(lang, `قلتها بصوت عالي، عاودتها ${progress.repeats}`, `I said it aloud, repeats ${progress.repeats}`, `Je l'ai dit à voix haute, répétitions ${progress.repeats}`)}
          </Btn>
          {helpLevel === 0 && (
            <Btn variant="primary" className="min-h-[56px] w-full" onClick={() => onStateChange(setCvHelpLevel(state, 1))}>
              {copy(lang, "تعطلت، بين الكلمات المفتاحية", "I'm stuck, show keywords", "Je bloque, montrer les mots-clés")}
            </Btn>
          )}
          {helpLevel === 1 && (
            <Btn variant="primary" className="min-h-[56px] w-full" onClick={() => onStateChange(setCvHelpLevel(state, 2))}>
              {copy(lang, "بين الجواب القصير", "Show the short answer", "Montrer la réponse courte")}
            </Btn>
          )}
          {helpLevel === 2 && (
            <Btn variant="primary" className="min-h-[56px] w-full" onClick={() => onStateChange(setCvHelpLevel(state, 3))}>
              {copy(lang, "بين الجواب المفصل", "Show the detailed answer", "Montrer la réponse détaillée")}
            </Btn>
          )}
          {helpLevel === 3 && (
            <Btn variant="secondary" className="min-h-[56px] w-full" onClick={() => onStateChange(setCvHelpLevel(state, 0))}>
              {copy(lang, "خبي الجواب وعاود بوحدي", "Hide the answer, retry alone", "Cacher la réponse, réessayer seul")}
            </Btn>
          )}
        </div>

        {helpLevel >= 1 && (
          <div className="mt-5">
            <h3 {...dirProps} className="font-semibold break-words">
              {copy(lang, "الكلمات المفتاحية", "Keywords", "Mots-clés")}
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {question.keywords.map((keyword) => (
                <span key={keyword} lang="fr" className="rounded-full bg-control px-3 py-2 font-semibold">{keyword}</span>
              ))}
            </div>
          </div>
        )}

        {helpLevel >= 2 && (
          <div className="mt-5 rounded-2xl bg-surface2 p-4">
            <h3 {...dirProps} className="font-semibold break-words">
              {copy(lang, "الجواب القصير: حفظو وقولو بصوت عالي", "Short answer: learn it and say it aloud", "Réponse courte : apprends-la et dis-la à voix haute")}
            </h3>
            <p lang="fr" className="mt-2 text-xl font-semibold leading-relaxed break-words">{question.short}</p>
          </div>
        )}

        {helpLevel >= 3 && (
          <>
            <div className="mt-4 rounded-2xl bg-surface2 p-4">
              <h3 {...dirProps} className="font-semibold break-words">
                {copy(lang, "الجواب المفصل", "Detailed answer", "Réponse détaillée")}
              </h3>
              <p lang="fr" className="mt-2 text-lg leading-relaxed break-words">{question.detailed}</p>
            </div>
            <div className="mt-4">
              <h3 {...dirProps} className="font-semibold break-words">
                {copy(lang, "علاش هاد الجواب خدام", "Why this answer works", "Pourquoi cette réponse marche")}
              </h3>
              <p dir="rtl" lang="ar" className="mt-2 text-lg leading-relaxed break-words">{question.whyDarija}</p>
            </div>
            <div className="mt-4">
              <h3 {...dirProps} className="font-semibold break-words">
                {copy(lang, "أسئلة يقدر يسولك من بعد: ضغط على واحد وجاوب بصوت عالي", "Follow-ups they may ask: tap one and answer aloud", "Questions de suivi possibles : touche-en une et réponds à voix haute")}
              </h3>
              <div className="mt-2 grid gap-2">
                {question.followUps.map((followUp) => (
                  <button
                    key={followUp}
                    type="button"
                    onClick={() => { setActiveFollowUp(followUp); onStateChange(setCvHelpLevel(state, 0)); }}
                    className="pressable min-h-[56px] w-full rounded-2xl border border-line bg-surface px-4 py-3 text-start"
                  >
                    <span lang="fr" className="text-lg font-semibold break-words">{followUp}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="mt-6">
          <h3 {...dirProps} className="font-semibold break-words">
            {copy(lang, "أفعال Top 30 في هاد الجواب: ضغط على فعل تشوف المعنى وكل الضمائر والأزمنة", "Top 30 verbs in this answer: tap a verb for meaning, every pronoun and the tenses", "Verbes Top 30 de cette réponse : touche un verbe pour le sens, tous les pronoms et les temps")}
          </h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {question.verbs.map((verbId) => {
              const verb = verbById[verbId];
              const active = openVerbId === verbId;
              return (
                <button
                  key={verbId}
                  type="button"
                  aria-expanded={active}
                  onClick={() => setOpenVerbId(active ? null : verbId)}
                  className={`pressable min-h-[52px] rounded-full border px-4 py-2 font-semibold ${active ? "bg-primary text-onPrimary border-primary" : "bg-surface text-ink border-line"}`}
                >
                  <span lang="fr">{verb?.infinitive ?? verbId}</span>
                </button>
              );
            })}
          </div>
          {openVerbId && (
            <div className="mt-3">
              <VerbTagPanel verbId={openVerbId} lang={lang} />
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            aria-pressed={progress.hard}
            onClick={() => onStateChange(toggleCvHard(state, question.id))}
            className={`pressable min-h-[56px] rounded-2xl border px-4 py-3 font-semibold ${progress.hard ? "bg-bad border-bad text-ink" : "bg-surface border-line text-ink"}`}
          >
            <span {...dirProps}>{copy(lang, "صعيبة عليا", "Hard for me", "Difficile pour moi")}</span>
          </button>
          <button
            type="button"
            aria-pressed={progress.mastered}
            onClick={() => onStateChange(toggleCvMastered(state, question.id))}
            className={`pressable min-h-[56px] rounded-2xl border px-4 py-3 font-semibold ${progress.mastered ? "bg-good border-good text-ink" : "bg-surface border-line text-ink"}`}
          >
            <span {...dirProps}>{copy(lang, "تقنتها، كنقولها بوحدي", "Mastered, I can say it alone", "Maîtrisée, je la dis seul")}</span>
            {progress.mastered ? " ✓" : ""}
          </button>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))] z-20 border-t border-line bg-canvas px-3 py-3 md:bottom-4 md:border-0 md:bg-transparent md:px-0">
        <div className="mx-auto grid w-full max-w-2xl grid-cols-[1fr_2fr] gap-2">
          <Btn variant="secondary" className="min-h-[64px] w-full text-lg" disabled={stickyPrev.disabled} onClick={stickyPrev.action}>
            {stickyPrev.label}
          </Btn>
          <Btn variant="primary" className="min-h-[64px] w-full text-lg" disabled={stickyNext.disabled} onClick={stickyNext.action}>
            {stickyNext.label}
          </Btn>
        </div>
      </div>
    </div>
  );
}
