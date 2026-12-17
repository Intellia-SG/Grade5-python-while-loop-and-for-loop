import React, { useEffect, useState } from 'react';
import { ByteCharacter, CUPCAKE_PALETTES, CupcakeIcon, MayaCharacter } from '../shared/CharacterArt.jsx';

export function StorySlideVisual({ slide }) {
  const [step, setStep] = useState(1);

  useEffect(() => {
    setStep(1);
    const id = setInterval(() => {
      setStep((prev) => (prev >= 5 ? 1 : prev + 1));
    }, 1100);
    return () => clearInterval(id);
  }, [slide?.id]);

  const type = slide?.sceneType || 'bakery_order';

  return (
    <div className="w-full h-full relative bg-gradient-to-br from-[#19093d] via-[#26115c] to-[#12062d] p-5 flex flex-col justify-between overflow-hidden">
      {/* Top Scene Label */}
      <div className="flex items-center justify-between gap-2 z-10">
        <span className="px-3 py-1 rounded-full bg-black/40 border border-amber-300/40 text-amber-300 font-display text-xs">
          {slide?.tag || `Scene ${slide?.id}`}
        </span>
        <span className="px-3 py-1 rounded-full bg-purple-500/25 border border-purple-300/40 text-purple-100 font-mono text-xs font-bold">
          {slide?.concept}
        </span>
      </div>

      {/* Central Illustrated Scene */}
      <div className="flex-1 flex flex-col items-center justify-center gap-3 z-10 my-2">
        {type === 'bakery_order' && (
          <>
            <div className="flex items-center justify-center gap-4">
              <MayaCharacter mood="excited" className="w-24 h-24 sm:w-28 sm:h-28" />
              <div className="bg-[#0e0425] border-2 border-amber-400/70 rounded-2xl px-4 py-2.5 shadow-xl text-left">
                <div className="text-[11px] font-mono text-amber-300 uppercase">Bakery Order</div>
                <div className="font-display text-lg text-white">5 Cupcakes</div>
                <div className="flex gap-1 mt-1">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <CupcakeIcon key={i} paletteIndex={i} collected className="w-6 h-6" />
                  ))}
                </div>
              </div>
            </div>
            <p className="text-xs font-bold text-cyan-200 bg-black/35 px-3 py-1 rounded-full border border-cyan-400/30">
              Exact target known right away: 5 cupcakes!
            </p>
          </>
        )}

        {type === 'manual_list' && (
          <>
            <div className="flex items-center gap-4">
              <ByteCharacter mood="thinking" className="w-20 h-20 sm:w-24 sm:h-24 shrink-0" />
              <div className="bg-[#0c0420] border border-rose-400/50 rounded-2xl p-3 font-mono text-xs text-rose-200 text-left leading-relaxed shadow-lg">
                <div>collect_cupcake()</div>
                <div>collect_cupcake()</div>
                <div>collect_cupcake()</div>
                <div>collect_cupcake()</div>
                <div>collect_cupcake()</div>
                <div className="text-amber-300 mt-1"># Too much typing!</div>
              </div>
            </div>
          </>
        )}

        {type === 'meet_for' && (
          <>
            <div className="flex items-center gap-4">
              <MayaCharacter mood="happy" className="w-20 h-20 sm:w-24 sm:h-24 shrink-0" />
              <div className="bg-[#0c0420] border-2 border-amber-400/70 rounded-2xl p-3.5 font-mono text-xs sm:text-sm text-cyan-200 text-left shadow-[0_0_24px_rgba(250,204,21,0.2)]">
                <div className="text-amber-300 font-bold">for turn in range(5):</div>
                <div className="pl-4 text-emerald-300">collect_cupcake()</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center font-display text-sm transition-all ${
                    n === step
                      ? 'bg-amber-400 text-slate-950 border-white scale-110'
                      : n < step
                        ? 'bg-emerald-500/30 text-emerald-200 border-emerald-400/50'
                        : 'bg-black/40 text-slate-400 border-white/15'
                  }`}
                >
                  {n}
                </div>
              ))}
            </div>
          </>
        )}

        {type === 'collecting_turns' && (
          <>
            <div className="flex items-center justify-center gap-4">
              <ByteCharacter mood="happy" className="w-24 h-24" />
              <div className="px-4 py-2 rounded-2xl bg-amber-400/20 border-2 border-amber-300 text-amber-200 font-display text-lg">
                Turn {step} of 5
              </div>
            </div>
            <div className="flex gap-2 bg-[#0d0524] border border-purple-400/40 rounded-full px-4 py-2">
              {[0, 1, 2, 3, 4].map((idx) => (
                <CupcakeIcon
                  key={idx}
                  paletteIndex={idx}
                  collected={idx < step}
                  className="w-8 h-8 transition-transform duration-300"
                />
              ))}
            </div>
          </>
        )}

        {type === 'range_numbers' && (
          <>
            <div className="bg-[#0c0420] border border-cyan-400/50 rounded-2xl p-4 w-full max-w-xs">
              <div className="text-xs font-mono text-cyan-300 mb-2">range(5) produces:</div>
              <div className="flex justify-center gap-2">
                {[0, 1, 2, 3, 4].map((num, idx) => (
                  <div
                    key={num}
                    className={`w-10 h-10 rounded-xl font-mono font-bold text-base flex items-center justify-center border transition-all ${
                      idx + 1 === step
                        ? 'bg-cyan-400 text-slate-950 border-white scale-110'
                        : 'bg-[#1a0b3b] text-cyan-200 border-cyan-400/40'
                    }`}
                  >
                    {num}
                  </div>
                ))}
              </div>
              <div className="text-[11px] font-bold text-amber-300 mt-2">
                Count them: 5 numbers total!
              </div>
            </div>
          </>
        )}

        {type === 'flavor_list' && (
          <>
            <div className="flex flex-col items-center gap-3 w-full">
              <div className="bg-[#0c0420] border border-pink-400/50 rounded-xl px-4 py-2 font-mono text-xs sm:text-sm text-pink-200">
                [&quot;Berry&quot;, &quot;Choco&quot;, &quot;Vanilla&quot;]
              </div>
              <div className="flex items-center gap-3">
                {['Berry', 'Choco', 'Vanilla'].map((fl, idx) => {
                  const active = ((step - 1) % 3) === idx;
                  return (
                    <div
                      key={fl}
                      className={`px-3 py-2 rounded-2xl border flex flex-col items-center gap-1 transition-all ${
                        active
                          ? 'bg-amber-400/25 border-amber-300 scale-110'
                          : 'bg-[#150834] border-white/15 opacity-80'
                      }`}
                    >
                      <CupcakeIcon paletteIndex={idx} collected className="w-8 h-8" />
                      <span className="text-xs font-bold text-white">{fl}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {type === 'basket_full' && (
          <>
            <div className="flex items-center justify-center gap-3">
              <MayaCharacter mood="celebrating" className="w-20 h-20 sm:w-24 sm:h-24" />
              <ByteCharacter mood="celebrating" className="w-20 h-20 sm:w-24 sm:h-24" />
            </div>
            <div className="bg-emerald-950/80 border-2 border-emerald-400 rounded-2xl px-5 py-2.5 flex items-center gap-2">
              {[0, 1, 2, 3, 4].map((idx) => (
                <CupcakeIcon
                  key={idx}
                  paletteIndex={idx % CUPCAKE_PALETTES.length}
                  collected
                  className="w-7 h-7"
                />
              ))}
              <span className="font-display text-sm text-emerald-200 ml-1">5 / 5 Done!</span>
            </div>
          </>
        )}

        {type === 'ready_to_code' && (
          <>
            <ByteCharacter mood="celebrating" className="w-24 h-24 sm:w-28 sm:h-28" />
            <div className="bg-[#0e0425] border-2 border-amber-400/70 rounded-2xl px-4 py-2.5 font-mono text-xs sm:text-sm text-amber-200">
              for cupcake in range(5): collect()
            </div>
          </>
        )}
      </div>

      {/* Bottom Accent Dots */}
      <div className="flex items-center justify-center gap-1.5 z-10">
        {[1, 2, 3, 4, 5].map((dot) => (
          <span
            key={dot}
            className={`w-2 h-2 rounded-full transition-all ${
              dot <= step ? 'bg-amber-400 scale-110' : 'bg-white/20'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
