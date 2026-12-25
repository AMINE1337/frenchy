"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { pick as L } from "../lib/i18n";
import {
  currentPlatform,
  generateNotificationItem,
  isQuietTime,
  nextNotificationAt,
  notificationPermission,
  registerPeriodicSync,
  requestNotificationPermission,
  sentCountOnDay,
  showLocalNotification,
  streakReminderItem,
  syncNotificationQueueToServiceWorker,
  type NotificationPlatform,
  type PermissionState,
} from "../lib/notifications";
import {
  dayKey,
  mergeNotificationSettings,
  NOTIFICATION_TOPICS,
  withNotificationSent,
  withNotificationSettings,
  type NotificationTopic,
  type ProgressState,
} from "../lib/storage";
import type { HelpLang } from "../lib/types";
import { Btn, Field, Panel, PanelTitle, Row, Segmented } from "./ui";

/**
 * 🔔 Notifications settings + in-app scheduler.
 * Honest tiers (no server push): page timers while the app is alive,
 * service-worker + Periodic Background Sync on installed Chrome/Android
 * PWAs (browser-chosen interval), installed-PWA-only on iOS.
 */

const TOPIC_META: Record<NotificationTopic, { emoji: string; darija: string; english: string; francais: string }> = {
  conversations: { emoji: "💬", darija: "Mohadatat", english: "Conversations", francais: "Conversations" },
  verbes: { emoji: "🏃", darija: "Af3al (4 temps)", english: "Verbs (4 tenses)", francais: "Verbes (4 temps)" },
  adjectifs: { emoji: "🎨", darija: "Sifat", english: "Adjectives", francais: "Adjectifs" },
  oral: { emoji: "🗣️", darija: "الفرنسية الشفوية", english: "Spoken French", francais: "Français oral" },
  lecture: { emoji: "📖", darija: "9raya", english: "Reading", francais: "Lecture" },
  histoires: { emoji: "📚", darija: "Histoires · chapitres", english: "Stories · chapters", francais: "Histoires · chapitres" },
};

const TIME_PRESETS: { id: string; emoji: string; darija: string; english: string; francais: string; times: string[] }[] = [
  { id: "morning", emoji: "🌅", darija: "Sbah", english: "Morning", francais: "Matin", times: ["09:00", "19:00", "13:00"] },
  { id: "afternoon", emoji: "☀️", darija: "Ba3d dohr", english: "Afternoon", francais: "Après-midi", times: ["13:00", "19:00", "09:00"] },
  { id: "evening", emoji: "🌙", darija: "3chiya", english: "Evening", francais: "Soir", times: ["19:00", "09:00", "13:00"] },
];

function platformNote(platform: NotificationPlatform, lang: HelpLang): string {
  switch (platform) {
    case "android":
      return L(lang,
        "📱 Android/Chrome: ila installiti l'app (PWA), notifications y9dro youslou hta w l'app msdoda — walakin navigateur howa li kaykhtar lwa9t b dabt (souvent 12h+ binathom), machi réveil exact.",
        "📱 Android/Chrome: with the app installed (PWA), notifications can arrive even when the app is closed — but the browser chooses the exact timing (often 12h+ apart), it is not an exact alarm.",
        "📱 Android/Chrome : avec l'app installée (PWA), les notifications peuvent arriver même app fermée — mais le navigateur choisit l'heure exacte (souvent 12h+ entre elles), ce n'est pas un réveil exact.");
    case "ios-pwa":
      return L(lang,
        "🍎 iPhone (app installée): notifications khdamin, walakin iOS ma 3ndo periodic sync — ghadi youslou mli tfte7 l'app wla tb9a 7aya f arrière-plan.",
        "🍎 iPhone (installed app): notifications work, but iOS has no periodic sync — they arrive when you open the app or while it stays alive in the background.",
        "🍎 iPhone (app installée) : les notifications marchent, mais iOS n'a pas de sync périodique — elles arrivent quand tu ouvres l'app ou pendant qu'elle reste en arrière-plan.");
    case "ios-safari":
      return L(lang,
        "🍎 iPhone Safari: khassek t'installi Frenchy (Partager → Ajouter à l'écran d'accueil) bach notifications ykhdmo. Bla installation, ma kaynach notification.",
        "🍎 iPhone Safari: install Frenchy first (Share → Add to Home Screen) for notifications to work. Without installing, there are no notifications.",
        "🍎 iPhone Safari : installe d'abord Frenchy (Partager → Ajouter à l'écran d'accueil) pour les notifications. Sans installation, pas de notifications.");
    case "unsupported":
      return L(lang,
        "⚠️ Had navigateur ma kayda3emch notifications. Jarreb Chrome wla installi l'app.",
        "⚠️ This browser does not support notifications. Try Chrome or install the app.",
        "⚠️ Ce navigateur ne supporte pas les notifications. Essaie Chrome ou installe l'app.");
    default:
      return L(lang,
        "💻 Desktop: notifications kayouslou mli l'app maftou7a wla f arrière-plan (onglet 7ay). Ma kaynach serveur — kolchi mn had l'appareil.",
        "💻 Desktop: notifications arrive while the app is open or alive in a background tab. There is no server — everything comes from this device.",
        "💻 Ordinateur : les notifications arrivent quand l'app est ouverte ou dans un onglet en arrière-plan. Pas de serveur — tout vient de cet appareil.");
  }
}

