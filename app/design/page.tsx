"use client";

/**
 * /design — every block of the Frenchy design system (DESIGN-SYSTEM.md),
 * with real Frenchy content. Check it on a phone, in both themes.
 *
 * Theme: app/layout.tsx inits `.dark` on <html> before first paint from
 * localStorage "frenchy-theme" ("dark"/"light"), else the system. The
 * toggle below writes that same key, so the choice survives reloads and
 * applies to the whole app.
 */
import { useEffect, useState } from "react";
import {
  Btn,
  Card,
  Confetti,
  CountPill,
  Empty,
  Field,
  Figure,
  Heading,
  Mascot,
  Meta,
  Panel,
  PanelTitle,
  Pill,
  Progress,
  Row,
  Segmented,
  Sheet,
  Tabs,
} from "../../components/ui";
import { Modal } from "../../components/Modal";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Panel title={title} className="mt-4">
      {children}
    </Panel>
  );
}

export default function DesignPage() {
  const [dark, setDark] = useState(false);
  const [tab, setTab] = useState("aujourdhui");
  const [lang, setLang] = useState("darija");
  const [level, setLevel] = useState("A1");
  const [word, setWord] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("frenchy-theme", next ? "dark" : "light");
    } catch {
      // Private mode: the class toggle still applies for this visit.
    }
  };

  return (
    <main className="min-h-screen bg-canvas text-ink">
      {confettiKey > 0 && <Confetti key={confettiKey} />}
      <div className="mx-auto max-w-3xl px-3 sm:px-4 py-6 pb-16">
        <Heading
          title="Design"
          subtitle="Quiet chrome, rich moments. Every block, with real Frenchy content."
          action={
            <Btn variant="secondary" onClick={toggleTheme} aria-label="Toggle theme">
              {dark ? "☀️ Light" : "🌙 Dark"}
            </Btn>
          }
        />
        <div className="mt-2">
          <Btn variant="link" href="/">← Retour à Frenchy</Btn>
        </div>

        {/* Sheet + guided home card + figure + progress */}
        <Sheet className="mt-4 p-4 sm:p-5">
          <PanelTitle count={12}>Aujourd&apos;hui</PanelTitle>
          <Card flat className="mt-3">
            <div className="flex items-start gap-3 flex-wrap">
              <div className="flex-1 min-w-[180px]">
                <div className="t-row">Start Today&apos;s Session</div>
                <Meta items={["Review 5 min", "Continue 10 min", "Speaking 3 min"]} className="mt-0.5" />
              </div>
              <Figure value={12} label="mots à revoir" />
            </div>
            <Progress value={0.45} label="Session du jour" className="mt-3" />
            <Meta className="mt-2">Tu as fini la révision. Il reste la conversation au restaurant.</Meta>
            <Btn className="mt-3 w-full sm:w-auto">Commencer la session</Btn>
          </Card>

          {/* Rows: review list */}
          <div className="mt-2">
            <Row
              divider
              leading={<span className="text-xl">🔁</span>}
              title="Passé composé — avoir"
              meta="j'ai mangé, tu as fini, elle a envoyé son CV"
              pill={<Pill tone="warning" dot>À revoir</Pill>}
              onClick={() => {}}
            />
            <Row
              divider
              leading={<span className="text-xl">🗣️</span>}
              title="Au téléphone avec le recruteur"
              meta="« Bonjour, je vous appelle pour le poste… »"
              pill={<Pill tone="ok" dot>Maîtrisé</Pill>}
              onClick={() => {}}
            />
            <Row
              leading={<span className="text-xl">🍽️</span>}
              title="Au restaurant — la plonge"
              meta="Chapitre 3 sur 6 · histoire connectée"
              trailing={<CountPill>3/6</CountPill>}
              onClick={() => {}}
            />
          </div>
        </Sheet>

        {/* Pills: tenses, levels, states */}
        <Section title="Pills — temps, niveaux, états">
          <Meta>Les temps gardent leur couleur (moment), les états disent un état.</Meta>
          <div className="flex flex-wrap gap-2 mt-3">
            <Pill tone="ok" dot>Présent — je travaille</Pill>
            <Pill tone="accent" dot>Passé composé — j&apos;ai travaillé</Pill>
            <Pill tone="warning" dot>Futur simple — je travaillerai</Pill>
            <Pill tone="sky" dot>Imparfait — je travaillais</Pill>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {["A1", "A2", "B1", "B2"].map((l) => (
              <Pill key={l} tone={l === level ? "accent" : "neutral"}>{l}</Pill>
            ))}
            <Pill tone="error" dot>Erreur fréquente</Pill>
            <Pill tone="neutral">Neutre</Pill>
            <CountPill count={852} />
          </div>
          <div className="mt-3">
            <Segmented
              ariaLabel="Niveau"
              options={["A1", "A2", "B1", "B2"]}
              value={level}
              onChange={setLevel}
            />
          </div>
        </Section>

        {/* Buttons */}
        <Section title="Buttons">
          <div className="flex flex-wrap items-center gap-2">
            <Btn>Commencer</Btn>
            <Btn variant="secondary">Plus tard</Btn>
            <Btn variant="outline">Voir les exemples</Btn>
            <Btn variant="small">Revoir</Btn>
            <Btn variant="danger">Effacer la progression</Btn>
            <Btn variant="icon" aria-label="Rechercher un mot">🔍</Btn>
            <Btn variant="link" href="/">Ouvrir Scroll</Btn>
          </div>
          <Meta className="mt-3">
            Primary = la seule action principale. Outline = action secondaire dans une carte.
          </Meta>
          <Card flat className="mt-3" title="Entretien d'embauche" meta="Prépare tes réponses, phrase par phrase">
            <div className="flex flex-wrap gap-2 mt-3">
              <Btn>Pratiquer</Btn>
              <Btn variant="outline">Lire le dialogue</Btn>
            </div>
          </Card>
        </Section>

        {/* Tabs + segmented + field */}
        <Section title="Tabs, segmented, field">
          <Tabs
            ariaLabel="Vues"
            value={tab}
            onChange={setTab}
            items={[
              { id: "aujourdhui", label: "Aujourd'hui" },
              { id: "explore", label: "Explore", count: 25 },
              { id: "conversations", label: "Conversations", count: 22 },
              { id: "taqaddom", label: "Taqaddom" },
            ]}
          />
          <p className="t-body mt-3">
            {tab === "aujourdhui" && "Review, Continue Learning, Speaking Practice. Rien d'autre à décider."}
            {tab === "explore" && "La bibliothèque complète : 852 mots, 25 catégories, verbes, lecture."}
            {tab === "conversations" && "22 dialogues : recruteur, banque, propriétaire, vendeur."}
            {tab === "taqaddom" && "Ce que tu as appris aujourd'hui, ce qu'il faut revoir demain."}
          </p>
          <div className="mt-4">
            <Segmented
              ariaLabel="Langue d'aide"
              options={[
                { value: "darija", label: "Darija" },
                { value: "english", label: "English" },
                { value: "francais", label: "Français facile" },
              ]}
              value={lang}
              onChange={setLang}
            />
          </div>
          <Field
            label="Chercher un mot"
            hint="Tape un mot nouveau, le décodeur le lit avec toi."
            placeholder="ex. oiseau, travail, rendez-vous"
            value={word}
            onChange={setWord}
            className="mt-4"
          />
          {word.trim() && <Meta className="mt-2">Mot : {word.trim()}</Meta>}
          <Field label="Email pour le CV" error="Cet email ne semble pas complet" className="mt-4">
            <input
              type="email"
              defaultValue="amine@"
              className="w-full min-h-[48px] bg-surface2 text-ink border border-line rounded-r px-4 py-3 outline-none"
            />
          </Field>
        </Section>

        {/* Figure + progress states */}
        <Section title="Figure et progress">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Card flat>
              <Figure value={12} label="à revoir aujourd'hui" />
              <Progress value={0.45} tone="warning" className="mt-3" />
            </Card>
            <Card flat>
              <Figure value="78%" label="passé composé" />
              <Progress value={0.78} tone="ok" className="mt-3" />
            </Card>
            <Card flat>
              <Figure value={6} label="jours de suite" />
              <Progress value={0.2} className="mt-3" />
            </Card>
          </div>
        </Section>

        {/* Cards that open */}
        <Section title="Cards">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Card
              title="Recherche d'emploi"
              meta="CV, recruteur, entretien, CDI / CDD / intérim"
              pill={<Pill tone="accent">A1–A2</Pill>}
              onClick={() => {}}
            />
            <Card
              title="L'aventure avec Khaoula"
              meta="Comédie et situations inattendues à Paris"
              pill={<Pill tone="sky">Histoire</Pill>}
              onClick={() => {}}
            />
          </div>
        </Section>

        {/* Empty + modal + moments */}
        <Section title="Empty, modal, moments">
          <Empty
            title="Aucune erreur à revoir"
            description="Ton carnet d'erreurs est vide. Continue la session, les mots difficiles reviennent tout seuls."
            actionLabel="Continuer"
            onAction={() => {}}
          />
          <div className="flex flex-wrap gap-2 mt-2">
            <Btn variant="secondary" onClick={() => setModalOpen(true)}>
              Ouvrir le modal (niveau)
            </Btn>
            <Btn variant="secondary" onClick={() => setConfettiKey((k) => k + 1)}>
              🎉 Confetti (moment)
            </Btn>
          </div>
          <div className="mt-4">
            <Mascot lang="francais" line="Chuis prêt ? On révise le passé composé, cinq minutes." />
          </div>
        </Section>

        <Meta className="mt-6">
          Tokens, règles et checklist : DESIGN-SYSTEM.md à la racine du repo.
        </Meta>
      </div>

      {modalOpen && (
        <Modal
          label="Choisir ton niveau"
          title="Ton niveau"
          onClose={() => setModalOpen(false)}
          footer={
            <Btn className="w-full" onClick={() => setModalOpen(false)}>
              C&apos;est bon, niveau {level}
            </Btn>
          }
        >
          <p className="t-body">Choisis le niveau qui te ressemble aujourd&apos;hui. Tu peux changer quand tu veux.</p>
          <div className="mt-3">
            {["A1", "A2", "B1", "B2"].map((l) => (
              <Row
                key={l}
                divider
                title={`Niveau ${l}`}
                meta={
                  l === "A1"
                    ? "Les phrases de tous les jours, le travail, les courses"
                    : l === "A2"
                      ? "Raconter hier, parler de demain, l'entretien"
                      : l === "B1"
                        ? "Expliquer, donner ton avis, négocier"
                        : "Précis et naturel, presque comme un natif"
                }
                pill={l === level ? <Pill tone="ok" dot>Actuel</Pill> : undefined}
                onClick={() => setLevel(l)}
              />
            ))}
          </div>
        </Modal>
      )}
    </main>
  );
}
