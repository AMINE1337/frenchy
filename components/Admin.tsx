"use client";

/**
 * Admin dashboard (owner only): users list + stats + manage actions.
 * Entry is only rendered for admin emails; firestore.rules are the real
 * guard. Honest limit shown in UI: Auth accounts cannot be deleted or
 * disabled from the browser — only app data + the disabled flag.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import { pick as L } from "../lib/i18n";
import type { CloudSync } from "../lib/cloud-sync";
import {
  adminDeleteUserData,
  adminResetProgress,
  adminSetDisabled,
  adminSetLevel,
  adminStats,
  fetchAdminUsers,
  filterSortUsers,
  usersToCsv,
  type AdminSort,
  type AdminUserSummary,
} from "../lib/admin";
import type { LearnerLevel } from "../data/seasons-types";
import { Btn, Empty, Heading, Meta, Panel, Pill, Row, Segmented } from "./ui";
import { Modal } from "./Modal";

const tri = (lang: HelpLang, darija: string, english: string, francais: string) =>
  L(lang, darija, english, francais);

type Confirm =
  | { kind: "reset"; user: AdminUserSummary }
  | { kind: "delete"; user: AdminUserSummary }
  | { kind: "disable"; user: AdminUserSummary }
  | { kind: "enable"; user: AdminUserSummary };

function fmtDate(lang: HelpLang, t: number | null): string {
  if (!t) return "—";
  try {
    return new Date(t).toLocaleString(lang === "darija" ? "ar-MA" : lang === "francais" ? "fr-FR" : "en-GB", {
      day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
    });
  } catch {
    return new Date(t).toISOString().slice(0, 16).replace("T", " ");
  }
}

export function AdminDashboard({
  lang,
  cloud,
  onExit,
}: {
  lang: HelpLang;
  cloud: CloudSync;
  onExit: () => void;
}) {
  const [users, setUsers] = useState<AdminUserSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<AdminSort>("lastSeen");
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setUsers(await fetchAdminUsers());
    } catch (e) {
      const code = (e as { code?: string })?.code ?? (e instanceof Error ? e.message : "");
      setError(code.includes("permission")
        ? tri(lang,
            "ما عندكش الصلاحية في Firestore — خاصك تنشر قواعد الإدارة الجديدة (شوف SETUP-FIREBASE.md).",
            "Firestore denied access — publish the new admin rules first (see SETUP-FIREBASE.md).",
            "Firestore refuse l'accès — publie d'abord les nouvelles règles admin (voir SETUP-FIREBASE.md).")
        : tri(lang, "وقع مشكل ملي كنحمّل المستخدمين.", "Could not load users.", "Impossible de charger les utilisateurs."));
      setUsers([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { void load(); }, [load]);

  const visible = useMemo(
    () => filterSortUsers(users ?? [], query, sort),
    [users, query, sort],
  );
  const stats = useMemo(() => adminStats(users ?? []), [users]);
  const selected = (users ?? []).find((u) => u.uid === selectedUid) ?? null;

  const run = async (fn: () => Promise<void>, doneMsg: string) => {
    setBusy(true);
    setNotice(null);
    try {
      await fn();
      setNotice(doneMsg);
      setConfirm(null);
      await load();
    } catch {
      setNotice(tri(lang, "وقع مشكل، عاود المحاولة.", "Something went wrong, try again.", "Un problème est survenu, réessaie."));
    } finally {
      setBusy(false);
    }
  };

  const exportCsv = () => {
    const blob = new Blob(["\uFEFF" + usersToCsv(visible)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `frenchy-users-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!cloud.isAdmin) {
    return (
      <div>
        <Heading title={tri(lang, "إدارة", "Admin", "Admin")} />
        <Empty
          title={tri(lang,
            "هاد الصفحة غير للمسؤول. دخل بالإيميل ديال الإدارة.",
            "This page is for the admin only. Sign in with the admin email.",
            "Cette page est réservée à l'admin. Connecte-toi avec l'e-mail admin.")}
          action={<Btn variant="secondary" onClick={onExit}>{tri(lang, "رجع", "Back", "Retour")}</Btn>}
        />
      </div>
    );
  }

  const confirmText = (c: Confirm): { title: string; body: string; action: string } => {
    const who = c.user.name || c.user.email || c.user.uid;
    switch (c.kind) {
      case "reset": return {
        title: tri(lang, "تصفير التقدم؟", "Reset progress?", "Réinitialiser les progrès ?"),
        body: tri(lang,
          `غادي يتصفّر XP والتقدم ديال ${who} (المستوى والبروفيل غادي يبقاو). هادشي ما كيترجعش.`,
          `${who}'s XP and progress will be reset (level/profile kept). This cannot be undone.`,
          `Les XP et progrès de ${who} seront réinitialisés (niveau/profil gardés). Irréversible.`),
        action: tri(lang, "صفّر التقدم", "Reset progress", "Réinitialiser"),
      };
      case "delete": return {
        title: tri(lang, "حذف بيانات المستخدم؟", "Delete user data?", "Supprimer les données ?"),
        body: tri(lang,
          `غادي يتمسحو وثائق ${who} من Firestore (البروفيل والتقدم). حساب الدخول (Auth) غادي يبقى — حذفو خاصو Firebase Console.`,
          `${who}'s Firestore docs (profile + progress) will be deleted. The Auth account stays — delete it in Firebase Console.`,
          `Les documents Firestore de ${who} seront supprimés. Le compte Auth reste — à supprimer dans la console Firebase.`),
        action: tri(lang, "حذف البيانات", "Delete data", "Supprimer"),
      };
      case "disable": return {
        title: tri(lang, "توقيف الحساب؟", "Disable account?", "Désactiver le compte ?"),
        body: tri(lang,
          `${who} غادي يشوف شاشة موقّفة وما غاديش يتزامن تقدمو. البيانات غادي تبقى، وتقدر ترجّعو في أي وقت.`,
          `${who} will see a paused screen and sync stops. Data is kept; you can re-enable anytime.`,
          `${who} verra un écran en pause, synchro arrêtée. Données gardées, réactivation possible.`),
        action: tri(lang, "وقّف الحساب", "Disable", "Désactiver"),
      };
      case "enable": return {
        title: tri(lang, "ترجيع الحساب؟", "Re-enable account?", "Réactiver le compte ?"),
        body: tri(lang,
          `${who} غادي يقدر يدخل ويكمل من فين وقف.`,
          `${who} will be able to sign in and continue where they stopped.`,
          `${who} pourra se connecter et continuer où il s'était arrêté.`),
        action: tri(lang, "رجّع الحساب", "Re-enable", "Réactiver"),
      };
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-0">
          <Heading title={tri(lang, "إدارة المستخدمين", "User admin", "Admin utilisateurs")} />
        </div>
        <Btn variant="secondary" onClick={() => void load()} disabled={busy}>
          {tri(lang, "حدّث", "Refresh", "Actualiser")}
        </Btn>
        <Btn variant="secondary" onClick={exportCsv} disabled={!visible.length}>
          CSV
        </Btn>
      </div>

      {/* stats: one calm line of figures */}
      <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
        {[
          [String(stats.total), tri(lang, "مستخدم", "users", "utilisateurs")],
          [String(stats.activeToday), tri(lang, "نشيط اليوم", "active today", "actifs aujourd'hui")],
          [String(stats.avgXp), tri(lang, "معدل XP", "avg XP", "XP moyen")],
          [String(stats.disabled), tri(lang, "موقّف", "disabled", "désactivés")],
        ].map(([value, label]) => (
          <p key={label} className="flex items-baseline gap-2">
            <b className="t-figure">{value}</b>
            <Meta>{label}</Meta>
          </p>
        ))}
      </div>

      <div className="mt-5 flex flex-col sm:flex-row gap-2 sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tri(lang, "قلّب بالاسم أو الإيميل…", "Search name or email…", "Chercher nom ou e-mail…")}
          aria-label={tri(lang, "قلّب على مستخدم", "Search users", "Chercher un utilisateur")}
          className="flex-1 min-w-0 rounded-[var(--r)] border border-line bg-surface2 px-4 py-3 font-medium text-ink outline-none"
        />
        <Segmented
          ariaLabel={tri(lang, "الترتيب", "Sort", "Tri")}
          value={sort}
          onChange={(v) => setSort(v as AdminSort)}
          options={[
            { value: "lastSeen", label: tri(lang, "آخر نشاط", "Recent", "Récent") },
            { value: "xp", label: "XP" },
            { value: "createdAt", label: tri(lang, "جديد", "Newest", "Nouveaux") },
            { value: "name", label: tri(lang, "الاسم", "Name", "Nom") },
          ]}
        />
      </div>

      {notice && <p className="mt-3 font-medium" role="status">{notice}</p>}
      {error && <p className="mt-3 font-medium" role="alert">{error}</p>}

      {users === null ? (
        <p className="mt-8 text-muted">{tri(lang, "كنحمّل…", "Loading…", "Chargement…")}</p>
      ) : visible.length === 0 ? (
        <Empty title={tri(lang,
          "ما كاين حتى مستخدم هنا دابا.",
          "No users here yet.",
          "Aucun utilisateur pour le moment.")} />
      ) : (
        <div className="mt-2 divide-y divide-line">
          {visible.map((u) => (
            <div key={u.uid}>
              <Row
                title={u.name || u.email || u.uid}
                meta={`${u.email} · ${u.level} · ${u.xp} XP · ${tri(lang, "سلسلة", "streak", "série")} ${u.streak} · ${fmtDate(lang, u.lastSeen)}`}
                trailing={(
                  <span className="flex items-center gap-2">
                    {u.disabled && <Pill>{tri(lang, "موقّف", "disabled", "désactivé")}</Pill>}
                    <span aria-hidden className="text-muted">{selectedUid === u.uid ? "▾" : "›"}</span>
                  </span>
                )}
                onClick={() => setSelectedUid(selectedUid === u.uid ? null : u.uid)}
              />
              {selectedUid === u.uid && (
                <Panel bodyClassName="py-1" className="mb-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3 py-2">
                    {[
                      [tri(lang, "تسجل", "Joined", "Inscrit"), fmtDate(lang, u.createdAt)],
                      [tri(lang, "آخر نشاط", "Last seen", "Dernière activité"), fmtDate(lang, u.lastSeen)],
                      [tri(lang, "قاموسي", "Dictionary", "Dictionnaire"), String(u.dictionaryCount)],
                      [tri(lang, "مراجعة مستحقة", "SRS due", "Révisions dues"), `${u.srsDue}/${u.srsTotal}`],
                      [tri(lang, "أحياء مفتوحة", "Districts", "Quartiers"), `${u.districtsUnlocked}/8`],
                      [tri(lang, "حصص", "Sessions", "Sessions"), String(u.sessionsDone)],
                      [tri(lang, "كلمات تشافت", "Words seen", "Mots vus"), String(u.wordsSeen)],
                      [tri(lang, "الهدف / الطريق", "Goal / path", "Objectif / parcours"), [u.goal, u.path].filter(Boolean).join(" · ") || "—"],
                    ].map(([label, value]) => (
                      <p key={label} className="min-w-0">
                        <Meta className="block">{label}</Meta>
                        <span className="font-medium break-words">{value}</span>
                      </p>
                    ))}
                  </div>
                  {u.titles.length > 0 && (
                    <p className="pb-2">
                      <Meta className="block">{tri(lang, "ألقاب", "Titles", "Titres")}</Meta>
                      <span className="font-medium">{u.titles.join(" · ")}</span>
                    </p>
                  )}

                  <div className="flex items-center gap-2 flex-wrap py-2 border-t border-line">
                    <Meta>{tri(lang, "المستوى", "Level", "Niveau")}</Meta>
                    <Segmented
                      ariaLabel={tri(lang, "بدّل المستوى", "Set level", "Changer le niveau")}
                      value={u.level}
                      onChange={(v) => void run(
                        () => adminSetLevel(u, v as LearnerLevel),
                        tri(lang, "تبدّل المستوى ✓", "Level updated ✓", "Niveau mis à jour ✓"),
                      )}
                      options={(["A1", "A2", "B1", "B2"] as LearnerLevel[]).map((lv) => ({ value: lv, label: lv }))}
                    />
                  </div>

                  <div className="flex flex-wrap gap-2 py-2 border-t border-line">
                    {u.disabled ? (
                      <Btn variant="secondary" disabled={busy} onClick={() => setConfirm({ kind: "enable", user: u })}>
                        {tri(lang, "رجّع الحساب", "Re-enable", "Réactiver")}
                      </Btn>
                    ) : (
                      <Btn variant="secondary" disabled={busy} onClick={() => setConfirm({ kind: "disable", user: u })}>
                        {tri(lang, "وقّف الحساب", "Disable", "Désactiver")}
                      </Btn>
                    )}
                    <Btn variant="secondary" disabled={busy} onClick={() => setConfirm({ kind: "reset", user: u })}>
                      {tri(lang, "صفّر التقدم", "Reset progress", "Réinitialiser")}
                    </Btn>
                    <Btn variant="secondary" disabled={busy} onClick={() => setConfirm({ kind: "delete", user: u })}>
                      {tri(lang, "حذف البيانات", "Delete data", "Supprimer les données")}
                    </Btn>
                  </div>
                  <Meta className="block pb-2">
                    {tri(lang,
                      "ملاحظة: حذف/توقيف حساب الدخول نفسو (Auth) ما يمكنش من المتصفح — غير البيانات وعلامة التوقيف. الحذف الكامل من Firebase Console.",
                      "Note: deleting/disabling the Auth account itself isn't possible from the browser — only app data + the disabled flag. Full deletion is in Firebase Console.",
                      "Note : supprimer/désactiver le compte Auth n'est pas possible depuis le navigateur — seulement les données + le drapeau. Suppression complète dans la console Firebase.")}
                  </Meta>
                </Panel>
              )}
            </div>
          ))}
        </div>
      )}

      {confirm && (
        <Modal
          label={confirmText(confirm).title}
          onClose={() => setConfirm(null)}
          closeLabel={tri(lang, "سد", "Close", "Fermer")}
          placement="center"
        >
          <p className="font-semibold text-lg">{confirmText(confirm).title}</p>
          <p className="mt-2 text-muted">{confirmText(confirm).body}</p>
          <div className="mt-5 flex gap-2 flex-wrap">
            <Btn
              disabled={busy}
              onClick={() => {
                const c = confirm;
                if (c.kind === "reset") void run(() => adminResetProgress(c.user), tri(lang, "تصفّر التقدم ✓", "Progress reset ✓", "Progrès réinitialisés ✓"));
                else if (c.kind === "delete") void run(async () => {
                  await adminDeleteUserData(c.user.uid);
                  setSelectedUid(null);
                }, tri(lang, "تمسحات البيانات ✓", "Data deleted ✓", "Données supprimées ✓"));
                else if (c.kind === "disable") void run(() => adminSetDisabled(c.user.uid, true), tri(lang, "توقّف الحساب ✓", "Account disabled ✓", "Compte désactivé ✓"));
                else void run(() => adminSetDisabled(c.user.uid, false), tri(lang, "رجع الحساب ✓", "Account re-enabled ✓", "Compte réactivé ✓"));
              }}
            >
              {confirmText(confirm).action}
            </Btn>
            <Btn variant="secondary" disabled={busy} onClick={() => setConfirm(null)}>
              {tri(lang, "إلغاء", "Cancel", "Annuler")}
            </Btn>
          </div>
        </Modal>
      )}
      {/* keep selected referenced for detail re-render after reload */}
      <span hidden>{selected?.uid ?? ""}</span>
    </div>
  );
}
