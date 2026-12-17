import React from 'react';
import { Volume2 } from 'lucide-react';

export function QuestionReplayButton({
  onReplay,
  muted,
  label = 'Listen',
  ariaLabel,
  compact = false,
}) {
  const titleText = ariaLabel || (muted ? 'Unmute sound in top bar to listen' : 'Listen to audio');
  const sizeClasses = compact
    ? 'w-8 h-8 bg-white/10 hover:bg-white/20 disabled:opacity-35'
    : 'gap-1.5 min-h-[38px] px-3 py-1.5 bg-[#2a1760]/90 hover:bg-[#3b2085] border border-purple-400/45 text-purple-100 hover:text-white text-[13.5px] sm:text-sm font-display disabled:opacity-40';

  return (
    <button
      type="button"
      disabled={muted}
      onClick={onReplay}
      title={titleText}
      aria-label={ariaLabel || titleText}
      className={`inline-flex items-center justify-center rounded-full transition cursor-pointer disabled:cursor-not-allowed shrink-0 ${sizeClasses}`}
    >
      <Volume2 className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-amber-300`} />
      {label ? <span>{label}</span> : null}
    </button>
  );
}
