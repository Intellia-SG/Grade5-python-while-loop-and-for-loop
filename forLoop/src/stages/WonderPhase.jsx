import React, { useEffect, useState } from 'react';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { MayaCharacter } from '../components/shared/CharacterArt.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import {
  Level1CollectFiveCupcakes,
  Level2AutoFixedOrder,
  Level3PackFlavorBox,
  Level4PredictTurns,
  Level5WhyForLoop,
  Level6ForVsWhile,
} from '../components/wonder/WonderChapters.jsx';
import { WONDER_DISCOVERIES } from '../data/storyData.js';
import { narrate, playChime, stopNarration } from '../audio.js';

export function WonderPhase({ muted, discoveries: propDiscoveries, onDiscover, onNext }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [localDiscoveries, setLocalDiscoveries] = useState({});

  const completedMap = propDiscoveries || localDiscoveries;
  const current = WONDER_DISCOVERIES[stepIdx];
  const isCompleted = Boolean(completedMap[current.id]);
  const completedCount = WONDER_DISCOVERIES.filter((d) => Boolean(completedMap[d.id])).length;
  const allCompleted = completedCount === WONDER_DISCOVERIES.length;

  useEffect(() => {
    narrate({ text: current.mayaIntro, style: 'encouragement' }, !muted);
    return () => stopNarration();
  }, [current.id, current.mayaIntro, muted]);

  const markLevelDone = () => {
    if (completedMap[current.id]) return;
    if (onDiscover) {
      onDiscover(current.id);
    } else {
      setLocalDiscoveries((prev) => ({ ...prev, [current.id]: true }));
    }
    if (!muted) {
      narrate({ text: current.reveal, style: 'celebration' }, true);
    }
  };

  const handleGoLevel = (nextIdx) => {
    if (nextIdx === stepIdx) return;
    playChime('step');
    setStepIdx(nextIdx);
  };

  return (
    <PhaseShell>
      <div className="w-full max-w-4xl glass-card !p-4 sm:!p-6 items-center text-center fade-in-up z-20 my-auto gap-4 relative overflow-hidden">
        {/* TOP: Level Title + 4-Level Stepper */}
        <div className="w-full flex flex-col gap-2 relative z-10">
          <div className="phase-band phase-band--wonder !mb-0.5" />

          <div className="w-full flex flex-wrap items-center justify-between gap-2">
            <div className="text-left">
              <span className="text-xs font-mono text-amber-300 uppercase tracking-wider block">
                {current.levelLabel}
              </span>
              <h2 className="text-section-heading sm:text-[26px] text-purple-100 leading-tight">
                {current.title}
              </h2>
            </div>

            <nav className="flex flex-wrap items-center gap-1.5" aria-label="Bakery mission levels">
              {WONDER_DISCOVERIES.map((lvl, idx) => {
                const done = Boolean(completedMap[lvl.id]);
                const active = idx === stepIdx;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => handleGoLevel(idx)}
                    aria-current={active ? 'step' : undefined}
                    aria-label={`Level ${idx + 1}: ${lvl.title}`}
                    className={`min-w-[36px] h-9 px-2.5 rounded-full font-display text-xs transition cursor-pointer border flex items-center justify-center ${
                      active
                        ? 'bg-purple-500 text-white border-white shadow-[0_0_12px_rgba(192,132,252,0.75)] scale-105'
                        : done
                          ? 'bg-emerald-900/80 text-emerald-200 border-emerald-400/60'
                          : 'bg-[#1a0a39] text-slate-300 border-purple-400/35 hover:border-amber-300'
                    }`}
                  >
                    {done && !active ? '✓' : `L${idx + 1}`}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Short Introduction from Maya */}
        <div className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#1a0a39]/85 border border-purple-400/30 text-left relative z-10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-purple-500/25 border border-purple-300/60 overflow-hidden shrink-0">
              <MayaCharacter mood="happy" className="w-full h-full" />
            </div>
            <p className="text-sm sm:text-[15px] font-extrabold text-slate-100 leading-snug">
              <span className="text-amber-300">Maya: </span>
              {current.mayaIntro}
            </p>
          </div>
          <QuestionReplayButton
            muted={muted}
            label="Listen"
            onReplay={() => narrate({ text: current.mayaIntro, style: 'encouragement' }, true)}
          />
        </div>

        {/* Interactive Bakery Stage */}
        <div className="w-full relative z-10">
          {stepIdx === 0 && (
            <Level1CollectFiveCupcakes isCompleted={isCompleted} onComplete={markLevelDone} />
          )}
          {stepIdx === 1 && (
            <Level2AutoFixedOrder isCompleted={isCompleted} onComplete={markLevelDone} />
          )}
          {stepIdx === 2 && (
            <Level3PackFlavorBox isCompleted={isCompleted} onComplete={markLevelDone} />
          )}
          {stepIdx === 3 && (
            <Level4PredictTurns isCompleted={isCompleted} onComplete={markLevelDone} />
          )}
          {stepIdx === 4 && (
            <Level5WhyForLoop isCompleted={isCompleted} onComplete={markLevelDone} />
          )}
          {stepIdx === 5 && (
            <Level6ForVsWhile isCompleted={isCompleted} onComplete={markLevelDone} />
          )}
        </div>

        {/* BOTTOM: Honest Python Simulation Note + Previous / Next Navigation */}
        <div className="w-full flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-white/10 relative z-10">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => handleGoLevel(stepIdx - 1)}
            className="btn-secondary text-sm px-5 py-2 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            ← Previous
          </button>

          <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
            Browser simulation of Python behavior
          </span>

          {stepIdx < WONDER_DISCOVERIES.length - 1 ? (
            <button
              type="button"
              onClick={() => handleGoLevel(stepIdx + 1)}
              className={isCompleted ? 'btn-gold text-sm sm:text-base px-6 py-2' : 'btn-secondary text-sm px-5 py-2'}
            >
              Next Level →
            </button>
          ) : (
            <button
              type="button"
              onClick={onNext}
              className="btn-gold text-sm sm:text-base px-6 py-2"
            >
              {allCompleted ? 'Continue to Story →' : 'Go to Story →'}
            </button>
          )}
        </div>
      </div>
    </PhaseShell>
  );
}
