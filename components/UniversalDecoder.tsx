"use client";

import { useMemo, useState } from "react";
import {
  DECODER_PRACTICE_WORDS,
  decodePhrase,
  decodeWord,
  type DecoderConfidence,
  type WordDecode,
} from "../lib/decoder";
import { allWords } from "../data/content";
import { normalizeFr } from "../lib/evaluate";
import { pick } from "../lib/i18n";
import type { HelpLang } from "../lib/types";
import { ChunkyButton, ProgressBar } from "./ui";

const tx = (lang: HelpLang, darija: string, english: string, francais: string) =>
  pick(lang, darija, english, francais);
const loc = (lang: HelpLang, t: { darija: string; english: string; francais: string }) =>
  pick(lang, t.darija, t.english, t.francais);

const CHUNK_COLORS = ["#C62F3B", "#118AB2", "#178A4C", "#C75B12", "#7C5CBF", "#C2187A", "#0F766E"];

const CONFIDENCE: Record<DecoderConfidence, { emoji: string; darija: string; english: string; francais: string; cls: string }> = {
  sure: { emoji: "✅", darija: "Règle sûre", english: "Sure rule", francais: "Règle sûre", cls: "bg-good" },
  probable: { emoji: "🟡", darija: "Probable — chouf contexte", english: "Probable — check context", francais: "Probable — regarde le contexte", cls: "bg-bubble" },
  exception: { emoji: "⭐", darija: "Exception — t7fedha kima hiya", english: "Exception — learn it as it is", francais: "Exception — apprends-la comme elle est", cls: "bg-bubble" },
  ambiguous: { emoji: "🤔", darija: "Ambigu — 2 tari9at, contexte kay9arrar", english: "Ambiguous — 2 ways, context decides", francais: "Ambigu — 2 lectures, le contexte décide", cls: "bg-bad" },
};

