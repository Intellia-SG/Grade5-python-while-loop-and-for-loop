import React from 'react';

/**
 * Consistent Byte Robot SVG character matching Intellia360's purple-and-gold robot.
 */
export function ByteCharacter({ mood = 'happy', className = 'w-14 h-14', animate = true }) {
  const eyeColor = mood === 'dizzy' ? '#fb7185' : mood === 'excited' ? '#facc15' : '#38bdf8';
  return (
    <svg
      viewBox="0 0 120 120"
      className={`${className} ${animate ? 'animate-bot-bob' : ''} shrink-0`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="byteBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9333ea" />
          <stop offset="100%" stopColor="#4c1d95" />
        </linearGradient>
        <linearGradient id="byteGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>
      </defs>

      {/* Antennae */}
      <line x1="42" y1="26" x2="36" y2="10" stroke="url(#byteGold)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="35" cy="9" r="5" fill="#facc15" />
      <line x1="78" y1="26" x2="84" y2="10" stroke="url(#byteGold)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="85" cy="9" r="5" fill="#facc15" />

      {/* Ear cups */}
      <rect x="10" y="46" width="12" height="28" rx="6" fill="url(#byteGold)" />
      <rect x="98" y="46" width="12" height="28" rx="6" fill="url(#byteGold)" />

      {/* Head shell */}
      <rect x="20" y="24" width="80" height="70" rx="28" fill="url(#byteBody)" stroke="url(#byteGold)" strokeWidth="4" />
      <path d="M40 26 Q60 18 80 26" fill="url(#byteGold)" opacity="0.9" />

      {/* Visor screen */}
      <rect x="29" y="37" width="62" height="42" rx="16" fill="#0b072d" stroke="#a855f7" strokeWidth="2.5" />

      {/* Eyes & mouth */}
      {mood === 'dizzy' ? (
        <>
          <text x="43" y="59" textAnchor="middle" fill={eyeColor} fontSize="14" fontWeight="900">@</text>
          <text x="77" y="59" textAnchor="middle" fill={eyeColor} fontSize="14" fontWeight="900">@</text>
          <path d="M48 69 Q54 65 60 69 Q66 73 72 69" fill="none" stroke={eyeColor} strokeWidth="3" strokeLinecap="round" />
        </>
      ) : mood === 'curious' ? (
        <>
          <ellipse cx="45" cy="54" rx="6.5" ry="8" fill={eyeColor} />
          <ellipse cx="75" cy="52" rx="7.5" ry="9" fill={eyeColor} />
          <circle cx="60" cy="69" r="4" fill="none" stroke={eyeColor} strokeWidth="2.5" />
        </>
      ) : (
        <>
          <rect x="39" y="46" width="12" height="14" rx="6" fill={eyeColor} />
          <rect x="69" y="46" width="12" height="14" rx="6" fill={eyeColor} />
          <path
            d={mood === 'excited' ? 'M47 65 Q60 77 73 65' : 'M49 66 Q60 73 71 66'}
            fill="none"
            stroke={eyeColor}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Chest plate hint */}
      <rect x="38" y="96" width="44" height="16" rx="8" fill="url(#byteBody)" stroke="url(#byteGold)" strokeWidth="3" />
      <circle cx="60" cy="104" r="3.5" fill="#38bdf8" />
    </svg>
  );
}

/**
 * Consistent Maya SVG character (purple cap with gold star, pigtails, purple vest).
 */
export function MayaCharacter({ mood = 'happy', className = 'w-14 h-14' }) {
  return (
    <svg viewBox="0 0 120 120" className={`${className} shrink-0`} aria-hidden="true">
      {/* Pigtails */}
      <ellipse cx="22" cy="66" rx="11" ry="15" fill="#451a03" />
      <ellipse cx="98" cy="66" rx="11" ry="15" fill="#451a03" />
      <circle cx="29" cy="54" r="4" fill="#facc15" />
      <circle cx="91" cy="54" r="4" fill="#facc15" />

      {/* Shoulders / vest */}
      <path d="M28 114 C28 94 42 88 60 88 C78 88 92 94 92 114 Z" fill="#7c3aed" stroke="#c084fc" strokeWidth="2.5" />
      <path d="M47 89 L60 112 L73 89 Z" fill="#ddd6fe" />

      {/* Face */}
      <circle cx="60" cy="58" r="27" fill="#f5c6a5" />
      {/* Rosy cheeks */}
      <circle cx="42" cy="64" r="4" fill="#fb7185" opacity="0.35" />
      <circle cx="78" cy="64" r="4" fill="#fb7185" opacity="0.35" />

      {/* Eyes */}
      <circle cx="49" cy="57" r="4.5" fill="#1e1b4b" />
      <circle cx="71" cy="57" r="4.5" fill="#1e1b4b" />
      <circle cx="50.5" cy="55.5" r="1.5" fill="#ffffff" />
      <circle cx="72.5" cy="55.5" r="1.5" fill="#ffffff" />

      {/* Smile */}
      <path
        d={mood === 'thinking' ? 'M53 71 Q60 69 67 71' : 'M50 68 Q60 77 70 68'}
        fill="none"
        stroke="#7c2d12"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Bangs */}
      <path d="M34 50 Q46 36 60 44 Q74 36 86 50 Q72 30 60 32 Q48 30 34 50 Z" fill="#451a03" />

      {/* Purple Cap + Gold Star Pin */}
      <path d="M29 44 C29 22 91 22 91 44 Z" fill="#6d28d9" stroke="#a78bfa" strokeWidth="2.5" />
      <path d="M26 44 Q60 36 96 46 Q60 48 26 44 Z" fill="#4c1d95" />
      <polygon
        points="47,30 49,34 53,34 50,37 51,41 47,38.5 43,41 44,37 41,34 45,34"
        fill="#facc15"
      />
    </svg>
  );
}

export const CUPCAKE_PALETTES = [
  { frosting: '#f472b6', wrapper: '#7c3aed', cherry: '#fb7185' },
  { frosting: '#38bdf8', wrapper: '#6d28d9', cherry: '#facc15' },
  { frosting: '#facc15', wrapper: '#9333ea', cherry: '#f43f5e' },
  { frosting: '#4ade80', wrapper: '#5b21b6', cherry: '#fb7185' },
  { frosting: '#c084fc', wrapper: '#4c1d95', cherry: '#facc15' },
];

/**
 * Shared colourful cupcake illustration with frosting, sprinkles, and wrapper.
 */
export function CupcakeIcon({ paletteIndex = 0, collected = true, className = 'w-8 h-8' }) {
  const palette = CUPCAKE_PALETTES[paletteIndex % CUPCAKE_PALETTES.length];
  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} transition-all duration-300 ${
        collected ? 'opacity-100 scale-100' : 'opacity-35 scale-90'
      }`}
      aria-hidden="true"
    >
      <circle cx="32" cy="11" r="4.5" fill={palette.cherry} />
      <path
        d="M14 33 C12 24 20 18 27 18 C28 14 36 14 37 18 C44 18 52 24 50 33 C46 37 18 37 14 33 Z"
        fill={palette.frosting}
        stroke="#ffffff"
        strokeWidth="1.5"
        strokeOpacity="0.65"
      />
      <path
        d="M12 34 Q18 29 24 34 Q32 29 40 34 Q46 29 52 34 Q49 39 32 39 Q15 39 12 34 Z"
        fill={palette.frosting}
      />
      <rect x="22" y="23" width="4" height="2" rx="1" transform="rotate(-20 22 23)" fill="#fef08a" />
      <rect x="33" y="21" width="4" height="2" rx="1" transform="rotate(25 33 21)" fill="#ffffff" />
      <rect x="40" y="26" width="4" height="2" rx="1" transform="rotate(-15 40 26)" fill="#bae6fd" />
      <rect x="26" y="29" width="4" height="2" rx="1" transform="rotate(15 26 29)" fill="#fbcfe8" />
      <path
        d="M16 37 L48 37 L43 56 C42.5 58 41 59 39 59 L25 59 C23 59 21.5 58 21 56 Z"
        fill={palette.wrapper}
        stroke="#ddd6fe"
        strokeWidth="1.8"
      />
      <line x1="25" y1="38" x2="27" y2="58" stroke="#c4b5fd" strokeWidth="1.5" strokeOpacity="0.55" />
      <line x1="32" y1="38" x2="32" y2="58" stroke="#c4b5fd" strokeWidth="1.5" strokeOpacity="0.55" />
      <line x1="39" y1="38" x2="37" y2="58" stroke="#c4b5fd" strokeWidth="1.5" strokeOpacity="0.55" />
    </svg>
  );
}
