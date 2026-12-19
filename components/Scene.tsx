"use client";

import { useEffect, useRef, useState } from "react";
import {
  evaluateAddressAnswer,
  evaluatePronounFlip,
  evaluateRecipientAnswer,
  evaluateWhenAnswer,
  type Branch,
} from "../lib/evaluate";
import { t } from "../lib/i18n";
import { speak } from "../lib/speech";
import { pick, type HelpLang, type Localized } from "../lib/types";
import { AnswerBox, Badge, btnGhost, btnPine, btnPrimary, Card, Fr, Help, ListenButtons } from "./ui";

export interface SceneResult {
  hintsUsed: number;
  meaningReached: boolean;
  targetUsed: boolean;
  selfChecked: boolean;
  phraseFr: string;
  phraseMeaning: string;
}

interface Situation {
  branch: Exclude<Branch, "unclear">;
  info: Localized;
  model: string;
  hint: string;
  meaning: Localized;
}

const SITUATIONS: Situation[] = [
  {
    branch: "sent",
    info: { darija: "صيفطتيها البارح", arabizi: "Sift-tiha lbareh", en: "You sent it yesterday" },
    model: "Oui, je te l’ai envoyée hier.",
    hint: "Oui, je te l’…",
    meaning: { darija: "إيه، صيفطتها ليك البارح.", arabizi: "Iyeh, sift-ha lik lbareh.", en: "Yes, I sent it to you yesterday." },
  },
  {
    branch: "sending_now",
    info: { darija: "راك كتصيفطها دابا", arabizi: "Rak katsift-ha daba", en: "You're sending it right now" },
    model: "Je te l’envoie là, maintenant.",
    hint: "Je te l’…",
    meaning: { darija: "راني كنصيفطها ليك دابا.", arabizi: "Rani kansift-ha lik daba.", en: "I'm sending it to you right now." },
  },
  {
    branch: "will_send",
    info: { darija: "غتصيفطها من بعد الخدمة", arabizi: "Ghadsift-ha men be3d l-khedma", en: "You'll send it after work" },
    model: "Je te l’enverrai après le boulot.",
    hint: "Je te l’enverr…",
    meaning: { darija: "غنصيفطها ليك من بعد الخدمة.", arabizi: "Ghansift-ha lik men be3d l-khedma.", en: "I'll send it to you after work." },
  },
  {
    branch: "not_yet",
    info: { darija: "باقي ما صيفطتيهاش", arabizi: "Ba9i ma sift-tihach", en: "You haven't sent it yet" },
    model: "Pas encore. Je te l’enverrai après le boulot.",
    hint: "Pas encore, je te l’…",
    meaning: { darija: "باقي. غنصيفطها ليك من بعد الخدمة.", arabizi: "Ba9i. Ghansift-ha lik men be3d l-khedma.", en: "Not yet. I'll send it to you after work." },
  },
];

const FOLLOW_UPS: Record<string, { prompt: string; model: string; hint: string }> = {
  sent: { prompt: "Ah bon ? J’ai rien reçu. Tu l’as envoyée à qui ?", model: "À Samir. Je te l’envoie aussi.", hint: "À… Je te l’envoie aussi." },
  sending_now: { prompt: "Parfait, je regarde… Oui, je l’ai reçue, merci !", model: "De rien, ça marche.", hint: "De rien…" },
  will_send: { prompt: "Vers quelle heure ?", model: "Vers six heures, après le boulot.", hint: "Vers… heures." },
  not_yet: { prompt: "Pas de souci. Tu l’enverras quand ?", model: "Ce soir, après le boulot.", hint: "Ce soir…" },
  unclear: { prompt: "Comment ça ? Tu l’as envoyée ou pas encore ?", model: "Pas encore, je te l’envoie ce soir.", hint: "Pas encore…" },
};

