"use client";

/**
 * Own-voice recorder for speaking-only flows.
 * Record -> listen back -> delete / redo. The recording is a local
 * object URL only: never uploaded, never stored, no speech
 * recognition, no AI voice. Mic permission failure is honest and
 * never blocks progress — saying it aloud without recording counts.
 */
import { useEffect, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { pick as L } from "../lib/i18n";
import { haptic } from "../lib/soul";
import { Btn } from "./ui";

export function VoiceRecorder({ lang, onRecorded, resetKey, bare = false }: {
  lang: HelpLang;
  onRecorded?: (seconds: number) => void;
  /** Change to clear the recording (new line/question). */
  resetKey?: string | number;
  /** One big record button + listen back, no explanation text. */
  bare?: boolean;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [recording, setRecording] = useState(false);
  const [micError, setMicError] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startedRef = useRef(0);

  const clear = () => {
    if (url) URL.revokeObjectURL(url);
    setUrl(null);
    setSeconds(0);
  };

  useEffect(() => { clear(); setMicError(false); }, [resetKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    if (url) URL.revokeObjectURL(url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = async () => {
    setMicError(false);
    clear();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
        const secs = Math.max(1, Math.round((Date.now() - startedRef.current) / 1000));
        setUrl(URL.createObjectURL(blob));
        setSeconds(secs);
        setRecording(false);
        onRecorded?.(secs);
      };
      recorderRef.current = rec;
      startedRef.current = Date.now();
      rec.start();
      setRecording(true);
      haptic(12);
    } catch {
      setMicError(true);
    }
  };

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {!recording && (
          <Btn variant="primary" className={bare ? "min-h-[64px] w-full text-lg" : "min-h-[52px]"} onClick={start}>
            <span aria-hidden>{bare ? "● " : ""}</span>
            {url
              ? L(lang, "عاود سجل صوتي", "Record again", "Réenregistrer")
              : bare
                ? L(lang, "سجل صوتك بوحدك", "Record yourself alone", "Enregistre-toi seul")
                : L(lang, "سجل صوتي", "Record my voice", "Enregistrer ma voix")}
          </Btn>
        )}
        {recording && (
          <Btn variant="primary" className={bare ? "min-h-[64px] w-full text-lg anim-pulse" : "min-h-[52px]"} onClick={() => recorderRef.current?.stop()}>
            <span aria-hidden>■ </span>
            {L(lang, "وقف التسجيل", "Stop recording", "Arrêter")}
          </Btn>
        )}
        {url && !recording && (
          <>
            {/* own voice, local object URL only — never uploaded */}
            <audio src={url} controls preload="metadata" className="w-full max-w-full min-w-0" />
            <span className="font-semibold text-muted">{seconds}s</span>
            <Btn variant="secondary" onClick={clear}>
              {L(lang, "مسح التسجيل", "Delete recording", "Supprimer")}
            </Btn>
          </>
        )}
      </div>
      {micError && (
        <p dir="auto" className="font-semibold text-bad break-words">
          {L(lang,
            "ما قدرناش نفتحو الميكرو، يمكن الإذن مسدود. قولها بصوت عالي بلا تسجيل وكمل، التقدم ديالك ما غاديش يوقف",
            "Microphone unavailable or permission denied. Say it aloud without recording and continue — your progress will not block.",
            "Micro indisponible. Dis-la à voix haute sans enregistrer et continue.")}
        </p>
      )}
      {!bare && (
        <p dir="auto" className="text-sm font-semibold text-muted break-words">
          {L(lang,
            "بلا كتابة وبلا تعرف على الصوت: التسجيل كيبقى غير في هاد الجهاز، ما كيتصيفط وما كيتخزن حتى في بلاصة أخرى",
            "No writing, no speech recognition: the recording stays only on this device, never sent or stored elsewhere.",
            "Sans écriture ni reconnaissance vocale : l'enregistrement reste sur cet appareil.")}
        </p>
      )}
    </div>
  );
}
