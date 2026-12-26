/**
 * story audio — the rendered real-voice MP3, stored as base64
 * text chunks so it can ship through text-only snapshot pushes
 * (a binary public/ file cannot). Each chunk file is <500 KB.
 * Only the server route app/story-real-voices.mp3/route.ts imports
 * this — never import it from client code, or the audio would be
 * bundled into the browser JS.
 *
 * Decoded: 4565094 bytes, sha256 2e57ed789c4527e6f680be51bc5391eb0501e15c20e1fe2567100113d28d6e52
 * Sources/licences: data/story-audio.ts (CC BY-SA 4.0).
 */
import { CHUNK_00 } from "./story-audio-chunks/chunk-00";
import { CHUNK_01 } from "./story-audio-chunks/chunk-01";
import { CHUNK_02 } from "./story-audio-chunks/chunk-02";
import { CHUNK_03 } from "./story-audio-chunks/chunk-03";
import { CHUNK_04 } from "./story-audio-chunks/chunk-04";
import { CHUNK_05 } from "./story-audio-chunks/chunk-05";
import { CHUNK_06 } from "./story-audio-chunks/chunk-06";
import { CHUNK_07 } from "./story-audio-chunks/chunk-07";
import { CHUNK_08 } from "./story-audio-chunks/chunk-08";
import { CHUNK_09 } from "./story-audio-chunks/chunk-09";
import { CHUNK_10 } from "./story-audio-chunks/chunk-10";
import { CHUNK_11 } from "./story-audio-chunks/chunk-11";
import { CHUNK_12 } from "./story-audio-chunks/chunk-12";
import { CHUNK_13 } from "./story-audio-chunks/chunk-13";
import { CHUNK_14 } from "./story-audio-chunks/chunk-14";
import { CHUNK_15 } from "./story-audio-chunks/chunk-15";

export const STORY_AUDIO_B64_CHUNKS: string[] = [CHUNK_00, CHUNK_01, CHUNK_02, CHUNK_03, CHUNK_04, CHUNK_05, CHUNK_06, CHUNK_07, CHUNK_08, CHUNK_09, CHUNK_10, CHUNK_11, CHUNK_12, CHUNK_13, CHUNK_14, CHUNK_15];

export const STORY_AUDIO_SHA256 =
  "2e57ed789c4527e6f680be51bc5391eb0501e15c20e1fe2567100113d28d6e52";