const FEEDBACK = {
  ok: { darija: "المعنى وصل، والمحادثة غتكمل على حساب جوابك.", arabizi: "L-ma3na wsel, w l-mohadata ghatkemmel 3la hsab jawabek.", en: "Meaning reached — the conversation continues based on your answer." },
  negated: { darija: "هاد الجواب كيعني باقي ما تصيفطاتش. النفي كيبدّل المعنى كامل.", arabizi: "Had l-jawab kay3ni ba9i ma tsiftatch. N-nafi kaybeddel l-ma3na kamel.", en: "That answer means it hasn't been sent. The negation changes everything." },
  wrongTense: { darija: "الجملة مفهومة، ولكن الزمن ماشي هو ديال المعلومة اللي عندك. المحادثة غتكمل على حساب شنو قلتي فعلاً.", arabizi: "L-jomla mafhouma, walakin z-zaman machi huwa dyal l-ma3louma li 3andek. L-mohadata ghatkemmel 3la hsab chnou 9olti fe3lan.", en: "Understandable sentence, but the tense doesn't match your information card. The conversation follows what you actually said." },
  unclear: { darija: "ما فهمتش مزيان. عاود، أو خد تلميح.", arabizi: "Ma fhemtch mzyan. 3awd, aw khod talmih.", en: "I didn't quite get that. Try again, or take a hint." },
  flipTarget: { darija: "هادي هي: جوج ضمائر، الاتجاه صحيح.", arabizi: "Hadi hiya: jouj dama2ir, l-ittijah s-hih.", en: "That's it: two pronouns, direction correct." },
  flipStep: { darija: "صحيحة. دابا جرّب تختصر « l’adresse » بـ« l’ »: Elle me l’envoie.", arabizi: "S-hiha. Daba jerreb tekhtaser « l’adresse » b « l’ »: Elle me l’envoie.", en: "Correct. Now try shortening “l’adresse” to “l’”: Elle me l’envoie." },
  flipWrong: { darija: "شكون كيصيفط لشكون؟ هي ← أنا. Elle me…", arabizi: "Chkoun kaysift l chkoun? Hiya → ana. Elle me…", en: "Who sends to whom? She → me. Elle me…" },
} satisfies Record<string, Localized>;

type Step = "choose" | "answer" | "followup" | "flip" | "recap";

