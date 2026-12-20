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

/**
 * 🔔 Notifications settings + in-app scheduler.
 * Honest tiers (no server push): page timers while the app is alive,
 * service-worker + Periodic Background Sync on installed Chrome/Android
 * PWAs (browser-chosen interval), installed-PWA-only on iOS.
 */

const TOPIC_META: Record<NotificationTopic, { emoji: string; darija: string; english: string; francais: string }> = {
  conversations: { emoji: "💬", darija: "Mohadatat", english: "Conversations", francais: "Conversations" },
  verbes: { emoji: "🏃", darija: "Af3al (3 temps)", english: "Verbs (3 tenses)", francais: "Verbes (3 temps)" },
  adjectifs: { emoji: "🎨", darija: "Sifat", english: "Adjectives", francais: "Adjectifs" },
  oral: { emoji: "🗣️", darija: "Français oral", english: "Spoken French", francais: "Français oral" },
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
    <div className="bg-paper rounded-4xl shadow-card p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="text-4xl" aria-hidden>🔔</span>
        <div className="flex-1 min-w-0">
          <h3 className="font-black text-xl break-words">
            {L(lang, "Notifications bach t7fad", "Notifications to memorize", "Notifications pour mémoriser")}
          </h3>
          <p className="font-semibold text-ink/70 text-sm break-words">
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
          className={`shrink-0 w-16 h-10 rounded-full p-1 transition-colors ${settings.enabled ? "bg-leaf" : "bg-ink/20"}`}
        >
          <span className={`block w-8 h-8 rounded-full bg-white shadow transition-transform ${settings.enabled ? "translate-x-6" : ""}`} />
        </button>
      </div>

      <p className="font-semibold text-sm bg-bubble rounded-2xl px-3 py-2.5 mt-3 break-words">
        {platformNote(platform, lang)}
      </p>
      {permission === "denied" && (
        <p className="font-bold text-sm text-bad mt-2 break-words">
          🚫 {L(lang, "L'autorisation mrfouda daba f navigateur.", "Permission is currently denied in the browser.", "La permission est refusée dans le navigateur.")}
        </p>
      )}

      <p className="font-black mt-4 mb-2">{L(lang, "Chnou bghiti t7fad?", "What do you want to memorize?", "Qu'est-ce que tu veux mémoriser ?")}</p>
      <div className="flex flex-wrap gap-2">
        {NOTIFICATION_TOPICS.map((topic) => {
          const meta = TOPIC_META[topic];
          const on = settings.topics[topic];
          return (
            <button
              key={topic}
              type="button"
              aria-pressed={on}
              onClick={() => setSettings({ topics: { ...settings.topics, [topic]: !on } })}
              className={`rounded-full px-3.5 py-2.5 min-h-[44px] font-extrabold text-sm ${on ? "bg-leaf text-white" : "bg-cream text-ink/70"}`}
            >
              {on ? "☑" : "☐"} {meta.emoji} {L(lang, meta.darija, meta.english, meta.francais)}
            </button>
          );
        })}
      </div>

      <p className="font-black mt-4 mb-2">{L(lang, "Chhal mn marra f nhar?", "How many times a day?", "Combien de fois par jour ?")}</p>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Per day">
        {([1, 2, 3] as const).map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={settings.perDay === n}
            onClick={() => setSettings({ perDay: n })}
            className={`rounded-2xl py-3 min-h-[48px] font-black ${settings.perDay === n ? "bg-ink text-cream" : "bg-cream text-ink/70"}`}
          >
            {n}× / {L(lang, "nhar", "day", "jour")}
          </button>
        ))}
      </div>

      <p className="font-black mt-4 mb-2">{L(lang, "Imta?", "When?", "Quand ?")}</p>
      <div className="flex flex-wrap gap-2">
        {TIME_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => setSettings({ times: preset.times })}
            className="rounded-full px-3.5 py-2.5 min-h-[44px] font-extrabold text-sm bg-cream"
          >
            {preset.emoji} {L(lang, preset.darija, preset.english, preset.francais)}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 mt-2">
        {[0, 1, 2].map((i) => (
          <label key={i} className={`block ${i >= settings.perDay ? "opacity-40" : ""}`}>
            <span className="font-bold text-ink/70 text-xs">⏰ {i + 1}</span>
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
              className="w-full rounded-2xl border-2 border-ink/10 bg-cream px-2 py-2.5 font-bold text-ink"
            />
          </label>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 mt-3">
        <label className="block">
          <span className="font-bold text-ink/70 text-xs">🌙 {L(lang, "Skout mn", "Quiet from", "Silence dès")}</span>
          <input
            type="time"
            value={settings.quietStart}
            aria-label="Quiet hours start"
            onChange={(e) => setSettings({ quietStart: e.target.value })}
            className="w-full rounded-2xl border-2 border-ink/10 bg-cream px-2 py-2.5 font-bold text-ink"
          />
        </label>
        <label className="block">
          <span className="font-bold text-ink/70 text-xs">🌅 {L(lang, "Hta", "Until", "Jusqu'à")}</span>
          <input
            type="time"
            value={settings.quietEnd}
            aria-label="Quiet hours end"
            onChange={(e) => setSettings({ quietEnd: e.target.value })}
            className="w-full rounded-2xl border-2 border-ink/10 bg-cream px-2 py-2.5 font-bold text-ink"
          />
        </label>
      </div>

      {settings.enabled && nextAt && (
        <p className="font-bold text-sm mt-3">
          ⏭️ {L(lang, "Notification jaya", "Next notification", "Prochaine notification")} :{" "}
          {nextAt.toLocaleString(lang === "english" ? "en-GB" : "fr-FR", { weekday: "short", hour: "2-digit", minute: "2-digit" })}
        </p>
      )}

      <button
        type="button"
        disabled={busy}
        onClick={testNotification}
        className="btn-chunky w-full mt-4 rounded-2xl py-3.5 min-h-[52px] font-black text-white bg-grape disabled:opacity-60"
      >
        🔔 {L(lang, "Jarreb notification daba", "Test a notification now", "Tester une notification maintenant")}
      </button>
      {message && <p className="font-bold text-sm mt-3 whitespace-pre-line break-words" role="status">{message}</p>}

      {(state.notificationLog ?? []).length > 0 && (
        <div className="mt-4">
          <p className="font-black text-sm mb-1.5">🕘 {L(lang, "Akhir notifications", "Recent notifications", "Notifications récentes")}</p>
          <ul className="grid gap-1.5">
            {(state.notificationLog ?? []).slice(0, 5).map((entry) => (
              <li key={entry.id} className="bg-cream/70 rounded-2xl px-3 py-2 text-sm">
                <span className="font-extrabold break-words">{entry.title}</span>
                <span className="block font-semibold text-ink/65 text-xs">
                  {new Date(entry.at).toLocaleString(lang === "english" ? "en-GB" : "fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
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