function meaningFor(word: string) {
  const q = normalizeFr(word);
  return allWords.find((w) => {
    const fr = normalizeFr(w.fr.replace(/^(le|la|les|un|une|des|l')\s*/i, ""));
    return fr === q || normalizeFr(w.fr) === q;
  });
}

export function DecodeResult({
  decode,
  lang,
  large = true,
}: {
  decode: WordDecode;
  lang: HelpLang;
  large?: boolean;
}) {
  const conf = CONFIDENCE[decode.confidence];
  const meaning = meaningFor(decode.word);
  return (
    <div className="min-w-0">
      <div className={`flex flex-wrap items-end gap-x-1 gap-y-2 ${large ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"} font-black leading-none`}>
        {decode.chunks.map((chunk, i) => (
          <span key={`${chunk.text}-${i}`} className="inline-flex items-end gap-1">
            <span
              className={`chunk-ink ${chunk.silent ? "text-ink/60 line-through decoration-2" : ""} ${chunk.nasal ? "underline decoration-wavy decoration-[#8338EC] underline-offset-4" : ""}`}
              style={chunk.silent ? undefined : { color: CHUNK_COLORS[i % CHUNK_COLORS.length] }}
              title={chunk.silent ? tx(lang, "skat", "silent", "muet") : `[${chunk.ipa}]`}
            >
              {chunk.text}
            </span>
            {i < decode.chunks.length - 1 && <span className="text-ink/60 text-xl">·</span>}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="bg-ink text-cream rounded-full px-3 py-1 font-black break-words">[{decode.ipa}]</span>
        <span className="bg-bubble rounded-full px-3 py-1 font-extrabold break-words">🗣️ {decode.respelling}</span>
        <span className={`${conf.cls} rounded-full px-3 py-1 font-extrabold text-sm`}>
          {conf.emoji} {tx(lang, conf.darija, conf.english, conf.francais)}
        </span>
      </div>
      <p className="mt-2 font-extrabold text-ink/80 break-words">
        {decode.syllables.map((s, i) => (
          <span key={`${s}-${i}`}>
            <span className={i === decode.syllables.length - 1 ? "underline decoration-leaf decoration-4 underline-offset-4" : ""}>{s}</span>
            {i < decode.syllables.length - 1 && <span className="text-ink/70">-</span>}
          </span>
        ))}
        <span className="text-sm font-bold text-ink/60">
          {" "}· {tx(lang, "l'accent dima f syllabe lakhra", "stress always on the last syllable", "l'accent toujours sur la dernière syllabe")}
        </span>
      </p>
      {meaning && (
        <p className="mt-2 font-semibold text-ink/80 break-words">
          💡 {tx(lang, meaning.darija, meaning.english, meaning.definitionFr || meaning.english)}
          <span className="block italic text-ink/65">« {meaning.exampleFr} »</span>
        </p>
      )}
      {decode.exceptionNote && (
        <p className="mt-2 bg-bubble rounded-2xl px-3 py-2 font-bold break-words">⭐ {loc(lang, decode.exceptionNote)}</p>
      )}
      {decode.alternatives && decode.alternatives.length > 0 && (
        <div className="mt-2 bg-bad rounded-2xl px-3 py-2 font-bold">
          {decode.alternatives.map((alt, i) => (
            <p key={i} className="break-words">🤔 [{alt.ipa}] — {loc(lang, alt.note)}</p>
          ))}
        </div>
      )}
      <ol className="mt-3 space-y-1.5">
        {decode.chunks.map((chunk, i) => (
          <li key={`why-${i}`} className="flex gap-2 font-semibold text-ink/80 break-words">
            <span
              className="chunk-ink shrink-0 font-black rounded-lg px-1.5"
              style={chunk.silent ? undefined : { color: CHUNK_COLORS[i % CHUNK_COLORS.length] }}
            >
              {chunk.text}
            </span>
            <span className="min-w-0">
              {chunk.silent ? "🤫 " : chunk.nasal ? "👃 " : ""}
              {loc(lang, chunk.rule)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const METHOD_STEPS = [
  { emoji: "🔎", darija: "9alleb 3la les groupes lwel: eau, ou, ai, an, on, in, ill, gn, ch… (machi harf b harf!)", english: "Spot the letter groups first: eau, ou, ai, an, on, in, ill, gn, ch… (not letter by letter!)", francais: "Cherche d'abord les groupes : eau, ou, ai, an, on, in, ill, gn, ch…" },
  { emoji: "🤫", darija: "7iyed les lettres muettes f lakher: e, s, t, d, p, x skatine (ghir CaReFuL: c, r, f, l kaytnat9ou)", english: "Remove silent final letters: e, s, t, d, p, x are silent (only CaReFuL c, r, f, l are pronounced)", francais: "Enlève les lettres muettes à la fin : e, s, t, d, p, x (seuls c, r, f, l se prononcent)" },
  { emoji: "✂️", darija: "9assem syllabes: koul syllabe fiha sout voyelle wa7d", english: "Split into syllables: one vowel sound per syllable", francais: "Coupe en syllabes : un son de voyelle par syllabe" },
  { emoji: "🎯", darija: "L'accent dima f syllabe lakhra: beau-COUP, tra-VAIL", english: "Stress always falls on the last syllable: beau-COUP, tra-VAIL", francais: "L'accent est toujours sur la dernière syllabe" },
  { emoji: "🗣️", darija: "9ra b groupes w b sout 3ali, w rbet les mots b liaison: les‿amis", english: "Read in groups, out loud, and link words with liaison: les‿amis", francais: "Lis par groupes, à voix haute, avec les liaisons : les‿amis" },
];

const METHOD_EXAMPLES = ["beaucoup", "travaillent", "grenouille"];

function MethodStepper({ lang }: { lang: HelpLang }) {
  const [word, setWord] = useState(METHOD_EXAMPLES[0]);
  const [step, setStep] = useState(0);
  const decode = useMemo(() => decodeWord(word), [word]);
  return (
    <div className="bg-paper border-2 border-ink/10 rounded-4xl shadow-card p-4 sm:p-5 mt-4">
      <h3 className="font-black text-xl break-words">
        🪜 {tx(lang, "La méthode f 5 étapes — ay kelma jdida", "The 5-step method — any new word", "La méthode en 5 étapes — tous les mots nouveaux")}
      </h3>
      <div className="flex flex-wrap gap-2 mt-3">
        {METHOD_EXAMPLES.map((w) => (
          <button
            key={w}
            type="button"
            aria-pressed={word === w}
            onClick={() => { setWord(w); setStep(0); }}
            className={`btn-chunky min-h-[44px] rounded-full px-4 py-2 font-extrabold ${word === w ? "bg-ink text-cream" : "bg-bubble"}`}
          >
            {w}
          </button>
        ))}
      </div>
      <div className="mt-4 bg-bubble rounded-3xl p-4">
        <div className="font-black text-lg break-words">
          {METHOD_STEPS[step].emoji} {tx(lang, "Étape", "Step", "Étape")} {step + 1}/5
        </div>
        <p className="font-semibold text-ink/80 mt-1 break-words">{tx(lang, METHOD_STEPS[step].darija, METHOD_STEPS[step].english, METHOD_STEPS[step].francais)}</p>
        <div className="mt-3">
          {step === 0 && (
            <div className="text-3xl sm:text-4xl font-black flex flex-wrap gap-x-1">
              {decode.chunks.map((c, i) => (
                <span key={i} style={{ color: CHUNK_COLORS[i % CHUNK_COLORS.length] }}>
                  {c.text}{i < decode.chunks.length - 1 && <span className="text-ink/60">·</span>}
                </span>
              ))}
            </div>
          )}
          {step === 1 && (
            <div className="text-3xl sm:text-4xl font-black flex flex-wrap gap-x-1">
              {decode.chunks.map((c, i) => (
                <span key={i} className={c.silent ? "text-ink/60 line-through decoration-2" : ""}>
                  {c.text}{i < decode.chunks.length - 1 && <span className="text-ink/60">·</span>}
                </span>
              ))}
              <span className="text-base font-bold text-ink/65 w-full mt-1">
                {decode.chunks.some((c) => c.silent)
                  ? `🤫 ${decode.chunks.filter((c) => c.silent).map((c) => c.text).join(", ")} = ${tx(lang, "skat", "silent", "muet")}`
                  : tx(lang, "Ma kayn hta harf skat f had lkelma", "No silent letter in this word", "Aucune lettre muette ici")}
              </span>
            </div>
          )}
          {step === 2 && <div className="text-3xl sm:text-4xl font-black break-words">{decode.syllables.join(" · ")}</div>}
          {step === 3 && (
            <div className="text-3xl sm:text-4xl font-black break-words">
              {decode.syllables.map((s, i) => (
                <span key={i} className={i === decode.syllables.length - 1 ? "underline decoration-leaf decoration-4 underline-offset-4 uppercase" : ""}>
                  {s}{i < decode.syllables.length - 1 ? "-" : ""}
                </span>
              ))}
            </div>
          )}
          {step === 4 && <DecodeResult decode={decode} lang={lang} />}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-3">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)} className="btn-chunky min-h-[48px] rounded-3xl bg-paper border-2 border-ink/15 font-black disabled:opacity-40">
          ← {tx(lang, "9bel", "Back", "Avant")}
        </button>
        <button type="button" disabled={step === 4} onClick={() => setStep(step + 1)} className="btn-chunky min-h-[48px] rounded-3xl bg-leaf text-white font-black disabled:opacity-40">
          {tx(lang, "Étape jaya", "Next step", "Étape suivante")} →
        </button>
      </div>
    </div>
  );
}

function DecoderPractice({
  lang,
  onMistake,
  onFinish,
}: {
  lang: HelpLang;
  onMistake: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
  onFinish: (r: { pct: number; xp: number }) => void;
}) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 100000));
  const words = useMemo(() => {
    const pool = [...DECODER_PRACTICE_WORDS];
    let s = seed;
    const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 8);
  }, [seed]);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"try" | "reveal">("try");
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const word = words[idx];
  const decode = useMemo(() => (word ? decodeWord(word) : null), [word]);
  const options = useMemo(() => {
    if (!decode) return [];
    const others = DECODER_PRACTICE_WORDS.filter((w) => w !== word).slice(idx * 3, idx * 3 + 12)
      .map((w) => decodeWord(w).ipa).filter((ipa) => ipa !== decode.ipa);
    return [...new Set([decode.ipa, ...others.slice(0, 3)])].sort();
  }, [decode, word, idx]);

  if (!word || !decode) return null;
  const choose = (ipa: string) => {
    if (phase !== "try") return;
    setPicked(ipa);
    setPhase("reveal");
    if (ipa === decode.ipa) setCorrect((c) => c + 1);
    else onMistake({ prompt: `${tx(lang, "Kifach kat9ra", "How do you read", "Comment lire")} « ${word} » ?`, yourAnswer: `[${ipa}]`, correct: `[${decode.ipa}] ${decode.respelling}` });
  };
  const next = () => {
    setPicked(null);
    setPhase("try");
    if (idx + 1 >= words.length) {
      const pct = Math.round((correct / words.length) * 100);
      onFinish({ pct, xp: correct * 8 + (words.length - correct) * 2 });
      setSeed(Math.floor(Math.random() * 100000));
      setIdx(0);
      setCorrect(0);
    } else setIdx(idx + 1);
  };
  return (
    <div className="bg-paper border-2 border-ink/10 rounded-4xl shadow-card p-4 sm:p-5 mt-4">
      <div className="flex items-center gap-3">
        <h3 className="font-black text-xl flex-1 min-w-0 break-words">
          🎯 {tx(lang, "Jarrab nta lwel: kelma jdida!", "You try first: a new word!", "À toi d'abord : un mot nouveau !")}
        </h3>
        <span className="font-extrabold text-ink/70 shrink-0">{idx + 1}/{words.length}</span>
      </div>
      <div className="mt-2"><ProgressBar value={idx / words.length} color="#118AB2" /></div>
      <div className="text-4xl sm:text-5xl font-black text-center py-5 break-words">{word}</div>
      {phase === "try" ? (
        <>
          <p className="font-bold text-ink/75 text-center break-words">
            {tx(lang, "Sta3mel 5 étapes f rassek, men ba3d khtar ssout s7i7:", "Use the 5 steps in your head, then choose the right sound:", "Utilise les 5 étapes, puis choisis le bon son :")}
          </p>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2 mt-3">
            {options.map((ipa) => (
              <button key={ipa} type="button" onClick={() => choose(ipa)} className="btn-chunky min-h-[52px] rounded-3xl bg-bubble font-black text-lg px-3 py-3 break-words">
                [{ipa}]
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="anim-pop">
          <p className={`rounded-2xl px-4 py-2.5 font-extrabold break-words ${picked === decode.ipa ? "bg-good" : "bg-bad"}`} role="status">
            {picked === decode.ipa
              ? `🎉 ${tx(lang, "S7i7! 9riti kelma jdida bla ghalat", "Correct! You read a new word with no mistake", "Bravo ! Mot nouveau lu sans erreur")}`
              : `🦊 ${tx(lang, "Chouf les étapes:", "Look at the steps:", "Regarde les étapes :")}`}
          </p>
          <div className="mt-3"><DecodeResult decode={decode} lang={lang} /></div>
          <ChunkyButton className="mt-4 w-full" color="#118AB2" onClick={next}>
            {idx + 1 >= words.length ? tx(lang, "Sali w khod XP", "Finish & get XP", "Terminer") : `${tx(lang, "Kelma jaya", "Next word", "Mot suivant")} →`}
          </ChunkyButton>
        </div>
      )}
    </div>
  );
}

export function UniversalDecoder({
  lang,
  history,
  favorites,
  onHistory,
  onToggleFavorite,
  onMistake,
  onFinishGame,
}: {
  lang: HelpLang;
  history: string[];
  favorites: string[];
  onHistory: (entry: string) => void;
  onToggleFavorite: (id: string) => void;
  onMistake: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
  onFinishGame: (activityId: string, result: { pct: number; xp: number }) => void;
}) {
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState("");
  const isPhrase = submitted.trim().split(/\s+/).filter(Boolean).length > 1;
  const wordDecode = useMemo(
    () => (submitted && !isPhrase ? decodeWord(submitted) : null),
    [submitted, isPhrase],
  );
  const phraseDecode = useMemo(
    () => (submitted && isPhrase ? decodePhrase(submitted) : null),
    [submitted, isPhrase],
  );
  const submit = (value: string) => {
    const clean = value.trim();
    if (!clean) return;
    setSubmitted(clean);
    onHistory(clean);
  };
  const favId = wordDecode ? normalizeFr(wordDecode.word) : "";
  const isFav = favId ? favorites.includes(favId) : false;

  return (
    <div className="min-w-0">
      <div className="rounded-4xl p-4 sm:p-5 text-white" style={{ backgroundColor: "#118AB2" }}>
        <h3 className="font-black text-2xl sm:text-3xl break-words">
          🔍 {tx(lang, "Kteb ay kelma jdida → n9raha lik", "Type any new word → read it for you", "Écris un mot nouveau → je te le lis")}
        </h3>
        <p className="font-bold text-white/90 mt-1 break-words">
          {tx(lang,
            "Kelma wla phrase kamla. Ghadi nwrik les groupes, les lettres muettes, les syllabes w 3lach koul groupe kaytnata9 hakda.",
            "A word or a whole phrase. I'll show the groups, silent letters, syllables and why each group sounds that way.",
            "Un mot ou une phrase. Je montre les groupes, les lettres muettes, les syllabes et pourquoi.")}
        </p>
        <form
          className="mt-4 flex flex-col min-[420px]:flex-row gap-2"
          onSubmit={(e) => { e.preventDefault(); submit(input); }}
        >
          <label className="sr-only" htmlFor="universal-decoder-input">
            {tx(lang, "Kelma jdida", "New word", "Mot nouveau")}
          </label>
          <input
            id="universal-decoder-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={tx(lang, "mital: grenouille / les enfants travaillent", "e.g. grenouille / les enfants travaillent", "ex. grenouille / les enfants travaillent")}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            className="flex-1 min-w-0 rounded-2xl border-[3px] border-white/40 bg-paper px-4 py-3.5 text-base font-bold text-ink outline-none focus:border-sun"
          />
          <button type="submit" disabled={!input.trim()} className="btn-chunky min-h-[52px] rounded-2xl bg-ink text-cream font-black px-6 py-3 disabled:opacity-50">
            📖 {tx(lang, "9raha liya", "Read it", "Lis-le")}
          </button>
        </form>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {["beaucoup", "grenouille", "travaillent", "oignon", "les enfants", "vous avez"].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => { setInput(w); submit(w); }}
              className="min-h-[40px] rounded-full bg-white/20 px-3 py-1.5 font-extrabold text-sm"
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      {wordDecode && (
        <div className="bg-paper border-2 border-ink/10 rounded-4xl shadow-card p-4 sm:p-5 mt-4 anim-pop">
          <div className="flex items-start gap-2">
            <div className="flex-1 min-w-0">
              <DecodeResult decode={wordDecode} lang={lang} />
            </div>
            <button
              type="button"
              aria-label={tx(lang, "Zidha l kalemat s3iba", "Save to tricky words", "Garder dans mes mots difficiles")}
              aria-pressed={isFav}
              onClick={() => onToggleFavorite(favId)}
              className={`text-3xl min-w-[48px] min-h-[48px] shrink-0 ${isFav ? "" : "opacity-30 grayscale"}`}
            >
              ⭐
            </button>
          </div>
          <p className="mt-3 font-bold text-ink/75 break-words">
            🔊 {tx(lang, "Daba 9raha b soutek 3 marrat, syllabe b syllabe, men ba3d kamla.", "Now read it aloud 3 times, syllable by syllable, then whole.", "Maintenant lis-le à voix haute 3 fois, syllabe par syllabe, puis en entier.")}
          </p>
        </div>
      )}

      {phraseDecode && (
        <div className="bg-paper border-2 border-ink/10 rounded-4xl shadow-card p-4 sm:p-5 mt-4 anim-pop">
          <h4 className="font-black text-lg break-words">
            🗣️ {tx(lang, "Phrase b phrase: groupes w liaisons", "Phrase reading: groups and liaisons", "Lecture de phrase : groupes et liaisons")}
          </h4>
          {phraseDecode.breathGroups.length > 0 && (
            <p className="mt-2 bg-bubble rounded-2xl px-3 py-2 font-extrabold break-words">
              {phraseDecode.breathGroups.join("  /  ")}
            </p>
          )}
          <div className="space-y-4 mt-4">
            {phraseDecode.words.map((pw, i) => (
              <div key={`${pw.raw}-${i}`} className="border-b-2 border-ink/5 pb-3 last:border-0">
                <DecodeResult decode={pw.decode} lang={lang} large={false} />
                {pw.liaisonAfter && (
                  <p className={`mt-2 rounded-2xl px-3 py-2 font-bold break-words ${pw.liaisonAfter.kind === "forbidden" ? "bg-bad" : "bg-good"}`}>
                    {pw.liaisonAfter.kind === "forbidden" ? "🚫" : "‿"} [{pw.liaisonAfter.sound}] ·{" "}
                    {pw.liaisonAfter.kind === "obligatory"
                      ? tx(lang, "liaison wajib", "obligatory liaison", "liaison obligatoire")
                      : pw.liaisonAfter.kind === "optional"
                        ? tx(lang, "liaison ikhtiyari", "optional liaison", "liaison facultative")
                        : tx(lang, "ma kaynach liaison hna", "no liaison here", "pas de liaison ici")}
                    {" — "}{loc(lang, pw.liaisonAfter.note)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="mt-4">
          <h4 className="font-black">🕘 {tx(lang, "Kalemat li decoditi", "Words you decoded", "Mots décodés")}</h4>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {history.slice(0, 15).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => { setInput(h); submit(h); }}
                className="btn-chunky min-h-[40px] bg-paper shadow-card rounded-full px-3 py-1.5 font-extrabold break-words"
              >
                {h}
              </button>
            ))}
          </div>
        </div>
      )}

      <MethodStepper lang={lang} />
      <DecoderPractice
        lang={lang}
        onMistake={onMistake}
        onFinish={(r) => onFinishGame("reading-universal-decoder", r)}
      />
      <p className="mt-4 text-sm font-semibold text-ink/60 break-words">
        {tx(lang,
          "B saraha: les règles kayghataw akter lkalemat, walakin lfrançais fiha exceptions. Daba 3ndek badge dyal thi9a: ✅ règle sûre, 🟡 probable, ⭐ exception, 🤔 ambigu.",
          "Honestly: rules cover most words, but French has exceptions. That's why you get a confidence badge: ✅ sure, 🟡 probable, ⭐ exception, 🤔 ambiguous.",
          "Honnêtement : les règles couvrent la plupart des mots, mais il y a des exceptions. D'où le badge : ✅ sûr, 🟡 probable, ⭐ exception, 🤔 ambigu.")}
      </p>
    </div>
  );
}
