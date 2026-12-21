"use client";

/**
 * قاموسي — personal dictionary UI.
 * AddToDictionaryButton is dropped anywhere a word is shown (stories,
 * Scroll gloss, entretien key words, Verb/Adjective Master, vocab).
 * DictionarySection: search, filter by type, remove, flashcard review.
 * Calm rows, Darija in Arabic script, no icons wall.
 */
import { useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { darijaAr, pick as L } from "../lib/i18n";
import {
  addToDictionary, dictionaryEntries, dictionaryId, dictionaryReviewQueue,
  dictionaryStats, filterDictionary, gradeDictionaryCard, isInDictionary,
  removeFromDictionary, type DictionaryInput, type DictionaryTypeFilter,
} from "../lib/dictionary";
import type { Grade } from "../lib/guided";
import { Btn, Empty, Heading, Meta, Panel, Pill, Progress, Row, Segmented } from "./ui";
import { haptic } from "../lib/soul";

type Update = (fn: (s: ProgressState) => ProgressState) => void;

const TYPE_LABEL: Record<string, (lang: HelpLang) => string> = {
  verbe: (lang) => L(lang, "فعل", "verb", "verbe"),
  adjectif: (lang) => L(lang, "صفة", "adjective", "adjectif"),
  nom: (lang) => L(lang, "اسم", "noun", "nom"),
  expression: (lang) => L(lang, "عبارة", "expression", "expression"),
  oral: (lang) => L(lang, "شفوي", "spoken", "oral"),
  mot: (lang) => L(lang, "كلمة", "word", "mot"),
  adverbe: (lang) => L(lang, "ظرف", "adverb", "adverbe"),
  pronom: (lang) => L(lang, "ضمير", "pronoun", "pronom"),
  article: (lang) => L(lang, "أداة", "article", "article"),
  préposition: (lang) => L(lang, "حرف جر", "preposition", "préposition"),
  conjonction: (lang) => L(lang, "حرف ربط", "conjunction", "conjonction"),
  déterminant: (lang) => L(lang, "محدد", "determiner", "déterminant"),
};
export const typeLabel = (pos: string, lang: HelpLang) => TYPE_LABEL[pos]?.(lang) ?? pos;

/** « زيد للقاموس » toggle button for any word surface. */
export function AddToDictionaryButton({ lang, state, update, input, variant = "outline", className = "" }: {
  lang: HelpLang;
  state: ProgressState;
  update: Update;
  input: DictionaryInput;
  variant?: "outline" | "small" | "link" | "secondary";
  className?: string;
}) {
  const saved = isInDictionary(state, input.fr, input.pos);
  const [flying, setFlying] = useState(false);
  return (
    <span className="relative inline-flex">
      {flying && (
        <span aria-hidden className="soul-fly-dict pointer-events-none absolute -top-2 left-2 z-10 rounded-pill bg-primary px-2.5 py-1 text-xs font-semibold text-onPrimary">
          {input.fr}
        </span>
      )}
    <Btn
      variant={variant}
      className={`min-h-[44px] ${className}`}
      aria-pressed={saved}
      onClick={(e?: unknown) => {
        (e as { stopPropagation?: () => void } | undefined)?.stopPropagation?.();
        if (!saved) { setFlying(true); haptic(12); setTimeout(() => setFlying(false), 900); }
        update((s) => saved
          ? removeFromDictionary(s, dictionaryId(input.fr, input.pos))
          : addToDictionary(s, input));
      }}
    >
      {saved
        ? L(lang, "في قاموسي ✓", "In my dictionary ✓", "Dans mon dictionnaire ✓")
        : L(lang, "زيد للقاموس", "Add to dictionary", "Ajouter au dictionnaire")}
    </Btn>
    </span>
  );
}

/* ---------------- section ---------------- */

export function DictionarySection({ lang, state, update, onExit }: {
  lang: HelpLang; state: ProgressState; update: Update; onExit: () => void;
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<DictionaryTypeFilter>("tous");
  const [mode, setMode] = useState<"liste" | "revoir">("liste");
  const [openId, setOpenId] = useState<string | null>(null);
  const stats = dictionaryStats(state);
  const entries = useMemo(
    () => filterDictionary(dictionaryEntries(state), query, type),
    [state, query, type],
  );

  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "اكتشف", "Explore", "Explorer")}</Btn>
      <Heading title={L(lang, "قاموسي", "My dictionary", "Mon dictionnaire")} />
      <div className="flex items-center gap-3 mt-4">
        <span className="t-figure">{stats.total}</span>
        <Meta>
          {L(lang, `${stats.due} للمراجعة اليوم`, `${stats.due} to review today`, `${stats.due} à réviser aujourd'hui`)}
          {stats.candidates > 0 && ` · ${L(lang, `${stats.candidates} بلا معنى بعدا`, `${stats.candidates} without gloss yet`, `${stats.candidates} sans sens encore`)}`}
        </Meta>
      </div>

      <div className="mt-4">
        <Segmented
          value={mode}
          onChange={(v) => setMode(v as "liste" | "revoir")}
          options={[
            { value: "liste", label: L(lang, "الكلمات", "Words", "Mots") },
            { value: "revoir", label: L(lang, "راجع (فلاش كارد)", "Review (flashcards)", "Réviser (cartes)") },
          ]}
        />
      </div>

      {mode === "revoir" ? (
        <DictionaryReview lang={lang} state={state} update={update} onBack={() => setMode("liste")} />
      ) : stats.total === 0 ? (
        <Empty
          icon="📖"
          title={L(lang, "قاموسك خاوي بعدا", "Your dictionary is empty", "Ton dictionnaire est vide")}
          description={L(lang,
            "في أي قصة ولا حوار، كليكي على كلمة وزيدها هنا بـ « زيد للقاموس ».",
            "In any story or dialogue, tap a word and add it here.",
            "Dans une histoire ou un dialogue, touche un mot et ajoute-le ici.")}
        />
      ) : (
        <>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={L(lang, "قلّب على كلمة…", "Search a word…", "Chercher un mot…")}
            aria-label={L(lang, "قلّب في قاموسي", "Search my dictionary", "Chercher dans mon dictionnaire")}
            className="w-full min-h-[48px] mt-4 rounded-[var(--r)] border border-line bg-surface2 px-3 py-2 text-ink outline-none focus:border-ink"
          />
          <div className="mt-3 overflow-x-auto">
            <Segmented
              value={type}
              onChange={(v) => setType(v as DictionaryTypeFilter)}
              options={[
                { value: "tous", label: L(lang, "الكل", "All", "Tous") },
                { value: "verbe", label: L(lang, "أفعال", "Verbs", "Verbes") },
                { value: "adjectif", label: L(lang, "صفات", "Adjectives", "Adjectifs") },
                { value: "nom", label: L(lang, "أسماء", "Nouns", "Noms") },
                { value: "expression", label: L(lang, "عبارات", "Expressions", "Expressions") },
                { value: "mot", label: L(lang, "كلمات أخرى", "Other words", "Autres mots") },
              ]}
            />
          </div>

          {entries.length === 0 ? (
            <Empty title={L(lang, "ما لقينا حتى كلمة", "No word found", "Aucun mot trouvé")} />
          ) : (
            <Panel className="mt-4" bodyClassName="divide-y divide-line">
              {entries.map((e) => {
                const open = openId === e.id;
                return (
                  <div key={e.id}>
                    <Row
                      onClick={() => setOpenId(open ? null : e.id)}
                      title={<span className="font-semibold">{e.fr}</span>}
                      meta={<span dir="rtl" lang="ar">{darijaAr(e.darija)}</span>}
                      trailing={<Pill>{typeLabel(e.pos, lang)}{e.candidate ? " · ?" : ""}</Pill>}
                    />
                    {open && (
                      <div className="pb-4 grid gap-1.5">
                        <p dir="rtl" lang="ar" className="text-lg break-words">{darijaAr(e.darija)}</p>
                        <p className="break-words">{e.english}</p>
                        <p className="break-words text-ink2">{e.defFr}</p>
                        {e.example && <p className="italic break-words">« {e.example} »</p>}
                        {e.source && <Meta>{e.source}</Meta>}
                        <div>
                          <Btn variant="outline" className="min-h-[44px]" onClick={() => update((s) => removeFromDictionary(s, e.id))}>
                            {L(lang, "حيّد من قاموسي", "Remove from my dictionary", "Retirer de mon dictionnaire")}
                          </Btn>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </Panel>
          )}
        </>
      )}
    </div>
  );
}

function DictionaryReview({ lang, state, update, onBack }: {
  lang: HelpLang; state: ProgressState; update: Update; onBack: () => void;
}) {
  const queue = useMemo(() => dictionaryReviewQueue(state), [state.myDictionary]); // eslint-disable-line react-hooks/exhaustive-deps
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(0);

  if (!queue.length) {
    return (
      <Empty
        icon="📖"
        title={L(lang, "ما كاين ما تراجع بعدا", "Nothing to review yet", "Rien à réviser encore")}
        description={L(lang, "زيد كلمات لقاموسك أولا.", "Add words to your dictionary first.", "Ajoute d'abord des mots à ton dictionnaire.")}
        actionLabel={L(lang, "رجع للكلمات", "Back to words", "Retour aux mots")}
        onAction={onBack}
      />
    );
  }
  if (idx >= queue.length) {
    return (
      <Panel className="mt-4">
        <div className="text-center grid gap-2 py-4">
          <p className="t-figure">{done}/{queue.length}</p>
          <Meta>{L(lang, "ساليتي المراجعة. الكلمات غادي يرجعو على حساب جوابك (1/3/7/14/30 يوم).", "Review done. Words come back by your grade (1/3/7/14/30 days).", "Révision finie. Les mots reviennent selon ta note (1/3/7/14/30 jours).")}</Meta>
          <Btn variant="primary" onClick={onBack} className="min-h-[52px]">{L(lang, "رجع للكلمات", "Back to words", "Retour aux mots")}</Btn>
        </div>
      </Panel>
    );
  }
  const card = queue[idx];
  const grade = (g: Grade) => {
    update((s) => gradeDictionaryCard(s, card.id, g));
    setDone(done + 1);
    setRevealed(false);
    setIdx(idx + 1);
  };
  return (
    <div className="mt-4">
      <div className="flex items-center gap-3">
        <Meta>{idx + 1}/{queue.length}</Meta>
        <div className="flex-1"><Progress value={idx / queue.length} /></div>
      </div>
      <Panel className="mt-4">
        <div className="text-center grid gap-2 py-6">
          <Pill>{typeLabel(card.pos, lang)}</Pill>
          <p className="text-3xl font-semibold break-words">{card.fr}</p>
          {card.example && <p className="italic break-words">« {card.example} »</p>}
          {revealed ? (
            <>
              <p dir="rtl" lang="ar" className="text-xl break-words">{darijaAr(card.darija)}</p>
              <p className="break-words">{card.english}</p>
              <p className="break-words text-ink2">{card.defFr}</p>
            </>
          ) : (
            <Meta>{L(lang, "قول المعنى في راسك ولا بصوت عالي، من بعد شوف الجواب.", "Say the meaning in your head or aloud, then reveal.", "Dis le sens dans ta tête ou à voix haute, puis révèle.")}</Meta>
          )}
        </div>
      </Panel>
      {!revealed ? (
        <Btn variant="primary" onClick={() => setRevealed(true)} className="w-full mt-3 min-h-[52px]">
          {L(lang, "بين المعنى", "Show meaning", "Voir le sens")}
        </Btn>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
          <Btn variant="outline" onClick={() => grade("again")} className="min-h-[52px]">{L(lang, "نسيتها", "Forgot", "Oublié")}</Btn>
          <Btn variant="outline" onClick={() => grade("hard")} className="min-h-[52px]">{L(lang, "صعيبة", "Hard", "Difficile")}</Btn>
          <Btn variant="secondary" onClick={() => grade("good")} className="min-h-[52px]">{L(lang, "عرفتها", "Good", "Je sais")}</Btn>
          <Btn variant="primary" onClick={() => grade("easy")} className="min-h-[52px]">{L(lang, "ساهلة", "Easy", "Facile")}</Btn>
        </div>
      )}
    </div>
  );
}