export default function Scene({
  lang,
  onComplete,
  onSavePhrase,
  onExit,
}: {
  lang: HelpLang;
  onComplete: (r: SceneResult) => void;
  onSavePhrase: (fr: string, meaning: string) => void;
  onExit: () => void;
}) {
  const [step, setStep] = useState<Step>("choose");
  const [situation, setSituation] = useState<Situation>(SITUATIONS[0]);
  const [answer, setAnswer] = useState("");
  const [detected, setDetected] = useState<Branch>("unclear");
  const [meaningReached, setMeaningReached] = useState(false);
  const [targetUsed, setTargetUsed] = useState(false);
  const [selfChecked, setSelfChecked] = useState(false);
  const [feedback, setFeedback] = useState<Localized | null>(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showPrompt, setShowPrompt] = useState(false);
  const [saved, setSaved] = useState(false);
  const completedRef = useRef(false);

  const followUp = FOLLOW_UPS[detected] ?? FOLLOW_UPS.unclear;

  function resetTurn() {
    setAnswer("");
    setFeedback(null);
    setHintLevel(0);
    setShowPrompt(false);
  }

  function takeHint() {
    if (hintLevel < 2) {
      setHintLevel(hintLevel + 1);
      setHintsUsed((h) => h + 1);
    }
  }

  function choose(s: Situation) {
    setSituation(s);
    resetTurn();
    setStep("answer");
    // Hear the oral prompt before any French text is shown.
    setTimeout(() => speak("T’as envoyé l’adresse ?"), 350);
  }

  function checkAnswer() {
    const r = evaluateAddressAnswer(answer, situation.branch);
    setDetected(r.branch);
    setMeaningReached(r.meaningReached);
    setTargetUsed(r.targetUsed);
    if (r.branch === "unclear") {
      setFeedback(FEEDBACK.unclear);
      return;
    }
    setFeedback(r.meaningReached ? FEEDBACK.ok : r.reason === "negated_not_sent" ? FEEDBACK.negated : FEEDBACK.wrongTense);
  }

  function selfCheckAnswer() {
    setSelfChecked(true);
    setDetected(situation.branch);
    setMeaningReached(true);
    setFeedback(FEEDBACK.ok);
  }

  function goFollowUp() {
    resetTurn();
    setStep("followup");
    setTimeout(() => speak(followUp.prompt), 350);
  }

  function checkFollowUp() {
    const ok =
      detected === "sent"
        ? evaluateRecipientAnswer(answer).meaningReached
        : detected === "sending_now"
          ? /rien|marche|parfait|super|avec plaisir/i.test(answer) || answer.trim().length > 1
          : evaluateWhenAnswer(answer).meaningReached;
    setFeedback(ok ? FEEDBACK.ok : FEEDBACK.unclear);
    if (ok) setTimeout(goFlip, 900);
  }

  function goFlip() {
    resetTurn();
    setStep("flip");
    setTimeout(() => speak("Et si c’est elle qui t’envoie l’adresse ?"), 350);
  }

  function checkFlip() {
    const r = evaluatePronounFlip(answer);
    if (r.targetUsed) {
      setTargetUsed(true);
      setFeedback(FEEDBACK.flipTarget);
      setTimeout(() => setStep("recap"), 1100);
    } else if (r.steppingStone) {
      setFeedback(FEEDBACK.flipStep);
    } else {
      setFeedback(FEEDBACK.flipWrong);
    }
  }

  function restart() {
    completedRef.current = false;
    setSaved(false);
    setHintsUsed(0);
    setSelfChecked(false);
    setMeaningReached(false);
    setTargetUsed(false);
    resetTurn();
    setStep("choose");
  }

  useEffect(() => {
    if (step === "recap" && !completedRef.current) {
      completedRef.current = true;
      onComplete({
        hintsUsed,
        meaningReached,
        targetUsed,
        selfChecked,
        phraseFr: situation.model,
        phraseMeaning: pick(situation.meaning, lang),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const hintBlock = (hint: string, model: string, meaning?: Localized) => (
    <div className="space-y-2">
      {hintLevel >= 1 && (
        <p className="rounded-xl bg-sand/60 px-4 py-3 text-lg">
          <Fr className="font-semibold">{hint}</Fr>
        </p>
      )}
      {hintLevel >= 2 && (
        <div className="rounded-xl border border-pine/30 bg-pine/5 px-4 py-3">
          <p className="text-lg font-semibold"><Fr>{model}</Fr></p>
          {meaning && (
            <p className="mt-1 text-ink/75">
              <Help lang={lang}>{t("meaning", lang)}: {pick(meaning, lang)}</Help>
            </p>
          )}
          <div className="mt-2"><ListenButtons text={model} lang={lang} /></div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {hintLevel < 1 && (
          <button type="button" className={btnGhost} onClick={takeHint}>
            💡 <Help lang={lang}>{t("hint", lang)}</Help> · <Fr>Je te…</Fr>
          </button>
        )}
        {hintLevel === 1 && (
          <button type="button" className={btnGhost} onClick={takeHint}>
            <Help lang={lang}>{t("iBlock", lang)} — {t("revealModel", lang)}</Help>
          </button>
        )}
      </div>
    </div>
  );

  const promptBlock = (prompt: string, clear?: string) => (
    <div className="space-y-3">
      <ListenButtons text={prompt} lang={lang} />
      <div>
        <button type="button" className={btnGhost} aria-expanded={showPrompt} onClick={() => setShowPrompt(!showPrompt)}>
          <Help lang={lang}>{showPrompt ? t("hideText", lang) : t("showText", lang)}</Help>
        </button>
        {showPrompt && (
          <p className="mt-2 rounded-xl bg-sand/50 px-4 py-3 text-xl font-semibold">
            <Fr>« {prompt} »</Fr>
            {clear && <span className="mt-1 block text-base font-normal text-ink/70"><Fr>{clear}</Fr></span>}
          </p>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-ink"><Fr>Parler</Fr></h2>
        <Badge tone="terra"><Fr>Jour 1 · L’appel</Fr></Badge>
      </div>

      {step === "choose" && (
        <Card>
          <p className="text-ink/85">
            <Help lang={lang}>
              {pick(
                {
                  darija: "صاحبتك كتعيّط ليك حيت ضاع ليها العنوان. غتسمع السؤال قبل ما يبان أي نص. اختار المعلومة ديالك:",
                  arabizi: "Sahbtek kat3iyet lik hit da3 liha l3onwan. Ghatsme3 s-soual 9bel ma yban ay nass. Khtar l-ma3louma dyalek:",
                  en: "Your friend calls because she lost the address. You'll hear the question before seeing any text. Pick your situation:",
                },
                lang,
              )}
            </Help>
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {SITUATIONS.map((s) => (
              <button
                key={s.branch}
                type="button"
                onClick={() => choose(s)}
                className="min-h-16 rounded-2xl border-2 border-sand bg-cream px-4 py-3 text-left text-lg font-semibold text-ink transition hover:border-terra focus:outline-none focus-visible:ring-2 focus-visible:ring-pine"
              >
                <Help lang={lang}>{pick(s.info, lang)}</Help>
              </button>
            ))}
          </div>
        </Card>
      )}

      {step === "answer" && (
        <Card>
          <Badge><Help lang={lang}>{pick(situation.info, lang)}</Help></Badge>
          <div className="mt-4">{promptBlock("T’as envoyé l’adresse ?", "Tu as envoyé l’adresse ?")}</div>
          <p className="mb-3 mt-5 font-semibold text-ink"><Help lang={lang}>{t("yourTurn", lang)}</Help></p>
          <AnswerBox lang={lang} value={answer} onChange={setAnswer} onSubmit={checkAnswer} onSelfCheck={selfCheckAnswer} />
          <div className="mt-4">{hintBlock(situation.hint, situation.model, situation.meaning)}</div>
          {feedback && (
            <div className="mt-4 rounded-2xl bg-cream px-4 py-3" role="status">
              <p><Help lang={lang}>{pick(feedback, lang)}</Help></p>
              {detected !== "unclear" && (
                <button type="button" className={`${btnPrimary} mt-3 w-full`} onClick={goFollowUp}>
                  <Help lang={lang}>{t("continueBtn", lang)}</Help> →
                </button>
              )}
            </div>
          )}
        </Card>
      )}

      {step === "followup" && (
        <Card>
          <div>{promptBlock(followUp.prompt)}</div>
          <p className="mb-3 mt-5 font-semibold text-ink"><Help lang={lang}>{t("yourTurn", lang)}</Help></p>
          <AnswerBox lang={lang} value={answer} onChange={setAnswer} onSubmit={checkFollowUp} onSelfCheck={goFlip} />
          <div className="mt-4">{hintBlock(followUp.hint, followUp.model)}</div>
          {feedback && (
            <div className="mt-4 rounded-2xl bg-cream px-4 py-3" role="status">
              <p><Help lang={lang}>{pick(feedback, lang)}</Help></p>
              <button type="button" className={`${btnGhost} mt-3`} onClick={goFlip}>
                <Help lang={lang}>{t("continueBtn", lang)}</Help> →
              </button>
            </div>
          )}
        </Card>
      )}

      {step === "flip" && (
        <Card>
          <p className="text-xl font-semibold"><Fr>Et si c’est elle qui t’envoie l’adresse ?</Fr></p>
          <div className="mt-3 flex flex-wrap gap-2">
            <ListenButtons text="Et si c’est elle qui t’envoie l’adresse ?" lang={lang} compact />
            <button
              type="button"
              className={btnGhost}
              aria-label="Écouter le morceau : elle me"
              onClick={() => speak("elle me", 0.65)}
            >
              🔊 <Fr>« elle me »</Fr>
            </button>
          </div>
          <p className="mb-3 mt-5 font-semibold text-ink"><Help lang={lang}>{t("yourTurn", lang)}</Help></p>
          <AnswerBox lang={lang} value={answer} onChange={setAnswer} onSubmit={checkFlip} onSelfCheck={() => setStep("recap")} />
          <div className="mt-4">{hintBlock("Elle me l’…", "Elle me l’envoie.", {
            darija: "هي كتصيفطها ليا. (تقدر تبدا بـ« Elle m’envoie l’adresse. »)",
            arabizi: "Hiya katsift-ha liya. (T9der tbda b « Elle m’envoie l’adresse. »)",
            en: "She's sending it to me. (You can start with “Elle m’envoie l’adresse.”)",
          })}</div>
          {feedback && (
            <div className="mt-4 rounded-2xl bg-cream px-4 py-3" role="status">
              <p><Help lang={lang}>{pick(feedback, lang)}</Help></p>
              <button type="button" className={`${btnGhost} mt-3`} onClick={() => setStep("recap")}>
                <Help lang={lang}>{t("continueBtn", lang)}</Help> →
              </button>
            </div>
          )}
        </Card>
      )}

      {step === "recap" && (
        <Card>
          <h3 className="font-display text-xl font-bold"><Help lang={lang}>{t("recap", lang)}</Help></h3>
          <ul className="mt-4 space-y-3 text-lg">
            <li>{meaningReached ? "✅" : "🔁"} <Help lang={lang}>{t(meaningReached ? "meaningReached" : "meaningMissed", lang)}</Help></li>
            <li>{targetUsed ? "✅" : "🔁"} <Help lang={lang}>{t(targetUsed ? "targetUsed" : "targetMissed", lang)}</Help>
              <span className="block text-base text-ink/70"><Fr>je te l’… / elle me l’…</Fr></span>
            </li>
            <li>💡 <Help lang={lang}>{t("hintsUsed", lang)}: {hintsUsed}</Help></li>
            {selfChecked && (
              <li className="text-base text-ink/70">
                <Help lang={lang}>
                  {pick({ darija: "تقييم ذاتي: قلتيها بصوتك بلا تحقق آلي.", arabizi: "Ta9yim dati: 9oltiha b soutek bla t-he99o9 ali.", en: "Self-check: you said it aloud without automatic checking." }, lang)}
                </Help>
              </li>
            )}
          </ul>
          <div className="mt-5 rounded-2xl bg-cream px-4 py-3">
            <p className="text-xl font-semibold"><Fr>{situation.model}</Fr></p>
            <p className="mt-1 text-ink/75"><Help lang={lang}>{pick(situation.meaning, lang)}</Help></p>
            <div className="mt-2"><ListenButtons text={situation.model} lang={lang} /></div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              disabled={saved}
              className={btnPine}
              onClick={() => {
                onSavePhrase(situation.model, pick(situation.meaning, lang));
                setSaved(true);
              }}
            >
              <Help lang={lang}>{saved ? t("saved", lang) : t("savePhrase", lang)}</Help>
            </button>
            <button type="button" className={btnGhost} onClick={restart}>
              <Help lang={lang}>{t("retry", lang)}</Help>
            </button>
            <button type="button" className={btnPrimary} onClick={onExit}>
              <Fr>Aujourd’hui</Fr>
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}
