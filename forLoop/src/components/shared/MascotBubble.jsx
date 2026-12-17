import React from 'react';
import { ByteCharacter, MayaCharacter } from './CharacterArt.jsx';

export function MascotBubble({ speaker = 'byte', text, size = 'md', mood = 'happy' }) {
  const avatarSizes = size === 'lg' ? 'w-12 h-12 sm:w-14 sm:h-14' : 'w-10 h-10 sm:w-11 sm:h-11';

  return (
    <div className="flex items-center gap-3 w-full">
      <div
        className={`${avatarSizes} rounded-full ${
          speaker === 'maya'
            ? 'bg-purple-500/30 border-2 border-purple-300 shadow-[0_0_16px_rgba(192,132,252,0.55)]'
            : 'bg-amber-400/20 border-2 border-amber-300 shadow-[0_0_18px_rgba(250,204,21,0.55)]'
        } flex items-center justify-center p-0.5 shrink-0 overflow-hidden`}
      >
        {speaker === 'maya' ? (
          <MayaCharacter mood={mood} className="w-full h-full" />
        ) : (
          <ByteCharacter mood={mood} className="w-full h-full" animate={false} />
        )}
      </div>
      <div className="bg-[#23164e] border border-purple-400/40 text-slate-100 rounded-2xl px-4 sm:px-5 py-2.5 sm:py-3 font-body font-800 text-[15px] sm:text-base shadow-lg flex-1 text-left leading-snug">
        {text}
      </div>
    </div>
  );
}