export function NotificationSettingsCard({
  lang,
  state,
  update,
}: {
  lang: HelpLang;
  state: ProgressState;
  update: (fn: (s: ProgressState) => ProgressState) => void;
}) {
  const settings = mergeNotificationSettings(state.notificationSettings);
  const [permission, setPermission] = useState<PermissionState>("default");
  const [platform, setPlatform] = useState<NotificationPlatform>("desktop");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPermission(notificationPermission());
    setPlatform(currentPlatform());
  }, []);

  const nextAt = useMemo(
    () => (settings.enabled ? nextNotificationAt(settings) : null),
    [settings],
  );

  const setSettings = (patch: Partial<typeof settings>) =>
    update((s) => withNotificationSettings(s, patch));

  const toggleEnabled = async () => {
    if (settings.enabled) {
      setSettings({ enabled: false });
      setMessage(L(lang, "Notifications t7abssou.", "Notifications are off.", "Notifications désactivées."));
      return;
    }
    setBusy(true);
    const result = await requestNotificationPermission();
    setPermission(result);
    setBusy(false);
    if (result === "granted") {
      setSettings({ enabled: true });
      const sync = await registerPeriodicSync();
      setMessage(
        sync === "registered"
          ? L(lang, "✅ Notifications cha3lin! Periodic sync tsajel.", "✅ Notifications on! Periodic sync registered.", "✅ Notifications activées ! Sync périodique enregistrée.")
          : L(lang, "✅ Notifications cha3lin!", "✅ Notifications on!", "✅ Notifications activées !"),
      );
    } else if (result === "denied") {
      setMessage(L(lang,
        "🚫 L'autorisation trfdhat. Bdelha mn paramètres dyal navigateur/site, men be3d 3awed jarreb.",
        "🚫 Permission was denied. Change it in your browser/site settings, then try again.",
        "🚫 Permission refusée. Change-la dans les réglages du navigateur/site, puis réessaie."));
    } else {
      setMessage(L(lang,
        "⚠️ Had navigateur ma kayda3emch notifications.",
        "⚠️ This browser does not support notifications.",
        "⚠️ Ce navigateur ne supporte pas les notifications."));
    }
  };

  const testNotification = async () => {
    setBusy(true);
    let perm = permission;
    if (perm !== "granted") {
      perm = await requestNotificationPermission();
      setPermission(perm);
    }
    const item = generateNotificationItem(state, lang);
    setBusy(false);
    if (!item) {
      setMessage(L(lang, "Khtar 3la l'a9al sujet wa7d 👇", "Pick at least one topic 👇", "Choisis au moins un sujet 👇"));
      return;
    }
    const shown = perm === "granted" && (await showLocalNotification(item));
    update((s) =>
      withNotificationSent(
        s,
        { day: dayKey(new Date()), topic: item.topic, title: item.title, body: item.body, url: item.url, at: Date.now() },
        `test:${item.key}`,
      ),
    );
    setMessage(
      shown
        ? L(lang, "🔔 Sifetna notification dyal test — choufha!", "🔔 Test notification sent — check it!", "🔔 Notification de test envoyée — regarde !")
        : `${item.title}\n${item.body}\n(${L(lang, "ma banch notification: autorisation na9sa", "no notification shown: permission missing", "pas de notification : permission manquante")})`,
    );
  };

  return (
    <Panel>
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <PanelTitle icon="🔔">
            {L(lang, "Notifications bach t7fad", "Notifications to memorize", "Notifications pour mémoriser")}
          </PanelTitle>
          <p className="text-ink2 text-sm break-words mt-1">
            {L(lang,
              "Soual sghir koul nhar: verbe, adjectif, mohadata… bach ma tnsach. Bla serveur — ghir mn telephonek.",
              "One small question a day: a verb, an adjective, a conversation… so you don't forget. No server — only from your phone.",
              "Une petite question par jour : un verbe, un adjectif, une conversation… pour ne pas oublier. Pas de serveur — seulement ton téléphone.")}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={settings.enabled}
          aria-label={L(lang, "Cha3el notifications", "Enable notifications", "Activer les notifications")}
          disabled={busy}
          onClick={toggleEnabled}
          className={`shrink-0 w-16 h-11 min-h-[44px] rounded-full p-1 transition-colors ${settings.enabled ? "bg-primary" : "bg-control"}`}
        >
          <span className={`block w-8 h-8 rounded-full transition-transform ${settings.enabled ? "translate-x-6 bg-onPrimary" : "bg-surface"}`} />
        </button>
      </div>

      <p className="text-sm text-ink2 bg-surface2 rounded-lg px-3 py-2.5 mt-3 break-words">
        {platformNote(platform, lang)}
      </p>
      {permission === "denied" && (
        <p className="text-sm text-bad mt-2 break-words">
          🚫 {L(lang, "L'autorisation mrfouda daba f navigateur.", "Permission is currently denied in the browser.", "La permission est refusée dans le navigateur.")}
        </p>
      )}

      <PanelTitle className="mt-5 mb-2">{L(lang, "Chnou bghiti t7fad?", "What do you want to memorize?", "Qu'est-ce que tu veux mémoriser ?")}</PanelTitle>
      <div className="flex flex-wrap gap-2">
        {NOTIFICATION_TOPICS.map((topic) => {
          const meta = TOPIC_META[topic];
          const on = settings.topics[topic];
          return (
            <Btn
              key={topic}
              variant="small"
              onClick={() => setSettings({ topics: { ...settings.topics, [topic]: !on } })}
              className={`min-h-[44px] ${on ? "bg-primary text-onPrimary" : "text-muted"}`}
            >
              {on ? "☑" : "☐"} {meta.emoji} {L(lang, meta.darija, meta.english, meta.francais)}
            </Btn>
          );
        })}
      </div>

      <PanelTitle className="mt-5 mb-2">{L(lang, "Chhal mn marra f nhar?", "How many times a day?", "Combien de fois par jour ?")}</PanelTitle>
      <Segmented
        ariaLabel="Per day"
        value={String(settings.perDay)}
        onChange={(v) => setSettings({ perDay: Number(v) as 1 | 2 | 3 })}
        options={([1, 2, 3] as const).map((n) => ({
          value: String(n),
          label: <>{n}× / {L(lang, "nhar", "day", "jour")}</>,
        }))}
      />

      <PanelTitle className="mt-5 mb-2">{L(lang, "Imta?", "When?", "Quand ?")}</PanelTitle>
      <div className="flex flex-wrap gap-2">
        {TIME_PRESETS.map((preset) => (
          <Btn
            key={preset.id}
            variant="small"
            onClick={() => setSettings({ times: preset.times })}
            className="min-h-[44px]"
          >
            {preset.emoji} {L(lang, preset.darija, preset.english, preset.francais)}
          </Btn>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 mt-2">
        {[0, 1, 2].map((i) => (
          <Field key={i} label={<>⏰ {i + 1}</>} className={i >= settings.perDay ? "opacity-40" : ""}>
            <input
              type="time"
              value={settings.times[i] ?? "09:00"}
              disabled={i >= settings.perDay}
              aria-label={`Time ${i + 1}`}
              onChange={(e) => {
                const times = [...settings.times];
                times[i] = e.target.value;
                setSettings({ times });
              }}
              className="w-full min-h-[48px] rounded-[var(--r)] border border-line bg-surface2 px-2 py-2.5 text-ink outline-none"
            />
          </Field>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 mt-3">
        <Field label={<>🌙 {L(lang, "Skout mn", "Quiet from", "Silence dès")}</>}>
          <input
            type="time"
            value={settings.quietStart}
            aria-label="Quiet hours start"
            onChange={(e) => setSettings({ quietStart: e.target.value })}
            className="w-full min-h-[48px] rounded-[var(--r)] border border-line bg-surface2 px-2 py-2.5 text-ink outline-none"
          />
        </Field>
        <Field label={<>🌅 {L(lang, "Hta", "Until", "Jusqu'à")}</>}>
          <input
            type="time"
            value={settings.quietEnd}
            aria-label="Quiet hours end"
            onChange={(e) => setSettings({ quietEnd: e.target.value })}
            className="w-full min-h-[48px] rounded-[var(--r)] border border-line bg-surface2 px-2 py-2.5 text-ink outline-none"
          />
        </Field>
      </div>

      {settings.enabled && nextAt && (
        <p className="text-sm mt-3 flex items-center gap-2 flex-wrap">
          ⏭️ {L(lang, "Notification jaya", "Next notification", "Prochaine notification")} :{" "}
          {nextAt.toLocaleString(lang === "english" ? "en-GB" : "fr-FR", { weekday: "short", hour: "2-digit", minute: "2-digit" })}
        </p>
      )}

      <Btn variant="secondary" disabled={busy} onClick={testNotification} className="w-full mt-4 min-h-[52px]">
        🔔 {L(lang, "Jarreb notification daba", "Test a notification now", "Tester une notification maintenant")}
      </Btn>
      {message && <p className="text-sm mt-3 whitespace-pre-line break-words" role="status">{message}</p>}

      {(state.notificationLog ?? []).length > 0 && (
        <div className="mt-4">
          <PanelTitle className="mb-1">🕘 {L(lang, "Akhir notifications", "Recent notifications", "Notifications récentes")}</PanelTitle>
          <div className="divide-y divide-line">
            {(state.notificationLog ?? []).slice(0, 5).map((entry) => (
              <Row key={entry.id} className="py-2" title={entry.title}
                meta={new Date(entry.at).toLocaleString(lang === "english" ? "en-GB" : "fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} />
            ))}
          </div>
        </div>
      )}
    </Panel>
  );
}

/**
 * In-app scheduler: checks every 20s while the app is alive. Fires at most
 * `perDay` notifications, respects quiet hours, dedupes items per day, and
 * keeps the service-worker queue fresh for periodic-sync wake-ups.
 */
export function useNotificationScheduler(
  state: ProgressState,
  update: (fn: (s: ProgressState) => ProgressState) => void,
) {
  const stateRef = useRef(state);
  stateRef.current = state;
  const firingRef = useRef(false);
  const settings = mergeNotificationSettings(state.notificationSettings);
  const settingsKey = JSON.stringify({
    enabled: settings.enabled,
    topics: settings.topics,
    perDay: settings.perDay,
    times: settings.times,
    quietStart: settings.quietStart,
    quietEnd: settings.quietEnd,
  });

  // Keep the SW queue (for app-closed periodic sync) stocked with fresh items.
  useEffect(() => {
    if (!settings.enabled) return;
    const current = stateRef.current;
    const exclude = new Set<string>();
    const items = [];
    for (let i = 0; i < 6; i++) {
      const item = generateNotificationItem(current, current.helpLang, Math.random, Date.now(), exclude);
      if (!item) break;
      exclude.add(item.key);
      items.push(item);
    }
    void syncNotificationQueueToServiceWorker(mergeNotificationSettings(current.notificationSettings), items);
    void registerPeriodicSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsKey]);

  useEffect(() => {
    if (!settings.enabled) return;
    const tick = async () => {
      if (firingRef.current) return;
      const current = stateRef.current;
      const cfg = mergeNotificationSettings(current.notificationSettings);
      if (!cfg.enabled || notificationPermission() !== "granted") return;
      const now = new Date();
      if (isQuietTime(now, cfg)) return;
      const today = dayKey(now);
      const sentToday = (current.notificationLog ?? []).filter(
        (e) => e.day === today && !e.id.includes("-test:"),
      ).length;
      if (sentToday >= cfg.perDay || sentCountOnDay(cfg, today) >= cfg.perDay) return;
      const dueSlots = cfg.times
        .slice(0, cfg.perDay)
        .filter((time) => {
          const [h, m] = time.split(":").map(Number);
          const slot = new Date(now);
          slot.setHours(h || 0, m || 0, 0, 0);
          return slot <= now;
        }).length;
      if (sentToday >= dueSlots) return;

      firingRef.current = true;
      try {
        const streak = streakReminderItem(current, current.helpLang, now);
        const item =
          streak && now.getHours() >= 17
            ? streak
            : generateNotificationItem(current, current.helpLang);
        if (!item) return;
        const shown = await showLocalNotification(item);
        if (shown) {
          update((s) =>
            withNotificationSent(
              s,
              { day: today, topic: item.topic, title: item.title, body: item.body, url: item.url, at: Date.now() },
              item.key,
            ),
          );
        }
      } finally {
        firingRef.current = false;
      }
    };
    const id = setInterval(() => void tick(), 20000);
    void tick();
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingsKey, update]);
}

/** Mounted once in app/page.tsx (lazy): runs the in-app scheduler. */
export function NotificationScheduler({
  state,
  update,
}: {
  state: ProgressState;
  update: (fn: (s: ProgressState) => ProgressState) => void;
}) {
  useNotificationScheduler(state, update);
  return null;
}
