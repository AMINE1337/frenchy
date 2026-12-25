"use client";

import { useState } from "react";
import type { HelpLang } from "../lib/types";
import { pick as L } from "../lib/i18n";
import type { CloudSync } from "../lib/cloud-sync";
import { Btn, Panel } from "./ui";
import { firstNameOf, nameFromEmail, nameInitial } from "../lib/identity";

function statusLabel(lang: HelpLang, cloud: CloudSync): string {
  switch (cloud.status) {
    case "saved": return L(lang, "محفوظ ✓", "Saved ✓", "Enregistré ✓");
    case "saving": return L(lang, "كيتحفظ…", "Saving…", "Enregistrement…");
    case "offline": return L(lang, "بلا انترنت — غادي يتحفظ ملي ترجع", "Offline — will save when back", "Hors ligne — sauvegarde au retour");
    case "loading": return L(lang, "كنحمّل…", "Loading…", "Chargement…");
    case "error": return L(lang, "وقع مشكل في الحفظ", "Sync problem", "Problème de synchronisation");
    default: return "";
  }
}

function authErrorLabel(lang: HelpLang, code: string): string {
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found"))
    return L(lang, "الإيميل أو كلمة السر غلاط", "Wrong email or password", "E-mail ou mot de passe incorrect");
  if (code.includes("email-already-in-use"))
    return L(lang, "هاد الإيميل مسجل من قبل — دخل بيه", "Email already registered — sign in", "E-mail déjà inscrit — connecte-toi");
  if (code.includes("weak-password"))
    return L(lang, "كلمة السر قصيرة — 6 حروف على الأقل", "Password too short — 6+ characters", "Mot de passe trop court — 6 caractères minimum");
  if (code.includes("invalid-email"))
    return L(lang, "الإيميل ما صحيحش", "Invalid email", "E-mail invalide");
  if (code.includes("unauthorized-domain"))
    return L(lang, "الدومين ما مسموحش في Firebase — شوف SETUP-FIREBASE.md", "Domain not authorized in Firebase — see SETUP-FIREBASE.md", "Domaine non autorisé dans Firebase — voir SETUP-FIREBASE.md");
  if (code.includes("network"))
    return L(lang, "بلا انترنت", "No connection", "Pas de connexion");
  return L(lang, "وقع مشكل، عاود المحاولة", "Something went wrong, try again", "Un problème est survenu, réessaie");
}

