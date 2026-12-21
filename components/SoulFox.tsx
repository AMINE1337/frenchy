"use client";
/** نونو the fox — animated SVG companion, mood states, never emoji-only. */
import type { CompanionMood } from "../lib/soul";

export function SoulFox({ mood = "idle", size = 72 }: { mood?: CompanionMood; size?: number }) {
  const closed = mood === "sleepy" || mood === "celebrating" || mood === "happy" || mood === "proud";
  return (
    <svg
      width={size} height={size} viewBox="0 0 120 120" role="img"
      aria-label={mood} className={`soul-fox soul-fox-${mood} shrink-0`}
    >
      <g className="soul-fox-body">
        {/* ears */}
        <path d="M28 44 L22 12 L52 30 Z" fill="#E86A17" />
        <path d="M92 44 L98 12 L68 30 Z" fill="#E86A17" />
        <path d="M31 38 L28 20 L45 31 Z" fill="#7C2D12" />
        <path d="M89 38 L92 20 L75 31 Z" fill="#7C2D12" />
        {/* head */}
        <ellipse cx="60" cy="64" rx="38" ry="34" fill="#F97316" />
        {/* cheeks / muzzle */}
        <path d="M24 66 Q34 98 60 100 Q86 98 96 66 Q82 82 60 82 Q38 82 24 66 Z" fill="#FFF7ED" />
        <ellipse cx="60" cy="84" rx="7" ry="5" fill="#431407" />
        {/* mouth by mood */}
        {mood === "celebrating" || mood === "happy" ? (
          <path d="M50 92 Q60 100 70 92" stroke="#431407" strokeWidth="3" fill="none" strokeLinecap="round" />
        ) : mood === "thinking" ? (
          <path d="M54 94 Q60 91 66 94" stroke="#431407" strokeWidth="3" fill="none" strokeLinecap="round" />
        ) : mood === "sleepy" ? (
          <ellipse cx="60" cy="94" rx="4" ry="5" fill="#431407" opacity=".7" />
        ) : (
          <path d="M53 92 Q60 97 67 92" stroke="#431407" strokeWidth="3" fill="none" strokeLinecap="round" />
        )}
        {/* eyes */}
        {closed ? (
          <>
            <path d="M36 60 Q43 54 50 60" stroke="#431407" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M70 60 Q77 54 84 60" stroke="#431407" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <g className="soul-fox-eyes">
            <circle cx="43" cy="59" r="4.5" fill="#431407" />
            <circle cx="77" cy="59" r="4.5" fill="#431407" />
            <circle cx="44.5" cy="57.5" r="1.5" fill="#FFF7ED" />
            <circle cx="78.5" cy="57.5" r="1.5" fill="#FFF7ED" />
          </g>
        )}
        {/* brows: proud up, thinking one up */}
        {mood === "proud" && (
          <>
            <path d="M35 49 Q43 45 51 49" stroke="#7C2D12" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M69 49 Q77 45 85 49" stroke="#7C2D12" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        )}
        {mood === "thinking" && (
          <path d="M69 47 Q77 43 85 47" stroke="#7C2D12" strokeWidth="3" fill="none" strokeLinecap="round" />
        )}
        {/* blush */}
        <circle cx="33" cy="72" r="5" fill="#FB923C" opacity=".65" />
        <circle cx="87" cy="72" r="5" fill="#FB923C" opacity=".65" />
        {mood === "sleepy" && (
          <text x="94" y="34" fontSize="15" fill="rgb(var(--muted))" className="soul-zzz">z</text>
        )}
        {mood === "thinking" && (
          <g fill="rgb(var(--muted))" className="soul-think-dots">
            <circle cx="96" cy="30" r="3" /><circle cx="104" cy="22" r="4" /><circle cx="112" cy="13" r="5" />
          </g>
        )}
        {mood === "celebrating" && (
          <g className="soul-sparkles" fill="#D97706">
            <path d="M14 30 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" />
            <path d="M102 48 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" />
          </g>
        )}
      </g>
    </svg>
  );
}

