import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Play, RotateCcw } from 'lucide-react';
import { WORKSHOP_PROJECTS } from '../../data/simulationData.js';
import { CUPCAKE_PALETTES, CupcakeIcon } from '../shared/CharacterArt.jsx';
import { playChime } from '../../audio.js';

export function ProjectWorkshop({ completedProjects = {}, onCompleteProject }) {
  const [activeId, setActiveId] = useState(WORKSHOP_PROJECTS[0].id);

  // Project 1: Label Printer
  const [batchSize, setBatchSize] = useState(5);
  const [printedLabels, setPrintedLabels] = useState([]);
  const [isPrinting, setIsPrinting] = useState(false);

  // Project 2: Party Box Flavor Packager
  const allFlavors = ['Berry', 'Choco', 'Vanilla', 'Mint', 'Lemon'];
  const [boxCount, setBoxCount] = useState(4);
  const [packedFlavors, setPackedFlavors] = useState([]);
  const [isPacking, setIsPacking] = useState(false);

  // Project 3: Bakery Tray Counter
  const [trays, setTrays] = useState(4);
  const [bakedTrays, setBakedTrays] = useState([]);
  const [isBaking, setIsBaking] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const activeProject = WORKSHOP_PROJECTS.find((p) => p.id === activeId) || WORKSHOP_PROJECTS[0];

  const handleRunLabelPrinter = () => {
    stopTimer();
    setPrintedLabels([]);
    setIsPrinting(true);
    playChime('gateOpen');

    let i = 0;
    timerRef.current = setInterval(() => {
      i += 1;
      setPrintedLabels((prev) => [...prev, `Sticker #${i}: Fresh Cupcake!`]);
      if (i >= batchSize) {
        stopTimer();
        setIsPrinting(false);
        playChime('win');
        onCompleteProject?.('label_printer');
      } else {
        playChime('step');
      }
    }, 360);
  };

  const handleRunPackager = () => {
    stopTimer();
    const chosen = allFlavors.slice(0, boxCount);
    setPackedFlavors([]);
    setIsPacking(true);
    playChime('gateOpen');

    let i = 0;
    timerRef.current = setInterval(() => {
      const fl = chosen[i];
      i += 1;
      setPackedFlavors((prev) => [...prev, fl]);
      if (i >= chosen.length) {
        stopTimer();
        setIsPacking(false);
        playChime('win');
        onCompleteProject?.('party_packager');
      } else {
        playChime('step');
      }
    }, 420);
  };

  const handleRunTrayCounter = () => {
    stopTimer();
    setBakedTrays([]);
    setIsBaking(true);
    playChime('gateOpen');

    let i = 0;
    timerRef.current = setInterval(() => {
      i += 1;
      setBakedTrays((prev) => [...prev, { tray: i, total: i * 3 }]);
      if (i >= trays) {
        stopTimer();
        setIsBaking(false);
        playChime('win');
        onCompleteProject?.('tray_multiplier');
      } else {
        playChime('step');
      }
    }, 400);
  };

  return (
    <div className="w-full flex flex-col gap-4 text-left">
      {/* App Selector Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {WORKSHOP_PROJECTS.map((proj) => {
          const done = Boolean(completedProjects[proj.id]);
          const active = proj.id === activeId;
          return (
            <button
              key={proj.id}
              type="button"
              onClick={() => {
                stopTimer();
                setIsPrinting(false);
                setIsPacking(false);
                setIsBaking(false);
                playChime('tick');
                setActiveId(proj.id);
              }}
              className={`p-3 rounded-2xl border text-left transition cursor-pointer flex items-center gap-2.5 ${
                active
                  ? 'bg-amber-400/20 border-amber-300 text-white shadow-md'
                  : done
                    ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-100'
                    : 'bg-[#120731] border-purple-400/35 text-slate-200 hover:border-amber-300'
              }`}
            >
              <span className="text-2xl shrink-0">{proj.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-mono text-amber-300 font-bold">
                  Project {proj.number} {done ? '· Done ✓' : ''}
                </div>
                <div className="font-display text-sm truncate">{proj.title}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Workshop Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Working Interactive App */}
        <div className="lg:col-span-7 bg-[#120731] border-2 border-purple-400/40 rounded-3xl p-4 sm:p-5 flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg text-amber-300 flex items-center gap-2">
              <span>{activeProject.icon}</span>
              <span>{activeProject.title}</span>
            </h3>
            {completedProjects[activeProject.id] && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-xs font-bold text-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" /> Tested
              </span>
            )}
          </div>

          <p className="text-xs sm:text-sm font-bold text-slate-200">{activeProject.problem}</p>

          {/* PROJECT 1 UI */}
          {activeId === 'label_printer' && (
            <div className="bg-[#0b0420] border border-cyan-400/35 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-cyan-200">Batch Size (`range(1, {batchSize + 1})`):</span>
                <div className="flex gap-1.5">
                  {[3, 4, 5, 6].map((n) => (
                    <button
                      key={n}
                      type="button"
                      disabled={isPrinting}
                      onClick={() => {
                        setBatchSize(n);
                        setPrintedLabels([]);
                      }}
                      className={`px-3 py-1 rounded-full font-mono text-xs font-bold border cursor-pointer ${
                        batchSize === n
                          ? 'bg-cyan-400 text-slate-950 border-white'
                          : 'bg-[#1a0a39] text-cyan-200 border-cyan-400/40'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={isPrinting}
                  onClick={handleRunLabelPrinter}
                  className="btn-gold text-sm px-5 py-2 disabled:opacity-50"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isPrinting ? 'Printing...' : 'Print All Stickers'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopTimer();
                    setIsPrinting(false);
                    setPrintedLabels([]);
                  }}
                  className="px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 min-h-[70px] p-2.5 rounded-xl bg-black/40 border border-white/10">
                {printedLabels.length === 0 ? (
                  <span className="text-xs text-slate-500 font-mono">Click Print All Stickers...</span>
                ) : (
                  printedLabels.map((lbl, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-xl bg-amber-400/20 border border-amber-300/60 text-xs font-mono font-bold text-amber-200 fade-in-up"
                    >
                      🏷️ {lbl}
                    </span>
                  ))
                )}
              </div>
            </div>
          )}

          {/* PROJECT 2 UI */}
          {activeId === 'party_packager' && (
            <div className="bg-[#0b0420] border border-pink-400/35 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-pink-200">Pick Cupcakes in Party Box:</span>
                <div className="flex gap-1.5">
                  {[3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      disabled={isPacking}
                      onClick={() => {
                        setBoxCount(n);
                        setPackedFlavors([]);
                      }}
                      className={`px-3 py-1 rounded-full font-mono text-xs font-bold border cursor-pointer ${
                        boxCount === n
                          ? 'bg-pink-400 text-slate-950 border-white'
                          : 'bg-[#1a0a39] text-pink-200 border-pink-400/40'
                      }`}
                    >
                      {n} Flavors
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={isPacking}
                  onClick={handleRunPackager}
                  className="btn-gold text-sm px-5 py-2 disabled:opacity-50"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isPacking ? 'Packing...' : 'Pack Party Box'}</span>
                </button>
                <div className="px-3 py-1.5 rounded-xl bg-emerald-950/70 border border-emerald-400/50 font-mono text-xs font-bold text-emerald-200">
                  Box Total: ${packedFlavors.length * 2}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 min-h-[76px] p-2.5 rounded-xl bg-black/40 border border-white/10">
                {allFlavors.slice(0, boxCount).map((fl, i) => {
                  const isPacked = i < packedFlavors.length;
                  return (
                    <div
                      key={fl}
                      className={`px-3 py-2 rounded-xl border flex items-center gap-1.5 ${
                        isPacked
                          ? 'bg-emerald-500/20 border-emerald-400 text-white'
                          : 'bg-[#150834] border-white/15 text-slate-400 opacity-70'
                      }`}
                    >
                      <CupcakeIcon paletteIndex={i % CUPCAKE_PALETTES.length} collected={isPacked} className="w-6 h-6" />
                      <span className="text-xs font-bold">{fl}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PROJECT 3 UI */}
          {activeId === 'tray_multiplier' && (
            <div className="bg-[#0b0420] border border-amber-400/35 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-200">Number of Oven Trays (3 cupcakes each):</span>
                <div className="flex gap-1.5">
                  {[2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      disabled={isBaking}
                      onClick={() => {
                        setTrays(n);
                        setBakedTrays([]);
                      }}
                      className={`px-3 py-1 rounded-full font-mono text-xs font-bold border cursor-pointer ${
                        trays === n
                          ? 'bg-amber-400 text-slate-950 border-white'
                          : 'bg-[#1a0a39] text-amber-200 border-amber-400/40'
                      }`}
                    >
                      {n} Trays
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={isBaking}
                  onClick={handleRunTrayCounter}
                  className="btn-gold text-sm px-5 py-2 disabled:opacity-50"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isBaking ? 'Counting...' : 'Run Tray Counter'}</span>
                </button>
                <div className="px-3 py-1.5 rounded-xl bg-amber-950/70 border border-amber-400/50 font-mono text-xs font-bold text-amber-200">
                  Total Baked: {bakedTrays.length * 3} cupcakes
                </div>
              </div>

              <div className="flex flex-col gap-1.5 min-h-[76px] p-2.5 rounded-xl bg-black/40 border border-white/10 font-mono text-xs text-cyan-100">
                {bakedTrays.length === 0 ? (
                  <span className="text-slate-500">Click Run Tray Counter...</span>
                ) : (
                  bakedTrays.map((row) => (
                    <div key={row.tray}>
                      After Tray {row.tray} → {row.total} cupcakes
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          <div className="text-[11px] font-mono text-slate-400">
            Simulated in the browser to show exact Python for-loop behavior.
          </div>
        </div>

        {/* Right: Python Source + Challenges */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="bg-[#0b0420] border border-cyan-400/35 rounded-2xl p-4">
            <div className="text-xs font-mono text-cyan-300 uppercase mb-2">Python Reference Code</div>
            <pre className="font-mono text-xs text-cyan-100 overflow-x-auto leading-relaxed">
              {activeProject.pythonCode}
            </pre>
            <div className="mt-3 pt-2.5 border-t border-white/10 text-xs font-bold text-amber-200">
              {activeProject.loopHighlight}
            </div>
          </div>

          <div className="bg-[#160a38] border border-purple-400/35 rounded-2xl p-4">
            <div className="font-display text-sm text-amber-300 mb-2">Try These Mini Challenges</div>
            <ul className="space-y-1.5 text-xs font-bold text-slate-200 list-disc pl-4">
              {activeProject.challenges.map((ch, idx) => (
                <li key={idx}>{ch}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
