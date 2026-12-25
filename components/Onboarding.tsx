"use client";

/**
 * First-open onboarding with نونو: goal → level → métier → Google login.
 * Calm rows, one tap per step, login skippable («كمل بلا حساب»).
 * Existing users never see this (see lib/onboarding.ts gating).
 */
import { useState } from "react";
import type { HelpLang } from "../lib/types";
import { pick as L } from "../lib/i18n";
import type { CloudSync } from "../lib/cloud-sync";
import {
  ONBOARDING_GOALS,
  ONBOARDING_LEVELS,
  ONBOARDING_METIERS,
  applyOnboarding,
  type OnboardingChoices,
  type OnboardingGoal,
} from "../lib/onboarding";
import type { LearnerLevel, PathId } from "../data/seasons-types";
import type { ProgressState } from "../lib/storage";
import { Btn, Meta, Row } from "./ui";
import { CompanionBubble } from "./Soul";
import { AccountCard } from "./Account";

const tri = (lang: HelpLang, darija: string, english: string, francais: string) =>
  L(lang, darija, english, francais);

export function Onboarding({
  lang,
  cloud,
  update,
  onDone,
  onPlacement,
}: {
  lang: HelpLang;
  cloud: CloudSync;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  onDone: () => void;
  onPlacement: () => void;
}) {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<OnboardingGoal>("travail");
  const [level, setLevel] = useState<LearnerLevel>("A1");
  const [path, setPath] = useState<PathId>("emploi");

  const choices: OnboardingChoices = { goal, level, path };
  const saveAnd = (next: () => void) => {
    update((s) => applyOnboarding(s, choices));
    next();
  };

  const dots = (
    <div className="flex items-center gap-1.5" aria-label={`${step + 1} / 4`}>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          aria-hidden
          className={`h-1.5 rounded-full transition-all ${i === step ? "w-7 bg-ink" : "w-2.5 bg-line"}`}
        />
      ))}
      <Meta className="ms-2">{step + 1}/4</Meta>
    </div>
  );

  const back = step > 0 && step < 3 ? (
    <button type="button" onClick={() => setStep(step - 1)} className="pressable min-h-[44px] text-sm font-medium text-muted py-2">
      {tri(lang, "رجع", "Back", "Retour")}
    </button>
  ) : null;

  return (
    <div className="mx-auto max-w-xl soul-view">
      <div className="flex items-center justify-between gap-3">
        {dots}
        {back}
      </div>

      {step === 0 && (
        <div className="mt-6">
          <CompanionBubble
            lang={lang}
            mood="happy"
            size={84}
            line={tri(lang,
              "مرحبا بيك في باريس! أنا نونو، غادي نتعلمو الفرنسية بجوج، خطوة بخطوة.",
              "Welcome to Paris! I'm Nounou — we'll learn French together, step by step.",
              "Bienvenue à Paris ! Moi c'est Nounou, on va apprendre le français ensemble, pas à pas.")}
            sub={tri(lang, "شنو هو الهدف ديالك؟", "What's your goal?", "C'est quoi ton objectif ?")}
          />
          <div className="mt-5 divide-y divide-line">
            {ONBOARDING_GOALS.map((g) => (
              <Row
                key={g.id}
                title={tri(lang, g.darija, g.english, g.francais)}
                meta={tri(lang, g.lineDarija, g.lineEnglish, g.lineFrancais)}
                trailing={<span aria-hidden className="text-muted">›</span>}
                onClick={() => { setGoal(g.id); setPath(g.path); setStep(1); }}
              />
            ))}
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="mt-6">
          <CompanionBubble
            lang={lang}
            mood="thinking"
            size={72}
            line={tri(lang,
              "والمستوى ديالك دابا؟ ما كاين حتى جواب غلط.",
              "And your level right now? No wrong answer.",
              "Et ton niveau maintenant ? Il n'y a pas de mauvaise réponse.")}
          />
          <div className="mt-5 divide-y divide-line">
            {ONBOARDING_LEVELS.map((l) => (
              <Row
                key={l.level}
                title={l.level}
                meta={tri(lang, l.darija, l.english, l.francais)}
                trailing={<span aria-hidden className="text-muted">›</span>}
                onClick={() => { setLevel(l.level); setStep(2); }}
              />
            ))}
          </div>
          <Btn
            variant="link"
            className="mt-3"
            onClick={() => saveAnd(onPlacement)}
          >
            {tri(lang, "ما عارفش — دير اختبار المستوى", "Not sure — take the level test", "Je ne sais pas — faire le test de niveau")}
          </Btn>
        </div>
      )}

      {step === 2 && (
        <div className="mt-6">
          <CompanionBubble
            lang={lang}
            mood="idle"
            size={72}
            line={tri(lang,
              "شنو الخدمة ولا المجال اللي قريب ليك؟ غادي نبدا بيه القصص والحوارات.",
              "Which job or field is closest to you? I'll start your stories and dialogues there.",
              "Quel métier ou domaine te parle le plus ? Je commencerai tes histoires et dialogues là.")}
          />
          <div className="mt-5 divide-y divide-line">
            {ONBOARDING_METIERS.map((m) => (
              <Row
                key={m.path}
                title={tri(lang, m.darija, m.english, m.francais)}
                trailing={path === m.path
                  ? <span aria-hidden className="font-semibold">✓</span>
                  : <span aria-hidden className="text-muted">›</span>}
                onClick={() => {
                  setPath(m.path);
                  update((s) => applyOnboarding(s, { goal, level, path: m.path }));
                  setStep(3);
                }}
              />
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="mt-6">
          <CompanionBubble
            lang={lang}
            mood="celebrating"
            size={72}
            line={tri(lang,
              "صافي، الطريق ديالك واجد! دخل بـGoogle باش تحفظ تقدمك في أي جهاز.",
              "Your path is ready! Sign in with Google to keep your progress on any device.",
              "Ton parcours est prêt ! Connecte-toi avec Google pour garder tes progrès sur tous tes appareils.")}
            sub={tri(lang,
              "بلا حساب، التقدم كيبقى غير في هاد الجهاز.",
              "Without an account, progress stays on this device only.",
              "Sans compte, les progrès restent sur cet appareil.")}
          />
          <div className="mt-5">
            {cloud.user ? (
              <Btn className="w-full min-h-[52px]" onClick={() => saveAnd(onDone)}>
                {tri(lang, "بدا دابا", "Start now", "Commencer")}
              </Btn>
            ) : (
              <>
                <AccountCard lang={lang} cloud={cloud} />
                <Btn variant="secondary" className="mt-3 w-full min-h-[52px]" onClick={() => saveAnd(onDone)}>
                  {tri(lang, "كمل بلا حساب", "Continue without an account", "Continuer sans compte")}
                </Btn>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** One gentle account prompt for existing signed-out users (once only). */
export function AccountPrompt({
  lang,
  cloud,
  onDismiss,
}: {
  lang: HelpLang;
  cloud: CloudSync;
  onDismiss: () => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="mb-5 rounded-[var(--r-xl)] border border-line bg-surface px-4 py-3 anim-slide-up">
      <div className="flex items-center gap-3 flex-wrap">
        <p className="flex-1 min-w-[12rem] font-medium">
          {tri(lang,
            "حفظ تقدمك في السحابة، باش ما يضيعش إلا بدلتي الجهاز.",
            "Save your progress in the cloud so it survives a new device.",
            "Sauvegarde tes progrès dans le cloud, pour ne pas les perdre.")}
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <Btn
            variant="secondary"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              cloud.signInGoogle().then(onDismiss).catch(() => setBusy(false));
            }}
          >
            {tri(lang, "دخل بـ Google", "Continue with Google", "Continuer avec Google")}
          </Btn>
          <button type="button" onClick={onDismiss} className="pressable min-h-[44px] text-sm font-medium text-muted px-2 py-2">
            {tri(lang, "من بعد", "Later", "Plus tard")}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Calm blocked screen for admin-disabled accounts (data is kept). */
export function BlockedScreen({
  lang,
  cloud,
}: {
  lang: HelpLang;
  cloud: CloudSync;
}) {
  return (
    <div className="mx-auto max-w-xl pt-10 soul-view">
      <CompanionBubble
        lang={lang}
        mood="sleepy"
        size={84}
        line={tri(lang,
          "هاد الحساب موقّف دابا من عند الإدارة. تقدمك محفوظ، ما ضاع والو.",
          "This account is paused by the admin right now. Your progress is kept, nothing is lost.",
          "Ce compte est en pause côté administration. Tes progrès sont gardés, rien n'est perdu.")}
        sub={tri(lang,
          "إلا كنتي كتظن هادا غلط، تواصل مع المسؤول. ملي يرجّع الحساب، غادي تكمل من فين وقفتي.",
          "If you think this is a mistake, contact the admin. When the account is back, you continue where you stopped.",
          "Si tu penses que c'est une erreur, contacte l'admin. Quand le compte revient, tu continues où tu t'étais arrêté.")}
      />
      {cloud.user?.email && <Meta className="mt-4 block">{cloud.user.email}</Meta>}
      <Btn variant="secondary" className="mt-5 w-full min-h-[52px]" onClick={() => void cloud.signOutUser()}>
        {tri(lang, "خرج من الحساب", "Sign out", "Se déconnecter")}
      </Btn>
    </div>
  );
}