/** Calm account row for Progress & settings (Explore → أدوات). */
export function AccountCard({ lang, cloud, customName, onCustomName }: {
  lang: HelpLang; cloud: CloudSync;
  /** «الاسم ديالي» editable name (profile); shown across the app */
  customName?: string;
  onCustomName?: (name: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setLocalError(null);
    try { await fn(); } catch (e) {
      const code = (e as { code?: string })?.code ?? (e instanceof Error ? e.message : "");
      setLocalError(authErrorLabel(lang, code));
    } finally { setBusy(false); }
  };

  if (!cloud.configured) {
    return (
      <Panel bodyClassName="py-1">
        <p className="font-medium">{L(lang, "الحساب والحفظ في السحابة", "Account & cloud save", "Compte et sauvegarde cloud")}</p>
        <p className="text-sm text-muted mt-1">
          {L(lang,
            "باقي ما مفعّلش. تقدمك محفوظ في هاد الجهاز. باش تفعّلو، تبع SETUP-FIREBASE.md.",
            "Not activated yet. Your progress is saved on this device. To activate, follow SETUP-FIREBASE.md.",
            "Pas encore activé. Tes progrès sont sur cet appareil. Pour activer, suis SETUP-FIREBASE.md.")}
        </p>
      </Panel>
    );
  }

  if (cloud.user) {
    const shownName = (customName?.trim() ? firstNameOf(customName) : "")
      || firstNameOf(cloud.user.name) || nameFromEmail(cloud.user.email);
    return (
      <Panel bodyClassName="py-1">
        <div className="flex items-center gap-3 flex-wrap">
          <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-onPrimary text-lg font-semibold">
            {nameInitial(shownName || cloud.user.email || "?")}
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{cloud.user.name || cloud.user.email}</p>
            {cloud.user.name && cloud.user.email && (
              <p className="text-sm text-muted truncate">{cloud.user.email}</p>
            )}
            <p className="text-sm text-muted" role="status">{statusLabel(lang, cloud)}</p>
          </div>
          <Btn variant="secondary" disabled={busy} onClick={() => void run(cloud.signOutUser)}>
            {L(lang, "خرج", "Sign out", "Se déconnecter")}
          </Btn>
        </div>
        {onCustomName && (
          <label className="block mt-3">
            <span className="t-meta block mb-1">{L(lang, "الاسم ديالي", "My name", "Mon prénom")}</span>
            <input
              value={customName ?? ""}
              onChange={(e) => onCustomName(e.target.value)}
              placeholder={shownName || L(lang, "اسمك", "Your name", "Ton prénom")}
              aria-label={L(lang, "الاسم ديالي", "My name", "Mon prénom")}
              className="w-full min-h-[48px] rounded-[var(--r)] border border-line bg-surface2 px-3 py-2 text-ink outline-none"
            />
            <span className="t-meta block mt-1">
              {L(lang, "هاد الاسم غادي يبان في الرئيسية والقصص. خليه خاوي باش نستعملو اسم حسابك.",
                "This name shows on home and in stories. Leave empty to use your account name.",
                "Ce prénom s'affiche à l'accueil et dans les histoires. Vide = prénom du compte.")}
            </span>
          </label>
        )}
        {localError && <p className="text-sm mt-2" role="alert">{localError}</p>}
      </Panel>
    );
  }

  return (
    <Panel bodyClassName="py-1">
      <p className="font-medium">{L(lang, "تسجل باش تحفظ تقدمك", "Sign in to save your progress", "Connecte-toi pour garder tes progrès")}</p>
      <p className="text-sm text-muted mt-1">
        {L(lang,
          "تقدمك يبقى معاك في أي جهاز. بلا تسجيل، كيبقى غير في هاد الجهاز.",
          "Your progress follows you on any device. Without an account it stays on this device only.",
          "Tes progrès te suivent sur tous tes appareils. Sans compte, ils restent sur cet appareil.")}
      </p>
      <div className="mt-3 flex flex-col gap-2">
        <Btn disabled={busy} onClick={() => void run(cloud.signInGoogle)}>
          {L(lang, "دخل بـ Google", "Continue with Google", "Continuer avec Google")}
        </Btn>
        <input
          type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder={L(lang, "الإيميل", "Email", "E-mail")}
          aria-label={L(lang, "الإيميل", "Email", "E-mail")}
          className="w-full rounded-[var(--r)] border border-line bg-surface2 px-4 py-3 font-medium text-ink outline-none"
        />
        <input
          type="password" autoComplete={mode === "up" ? "new-password" : "current-password"}
          value={password} onChange={(e) => setPassword(e.target.value)}
          placeholder={L(lang, "كلمة السر", "Password", "Mot de passe")}
          aria-label={L(lang, "كلمة السر", "Password", "Mot de passe")}
          className="w-full rounded-[var(--r)] border border-line bg-surface2 px-4 py-3 font-medium text-ink outline-none"
        />
        <Btn variant="secondary" disabled={busy || !email.trim() || password.length < 6}
          onClick={() => void run(() => (mode === "up" ? cloud.signUpEmail(email, password) : cloud.signInEmail(email, password)))}>
          {mode === "up"
            ? L(lang, "صايب حساب", "Create account", "Créer un compte")
            : L(lang, "دخل بالإيميل", "Sign in with email", "Se connecter par e-mail")}
        </Btn>
        <button type="button" className="pressable min-h-[44px] text-sm font-medium text-muted py-2"
          onClick={() => { setMode(mode === "up" ? "in" : "up"); setLocalError(null); }}>
          {mode === "up"
            ? L(lang, "عندك حساب؟ دخل", "Already have an account? Sign in", "Déjà un compte ? Se connecter")
            : L(lang, "ما عندكش حساب؟ صايب واحد", "No account yet? Create one", "Pas de compte ? En créer un")}
        </button>
        {localError && <p className="text-sm" role="alert">{localError}</p>}
      </div>
    </Panel>
  );
}
