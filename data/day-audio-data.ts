/**
 * day audio — the rendered first-person day MP3, stored as base64
 * text chunks so it can ship through text-only snapshot pushes
 * (a binary public/ file cannot). Each chunk file is <500 KB.
 * Only the server route app/day-real-voices.mp3/route.ts imports
 * this — never import it from client code, or the audio would be
 * bundled into the browser JS.
 *
 * Decoded: 4736749 bytes, sha256 175aec7a7011b59290de0ef8469f327853ceb40bf383264ac8a353d1836d3b27
 * Sources/licences: data/day-audio.ts (CC BY-SA 4.0).
 */
import { CHUNK_00 } from "./day-audio-chunks/chunk-00";
import { CHUNK_01 } from "./day-audio-chunks/chunk-01";
import { CHUNK_02 } from "./day-audio-chunks/chunk-02";
import { CHUNK_03 } from "./day-audio-chunks/chunk-03";
import { CHUNK_04 } from "./day-audio-chunks/chunk-04";
import { CHUNK_05 } from "./day-audio-chunks/chunk-05";
import { CHUNK_06 } from "./day-audio-chunks/chunk-06";
import { CHUNK_07 } from "./day-audio-chunks/chunk-07";
import { CHUNK_08 } from "./day-audio-chunks/chunk-08";
import { CHUNK_09 } from "./day-audio-chunks/chunk-09";
import { CHUNK_10 } from "./day-audio-chunks/chunk-10";
import { CHUNK_11 } from "./day-audio-chunks/chunk-11";
import { CHUNK_12 } from "./day-audio-chunks/chunk-12";
import { CHUNK_13 } from "./day-audio-chunks/chunk-13";
import { CHUNK_14 } from "./day-audio-chunks/chunk-14";
import { CHUNK_15 } from "./day-audio-chunks/chunk-15";
import { CHUNK_16 } from "./day-audio-chunks/chunk-16";

export const DAY_AUDIO_B64_CHUNKS: string[] = [CHUNK_00, CHUNK_01, CHUNK_02, CHUNK_03, CHUNK_04, CHUNK_05, CHUNK_06, CHUNK_07, CHUNK_08, CHUNK_09, CHUNK_10, CHUNK_11, CHUNK_12, CHUNK_13, CHUNK_14, CHUNK_15, CHUNK_16];
export const DAY_AUDIO_SHA256 = "175aec7a7011b59290de0ef8469f327853ceb40bf383264ac8a353d1836d3b27";
