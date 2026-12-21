"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getFirebase, isAdminEmail, isFirebaseConfigured } from "./firebase";
import { mergeProgressStates, progressFingerprint } from "./sync-merge";
import { currentLevel } from "./level";
import type { ProgressState } from "./storage";

export type SyncStatus =
  | "unconfigured" // no Firebase env vars: fully local app
  | "signed-out"
  | "loading"
  | "saving"
  | "saved"
  | "offline"
  | "error"
  | "disabled"; // admin disabled this account (app data kept, sync blocked)

export interface CloudUser {
  uid: string;
  name: string | null;
  email: string | null;
}

export interface CloudSync {
  configured: boolean;
  user: CloudUser | null;
  /** signed-in email is on the admin allowlist (UI gate; rules are the real guard) */
  isAdmin: boolean;
  /** admin disabled this account: show blocked screen, do not sync */
  disabled: boolean;
  status: SyncStatus;
  error: string | null;
  signInGoogle: () => Promise<void>;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
}

function deviceId(): string {
  try {
    let id = window.localStorage.getItem("frenchy-device-id");
    if (!id) {
      id = `dev-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
      window.localStorage.setItem("frenchy-device-id", id);
    }
    return id;
  } catch {
    return "dev-unknown";
  }
}

/**
 * Auth + Firestore sync for progress.
 * - Unconfigured or signed out: nothing leaves the device.
 * - On sign-in: local + cloud are merged (never lose), then saved.
 * - Changes save debounced; other devices stream in via onSnapshot and merge.
 * - Offline: Firestore persistence queues writes; status shows بلا انترنت.
 */
export function useCloudSync(
  state: ProgressState,
  ready: boolean,
  applyMerged: (merged: ProgressState) => void,
): CloudSync {
  const configured = isFirebaseConfigured();
  const [user, setUser] = useState<CloudUser | null>(null);
  const [disabled, setDisabled] = useState(false);
  const disabledRef = useRef(false);
  const [status, setStatus] = useState<SyncStatus>(configured ? "loading" : "unconfigured");
  const [error, setError] = useState<string | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const applyRef = useRef(applyMerged);
  applyRef.current = applyMerged;
  const userRef = useRef<CloudUser | null>(null);
  const lastSyncedRef = useRef<string>(""); // fingerprint last written/read
  const lastRemoteUpdatedAtRef = useRef(0);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hydratedForUid = useRef<string | null>(null);

  const saveNow = useCallback(async (snapshot: ProgressState) => {
    const u = userRef.current;
    if (!u || disabledRef.current) return;
    const fingerprint = progressFingerprint(snapshot);
    if (fingerprint === lastSyncedRef.current) {
      setStatus((s) => (s === "saving" ? "saved" : s));
      return;
    }
    const services = await getFirebase();
    if (!services || userRef.current?.uid !== u.uid) return;
    const { doc, setDoc, serverTimestamp } = await import("firebase/firestore");
    const updatedAt = Math.max(Date.now(), lastRemoteUpdatedAtRef.current + 1);
    lastSyncedRef.current = fingerprint;
    lastRemoteUpdatedAtRef.current = updatedAt;
    setStatus(typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "saving");
    try {
      await setDoc(doc(services.db, "users", u.uid, "state", "progress"), {
        progressJson: fingerprint,
        xp: snapshot.xp,
        level: currentLevel(snapshot),
        updatedAt,
        device: deviceId(),
        serverUpdatedAt: serverTimestamp(),
      });
      await setDoc(
        doc(services.db, "users", u.uid),
        {
          name: u.name ?? "",
          email: u.email ?? "",
          level: currentLevel(snapshot),
          xp: snapshot.xp,
          streakCount: snapshot.streakCount,
          streakLastDay: snapshot.streakLastDay ?? "",
          goal: snapshot.profile?.goals?.[0] ?? "",
          customName: snapshot.customName ?? "",
          path: snapshot.profile?.path ?? "",
          lastSeen: serverTimestamp(),
        },
        { merge: true },
      );
      setStatus(typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "saved");
      setError(null);
    } catch (e) {
      // Firestore offline queue will retry; only surface real errors.
      if (typeof navigator !== "undefined" && !navigator.onLine) setStatus("offline");
      else {
        setStatus("error");
        setError(e instanceof Error ? e.message : "sync-error");
      }
    }
  }, []);

  const scheduleSave = useCallback(
    (snapshot: ProgressState) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => void saveNow(snapshot), 1500);
    },
    [saveNow],
  );

  // Auth state + initial merge + realtime listener.
  useEffect(() => {
    if (!configured || !ready) return;
    let cancelled = false;
    let unsubAuth: (() => void) | undefined;
    let unsubDoc: (() => void) | undefined;
    let unsubProfile: (() => void) | undefined;
    (async () => {
      const services = await getFirebase();
      if (!services || cancelled) { if (!cancelled) setStatus("error"); return; }
      const { onAuthStateChanged } = await import("firebase/auth");
      const { doc, getDoc, setDoc, onSnapshot, serverTimestamp } = await import("firebase/firestore");
      unsubAuth = onAuthStateChanged(services.auth, async (fbUser) => {
        unsubDoc?.();
        unsubDoc = undefined;
        unsubProfile?.();
        unsubProfile = undefined;
        if (!fbUser) {
          userRef.current = null;
          hydratedForUid.current = null;
          lastSyncedRef.current = "";
          disabledRef.current = false;
          setDisabled(false);
          setUser(null);
          setStatus("signed-out");
          return;
        }
        const cloudUser: CloudUser = {
          uid: fbUser.uid,
          name: fbUser.displayName ?? null,
          email: fbUser.email ?? null,
        };
        userRef.current = cloudUser;
        setUser(cloudUser);
        setStatus("loading");
        try {
          const profileRef = doc(services.db, "users", fbUser.uid);
          const progressRef = doc(services.db, "users", fbUser.uid, "state", "progress");
          const [profileSnap, progressSnap] = await Promise.all([getDoc(profileRef), getDoc(progressRef)]);
          if (cancelled || userRef.current?.uid !== fbUser.uid) return;
          // Admin-disabled account (admins themselves are never blocked):
          // keep data, block sync + app behind a calm screen. A profile
          // listener lifts the block live when the admin re-enables.
          const isDisabledNow = () =>
            profileSnap.exists() &&
            (profileSnap.data() as { disabled?: unknown }).disabled === true &&
            !isAdminEmail(cloudUser.email);
          unsubProfile = onSnapshot(profileRef, (snap) => {
            if (cancelled || userRef.current?.uid !== fbUser.uid) return;
            const d = snap.exists() ? (snap.data() as { disabled?: unknown }) : null;
            const nowDisabled = d?.disabled === true && !isAdminEmail(cloudUser.email);
            if (nowDisabled !== disabledRef.current) {
              disabledRef.current = nowDisabled;
              setDisabled(nowDisabled);
              if (nowDisabled) setStatus("disabled");
              else if (hydratedForUid.current === fbUser.uid) setStatus("saved");
              // enabled after being blocked at sign-in: reload once so the
              // normal hydrate/merge path runs cleanly
              else if (typeof window !== "undefined") window.location.reload();
            }
          }, () => { /* profile listener is a bonus */ });
          if (isDisabledNow()) {
            disabledRef.current = true;
            setDisabled(true);
            setStatus("disabled");
            return;
          }
          disabledRef.current = false;
          setDisabled(false);
          if (!profileSnap.exists()) {
            await setDoc(profileRef, {
              name: cloudUser.name ?? "",
              email: cloudUser.email ?? "",
              createdAt: serverTimestamp(),
              lastSeen: serverTimestamp(),
              level: currentLevel(stateRef.current),
            });
          }
          let merged = stateRef.current;
          const data = progressSnap.exists() ? progressSnap.data() : null;
          if (data && typeof data.progressJson === "string") {
            lastRemoteUpdatedAtRef.current = typeof data.updatedAt === "number" ? data.updatedAt : 0;
            try { merged = mergeProgressStates(stateRef.current, JSON.parse(data.progressJson)); } catch { /* keep local */ }
          }
          hydratedForUid.current = fbUser.uid;
          if (progressFingerprint(merged) !== progressFingerprint(stateRef.current)) {
            applyRef.current(merged);
          }
          lastSyncedRef.current = ""; // force write of the merged state
          await saveNow(merged);
          // Realtime: another device writes -> merge in (never lose).
          unsubDoc = onSnapshot(
            progressRef,
            (snap) => {
              if (cancelled || userRef.current?.uid !== fbUser.uid) return;
              const d = snap.data();
              if (!d || typeof d.progressJson !== "string") return;
              if (d.device === deviceId()) return; // our own write
              const remoteUpdatedAt = typeof d.updatedAt === "number" ? d.updatedAt : 0;
              if (remoteUpdatedAt < lastRemoteUpdatedAtRef.current) return; // stale
              lastRemoteUpdatedAtRef.current = remoteUpdatedAt;
              if (snap.metadata.hasPendingWrites) return;
              let remote: unknown;
              try { remote = JSON.parse(d.progressJson); } catch { return; }
              const mergedRemote = mergeProgressStates(stateRef.current, remote);
              if (progressFingerprint(mergedRemote) !== progressFingerprint(stateRef.current)) {
                applyRef.current(mergedRemote);
              }
              if (progressFingerprint(mergedRemote) !== d.progressJson) scheduleSave(mergedRemote);
              else lastSyncedRef.current = d.progressJson;
              setStatus(snap.metadata.fromCache && !navigator.onLine ? "offline" : "saved");
            },
            () => setStatus(typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error"),
          );
        } catch (e) {
          if (cancelled) return;
          setStatus(typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error");
          setError(e instanceof Error ? e.message : "sync-error");
        }
      });
    })();
    return () => {
      cancelled = true;
      unsubAuth?.();
      unsubDoc?.();
      unsubProfile?.();
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [configured, ready, saveNow, scheduleSave]);

  // Debounced save on every progress change while signed in.
  useEffect(() => {
    if (!configured || !ready || !user || disabled) return;
    if (hydratedForUid.current !== user.uid) return;
    if (progressFingerprint(state) === lastSyncedRef.current) return;
    setStatus(typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "saving");
    scheduleSave(state);
  }, [state, configured, ready, user, disabled, scheduleSave]);

  // Online/offline status.
  useEffect(() => {
    if (!configured) return;
    const onOffline = () => { if (userRef.current) setStatus("offline"); };
    const onOnline = () => { if (userRef.current) void saveNow(stateRef.current); };
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, [configured, saveNow]);

  const wrap = useCallback(async (fn: () => Promise<void>) => {
    setError(null);
    try { await fn(); } catch (e) {
      const code = (e as { code?: string })?.code ?? "";
      if (code.includes("popup-closed") || code.includes("cancelled-popup")) return;
      setError(code || (e instanceof Error ? e.message : "auth-error"));
      throw e;
    }
  }, []);

  const signInGoogle = useCallback(() => wrap(async () => {
    const services = await getFirebase();
    if (!services) throw new Error("not-configured");
    const { GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
    await signInWithPopup(services.auth, new GoogleAuthProvider());
  }), [wrap]);

  const signInEmail = useCallback((email: string, password: string) => wrap(async () => {
    const services = await getFirebase();
    if (!services) throw new Error("not-configured");
    const { signInWithEmailAndPassword } = await import("firebase/auth");
    await signInWithEmailAndPassword(services.auth, email.trim(), password);
  }), [wrap]);

  const signUpEmail = useCallback((email: string, password: string) => wrap(async () => {
    const services = await getFirebase();
    if (!services) throw new Error("not-configured");
    const { createUserWithEmailAndPassword } = await import("firebase/auth");
    await createUserWithEmailAndPassword(services.auth, email.trim(), password);
  }), [wrap]);

  const signOutUser = useCallback(async () => {
    // Flush pending progress before signing out.
    if (saveTimer.current) clearTimeout(saveTimer.current);
    await saveNow(stateRef.current).catch(() => {});
    const services = await getFirebase();
    if (!services) return;
    const { signOut } = await import("firebase/auth");
    await signOut(services.auth);
  }, [saveNow]);

  return {
    configured, user, status, error, disabled,
    isAdmin: isAdminEmail(user?.email),
    signInGoogle, signInEmail, signUpEmail, signOutUser,
  };
}
