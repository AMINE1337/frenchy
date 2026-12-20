"use client";

/**
 * 📚 Category lesson path player: every vocab category has 4 lessons
 * (Découvrir → Phrases utiles → Mini-dialogue → Test). Orbit blocks only.
 */
import { useMemo, useState } from "react";
import type { Category, Dialogue, HelpLang } from "../lib/types";
import { pick as L } from "../lib/i18n";
import { meaningOf, normalizeFr } from "../lib/evaluate";
import { categoryLessons, categoryPhrases } from "../data/lessons-expand";
import { Btn, Card, CountPill, Figure, Heading, Meta, Panel, PanelTitle, Pill, Progress, Row } from "./ui";

export function CategoryLessonPlayer({
  category,
  step,
  dialogue,
  lang,
  onFinish,
  onExit,
  onWord,
}: {
  category: Category;
  step: 1 | 2 | 3 | 4;
  dialogue?: Dialogue;
  lang: HelpLang;
  onFinish: (pct: number) => void;
  onExit: () => void;
  onWord: (wordId: string, correct: boolean) => void;
}) {
  const lesson = categoryLessons(category.id).find((l) => l.step === step)!;
  const phrases = categoryPhrases[category.id] ?? [];
  const [idx, setIdx] = useState(0);
  const [flip, setFlip] = useState(false);
  const [known, setKnown] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState<number | null>(null);

  const words = useMemo(() => category.words.slice(0, 12), [category]);
  const quiz = useMemo(
    () =>
      words.slice(0, 8).map((w, i) => {
        const others = category.words.filter((x) => x.id !== w.id);
        const distract = [others[i % others.length], others[(i + 3) % others.length], others[(i + 6) % others.length]]
          .filter(Boolean)
          .map((x) => meaningOf(x, lang));
        const options = [...new Set([meaningOf(w, lang), ...distract])].slice(0, 4);
        // deterministic-ish shuffle by index
        return { word: w, options: options.sort((a, b) => ((a.length + i) % 3) - ((b.length + i) % 3)), answer: meaningOf(w, lang) };
      }),
    [words, category, lang],
  );

  const finish = (pct: number) => {
    setDone(pct);
    onFinish(pct);
  };

  const header = (
    <div>
      <Btn variant="link" onClick={onExit}>← {category.emoji} {category.titleFr}</Btn>
      <Heading
        title={`${["🔎", "💬", "🎭", "🎯"][step - 1]} ${L(lang, lesson.titleDarija, lesson.titleEn, lesson.titleFr)}`}
        subtitle={`${L(lang, "Dars", "Lesson", "Leçon")} ${step}/4 · ${category.titleFr}`}
      />
      <div className="flex items-center gap-3 mt-3">
        <div className="flex-1"><Progress value={step / 4} /></div>
        <CountPill>{step}/4</CountPill>
      </div>
    </div>
  );

  if (done !== null) {
    return (
      <div className="pb-10">
        {header}
        <Panel className="mt-4 text-center">
          <div className="text-6xl" aria-hidden>{done >= 80 ? "🏆" : done >= 60 ? "💪" : "🌱"}</div>
          <Figure className="justify-center mt-2" value={`${done}%`} label={L(lang, lesson.titleDarija, lesson.titleEn, lesson.titleFr)} />
          <Btn variant="primary" className="w-full mt-4" onClick={onExit}>
            {step < 4
              ? L(lang, "Dars jay →", "Next lesson →", "Leçon suivante →")
              : L(lang, "Rje3 l catégorie", "Back to category", "Retour à la catégorie")}
          </Btn>
        </Panel>
      </div>
    );
  }

  let body: React.ReactNode = null;

  if (step === 1) {
    const w = words[Math.min(idx, words.length - 1)];
    body = (
      <Panel className="mt-4">
        <Meta>{idx + 1}/{words.length} · {L(lang, "Chouf lkelma, golha b soutek, 9leb lcarte", "See the word, say it aloud, flip the card", "Vois le mot, dis-le à voix haute, retourne la carte")}</Meta>
        <Card flat className="mt-3 text-center">
          <div className="text-4xl" aria-hidden>{category.emoji}</div>
          <p className="font-semibold text-3xl break-words mt-2">{w.fr}</p>
          {flip ? (
            <div className="mt-2 space-y-1">
              <p className="font-semibold text-lg">{meaningOf(w, lang)}</p>
              <Meta className="justify-center">🇫🇷 {w.definitionFr}</Meta>
              <Meta className="justify-center italic">« {w.exampleFr} »</Meta>
            </div>
          ) : (
            <Meta className="justify-center mt-2">{L(lang, "Chnou ma3naha?", "What does it mean?", "Ça veut dire quoi ?")}</Meta>
          )}
        </Card>
        {!flip ? (
          <Btn variant="primary" className="w-full mt-4" onClick={() => setFlip(true)}>
            🃏 {L(lang, "9leb lcarte", "Flip the card", "Retourner la carte")}
          </Btn>
        ) : (
          <div className="grid grid-cols-2 gap-2 mt-4">
            <Btn variant="secondary" onClick={() => {
              onWord(w.id, false); setFlip(false);
              if (idx + 1 >= words.length) finish(Math.round((known / words.length) * 100)); else setIdx(idx + 1);
            }}>↺ {L(lang, "Mazal", "Still learning", "Pas encore")}</Btn>
            <Btn variant="primary" onClick={() => {
              onWord(w.id, true); setFlip(false);
              const k = known + 1; setKnown(k);
              if (idx + 1 >= words.length) finish(Math.round((k / words.length) * 100)); else setIdx(idx + 1);
            }}>✓ {L(lang, "Kan3refha", "I know it", "Je le sais")}</Btn>
          </div>
        )}
      </Panel>
    );
  } else if (step === 2) {
    body = (
      <Panel className="mt-4" title={<>💬 {L(lang, "Phrases tsta3melhom b sah", "Phrases you will really use", "Des phrases que tu vas vraiment utiliser")}</>}>
        <div className="divide-y divide-line">
          {phrases.map((p, i) => (
            <Row
              key={i}
              title={<span className="font-semibold">« {p.fr} »</span>}
              meta={<>{L(lang, p.darija, p.en, p.en)}</>}
              trailing={<CountPill>{i + 1}</CountPill>}
            />
          ))}
        </div>
        <Meta className="mt-3">{L(lang, "9ra koul phrase b soutek 3 marrat.", "Read each phrase aloud 3 times.", "Lis chaque phrase à voix haute 3 fois.")}</Meta>
        <Btn variant="primary" className="w-full mt-4" onClick={() => finish(100)}>
          ✓ {L(lang, "9rithom kamlin", "I read them all", "Je les ai toutes lues")}
        </Btn>
      </Panel>
    );
  } else if (step === 3) {
    const lines = dialogue
      ? dialogue.keyPhrases.map((kp) => ({ fr: kp.fr, darija: kp.darija, en: kp.english }))
      : phrases;
    const line = lines[Math.min(idx, lines.length - 1)];
    body = (
      <Panel className="mt-4">
        <Meta>{idx + 1}/{lines.length} · {dialogue
          ? L(lang, `Mn dialogue: ${dialogue.titleFr}`, `From the dialogue: ${dialogue.titleFr}`, `Du dialogue : ${dialogue.titleFr}`)
          : L(lang, "Gol had ljoumal b7al ila nta f situation", "Say these lines as if you were there", "Dis ces phrases comme si tu y étais")}</Meta>
        <Card flat className="mt-3">
          <p className="font-semibold text-2xl break-words">🗣️ « {line.fr} »</p>
          <Meta className="mt-2">{L(lang, line.darija, line.en, line.en)}</Meta>
        </Card>
        <div className="grid grid-cols-2 gap-2 mt-4">
          <Btn variant="secondary" onClick={() => {
            if (idx + 1 >= lines.length) finish(Math.round((known / lines.length) * 100)); else setIdx(idx + 1);
          }}>↺ {L(lang, "Mazal", "Still learning", "Pas encore")}</Btn>
          <Btn variant="primary" onClick={() => {
            const k = known + 1; setKnown(k);
            if (idx + 1 >= lines.length) finish(Math.round((k / lines.length) * 100)); else setIdx(idx + 1);
          }}>✓ {L(lang, "Golt-ha b souti", "I said it aloud", "Je l'ai dite")}</Btn>
        </div>
      </Panel>
    );
  } else {
    const q = quiz[Math.min(idx, quiz.length - 1)];
    body = (
      <Panel className="mt-4">
        <Meta>{idx + 1}/{quiz.length} · {L(lang, "Chnou ma3na had lkelma?", "What does this word mean?", "Que veut dire ce mot ?")}</Meta>
        <p className="font-semibold text-3xl break-words mt-3">{q.word.fr}</p>
        <Meta className="mt-1 italic">« {q.word.exampleFr} »</Meta>
        <div className="grid gap-2 mt-4">
          {q.options.map((opt) => {
            const isAnswer = normalizeFr(opt) === normalizeFr(q.answer);
            const chosen = pick === opt;
            return (
              <Btn
                key={opt}
                variant="outline"
                disabled={pick !== null}
                onClick={() => {
                  setPick(opt);
                  if (isAnswer) setCorrect(correct + 1);
                  onWord(q.word.id, isAnswer);
                }}
                className={`justify-start text-left ${pick !== null && isAnswer ? "border-[rgb(var(--ok))]" : ""} ${chosen && !isAnswer ? "border-[rgb(var(--bad))]" : ""}`}
              >
                {opt}{pick !== null && isAnswer ? " ✓" : chosen && !isAnswer ? " ✕" : ""}
              </Btn>
            );
          })}
        </div>
        {pick !== null && (
          <Btn variant="primary" className="w-full mt-4" onClick={() => {
            setPick(null);
            if (idx + 1 >= quiz.length) finish(Math.round((correct / quiz.length) * 100));
            else setIdx(idx + 1);
          }}>
            {idx + 1 >= quiz.length ? L(lang, "Sali test", "Finish test", "Terminer le test") : `${L(lang, "So2al jay", "Next question", "Question suivante")} →`}
          </Btn>
        )}
      </Panel>
    );
  }

  return (
    <div className="pb-10">
      {header}
      {body}
      <PanelTitle className="mt-6">📚 {category.titleFr} · 4 {L(lang, "doros", "lessons", "leçons")}</PanelTitle>
      <div className="flex gap-2 mt-2 flex-wrap">
        {categoryLessons(category.id).map((l) => (
          <Pill key={l.id} tone={l.step === step ? "accent" : "neutral"}>
            {l.step}. {L(lang, l.titleDarija, l.titleEn, l.titleFr)}
          </Pill>
        ))}
      </div>
    </div>
  );
}
