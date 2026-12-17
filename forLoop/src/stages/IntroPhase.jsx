import React, { useEffect, useState } from 'react';
import { BgSymbols } from '../components/TopNav.jsx';
import { ByteCharacter, CUPCAKE_PALETTES, CupcakeIcon } from '../components/shared/CharacterArt.jsx';
import { playChime } from '../audio.js';

export function IntroModal({ hasSavedProgress = false, onBegin, onReset }) {
  const TOTAL_CUPCAKES = 5;
  const [collectedCupcakes, setCollectedCupcakes] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setCollectedCupcakes((prev) => (prev >= TOTAL_CUPCAKES ? 1 : prev + 1));
    }, 1500);
    return () => clearInterval(id);
  }, []);

  const handleCollectCupcake = () => {
    const next = collectedCupcakes >= TOTAL_CUPCAKES ? 1 : collectedCupcakes + 1;
    playChime(next >= TOTAL_CUPCAKES ? 'win' : 'step');
    setCollectedCupcakes(next);
  };

  const meterPercent = Math.round((collectedCupcakes / TOTAL_CUPCAKES) * 100);
  const isFull = collectedCupcakes >= TOTAL_CUPCAKES;

  const journeySteps = [
    { icon: '🚀', title: 'Intro', ring: 'border-amber-400/70 text-amber-200' },
    { icon: '🔮', title: 'Wonder', ring: 'border-purple-400/70 text-purple-200' },
    { icon: '📖', title: 'Story', ring: 'border-orange-400/70 text-orange-200' },
    { icon: '🧪', title: 'Simulate', ring: 'border-cyan-400/70 text-cyan-200' },
    { icon: '🎮', title: 'Practice', ring: 'border-emerald-400/70 text-emerald-200' },
    { icon: '📝', title: 'Reflect', ring: 'border-indigo-400/70 text-indigo-200' },
  ];

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center px-3 sm:px-6 py-4 sm:py-6 relative select-none z-10">
      <BgSymbols />

      <div className="relative w-full max-w-4xl flex flex-col items-center text-center fade-in-up z-20 gap-4">
        {/* Clean Grade Pill */}
        <div className="bg-[#23164e] border border-amber-400/50 text-amber-300 text-xs sm:text-sm font-900 px-4 py-1 rounded-full shadow-md tracking-wide">
          🐍 Grade 5 Python · For Loop
        </div>

        {/* Main Title */}
        <h1 className="font-display text-[28px] sm:text-[38px] md:text-[44px] text-white text-center leading-[1.12] tracking-tight">
          THE CUPCAKE QUEST
          <span className="text-[#facc15] block drop-shadow-[0_0_24px_rgba(250,204,21,0.55)] mt-0.5">
            BYTE&apos;S 5-CUPCAKE MISSION
          </span>
        </h1>

        {/* Mission Stage Card */}
        <div className="w-full bg-[#150836]/92 border-2 border-purple-400/45 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-md">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            {/* Left: Animated Robot, Fixed 5-Cupcake Collection & Progress Meter */}
            <div className="md:col-span-6 bg-[#0d0524]/95 border border-purple-400/35 rounded-2xl p-4 flex items-end justify-between gap-3">
              {/* Byte + 5-Cupcake Track */}
              <div className="flex-1 flex flex-col items-center gap-2.5 min-w-0">
                <div className="flex items-center justify-center gap-2.5">
                  <ByteCharacter
                    mood={isFull ? 'celebrating' : 'happy'}
                    className="w-20 h-20 sm:w-24 sm:h-24"
                  />
                  <button
                    type="button"
                    onClick={handleCollectCupcake}
                    aria-label={`Tap cupcake (${collectedCupcakes} of ${TOTAL_CUPCAKES})`}
                    title="Tap to preview next turn"
                    className="p-1.5 rounded-2xl hover:bg-white/10 transition cursor-pointer animate-bot-bob flex flex-col items-center"
                  >
                    <CupcakeIcon
                      paletteIndex={collectedCupcakes % CUPCAKE_PALETTES.length}
                      collected
                      className="w-11 h-11 sm:w-12 sm:h-12 drop-shadow-[0_0_12px_rgba(244,114,182,0.55)]"
                    />
                  </button>
                </div>

                {/* Fixed 5-Cupcake Collection Track */}
                <div
                  className="w-full bg-[#1b0e43] border border-purple-400/45 rounded-full py-1.5 px-2.5 flex items-center justify-around gap-1"
                  aria-label={`${collectedCupcakes} of ${TOTAL_CUPCAKES} cupcakes collected`}
                >
                  {Array.from({ length: TOTAL_CUPCAKES }).map((_, idx) => {
                    const isCollected = idx < collectedCupcakes;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={handleCollectCupcake}
                        aria-label={`Cupcake ${idx + 1} (${isCollected ? 'collected' : 'waiting'})`}
                        className={`rounded-full p-0.5 transition cursor-pointer ${
                          isCollected ? 'bg-amber-400/15 ring-1 ring-amber-300/60' : ''
                        }`}
                      >
                        <CupcakeIcon
                          paletteIndex={idx}
                          collected={isCollected}
                          className="w-6 h-6 sm:w-7 sm:h-7"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5-Turn Basket Meter */}
              <div className="flex flex-col items-center gap-1 shrink-0">
                <span className="text-[10px] font-black text-amber-300 tracking-wider">5 / 5</span>
                <div className="w-11 sm:w-12 h-28 sm:h-32 rounded-2xl bg-[#110632] border-2 border-cyan-400/60 p-1 flex flex-col justify-end relative overflow-hidden shadow-[0_0_20px_rgba(56,189,248,0.3)]">
                  <div
                    className={`w-full rounded-xl transition-all duration-500 ${
                      isFull
                        ? 'bg-gradient-to-t from-emerald-400 via-amber-300 to-yellow-200 shadow-[0_0_18px_rgba(250,204,21,0.85)]'
                        : 'bg-gradient-to-t from-pink-400 via-amber-300 to-cyan-300 shadow-[0_0_14px_rgba(244,114,182,0.55)]'
                    }`}
                    style={{ height: `${meterPercent}%` }}
                  />
                  <div className="absolute inset-x-1 top-3 border-t border-dashed border-amber-300/80" />
                </div>
                <span className="text-[11px] font-display text-cyan-200">Basket</span>
              </div>
            </div>

            {/* Right: Byte Dialogue, Mission Rule & Primary CTA */}
            <div className="md:col-span-6 flex flex-col items-center md:items-start text-center md:text-left gap-3.5">
              <div className="w-full bg-[#1a0a39]/90 border border-purple-400/35 rounded-2xl px-4 py-3">
                <p className="text-sm sm:text-base font-extrabold text-slate-100 leading-snug">
                  <span className="text-amber-300 font-900">🤖 Byte: </span>
                  &ldquo;Help me collect all 5 cupcakes, one turn at a time!&rdquo;
                </p>
              </div>

              <div className="w-full bg-[#1a0a39]/70 border border-amber-400/45 rounded-xl px-4 py-2 text-xs sm:text-sm font-extrabold text-amber-200">
                Repeat 5 turns — 1 cupcake each turn!
              </div>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1 w-full">
                <button
                  type="button"
                  onClick={onBegin}
                  className="btn-gold text-base sm:text-xl py-3.5 px-8 sm:px-10 shadow-[0_0_32px_rgba(250,204,21,0.7)]"
                >
                  <span>🚀</span>
                  <span>{hasSavedProgress ? 'Continue Exploring' : 'Start Exploring'}</span>
                </button>

                {hasSavedProgress && onReset && (
                  <button
                    type="button"
                    onClick={onReset}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 cursor-pointer transition"
                  >
                    🔄 Reset Progress
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Compact Six-Phase Adventure Path */}
        <div className="w-full bg-[#1a0a39]/75 border border-purple-400/30 rounded-2xl px-3 py-2.5">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 w-full">
            {journeySteps.map((step) => (
              <div
                key={step.title}
                className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-[#120730]/70 border border-white/10"
              >
                <span
                  className={`w-6 h-6 rounded-full border ${step.ring} flex items-center justify-center text-xs shrink-0`}
                  aria-hidden="true"
                >
                  {step.icon}
                </span>
                <span className="font-display text-xs sm:text-sm text-white leading-none">
                  {step.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
