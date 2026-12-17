import React, { useEffect, useState } from 'react';
import { ByteCharacter, MayaCharacter } from '../shared/CharacterArt.jsx';

/**
 * Renders the bespoke 1:1 Story illustration (/assets/images/slideN.jpg)
 * with a crisp cosmic-lab Maya & Byte fallback if an asset is unavailable.
 */
export function StorySlideVisual({ slide }) {
  const [imgFailed, setImgFailed] = useState(false);
  const imgPath = `/assets/images/slide${slide.id}.jpg`;

  useEffect(() => {
    setImgFailed(false);
  }, [slide.id]);

  if (!imgFailed) {
    return (
      <img
        src={imgPath}
        alt={slide.title}
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover rounded-3xl hover:scale-[1.03] transition-transform duration-500"
      />
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-between gap-3 bg-gradient-to-br from-[#1f104f] via-[#130836] to-[#0a0422] rounded-3xl p-5">
      <div className="w-full flex items-center justify-between text-[11px] font-mono text-cyan-300/90 border-b border-white/10 pb-2">
        <span>CHAPTER 0{slide.id}</span>
        <span className="text-amber-300 font-bold">{slide.concept}</span>
      </div>
      <div className="flex-1 w-full flex items-center justify-center gap-4">
        <MayaCharacter mood={slide.speaker === 'maya' ? slide.mood : 'happy'} className="w-20 h-20 sm:w-24 sm:h-24" />
        <ByteCharacter mood={slide.speaker === 'byte' ? slide.mood : 'happy'} className="w-20 h-20 sm:w-24 sm:h-24" />
      </div>
      <div className="w-full bg-[#1a0a39]/80 border border-purple-400/35 rounded-xl px-3 py-1.5 text-center text-xs font-display text-purple-100">
        {slide.title}
      </div>
    </div>
  );
}
