import React, { useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, Play, RotateCcw } from 'lucide-react';
import {
  ByteCharacter,
  CUPCAKE_PALETTES,
  CupcakeIcon,
  MayaCharacter,
} from '../shared/CharacterArt.jsx';
import { playChime } from '../../audio.js';

function BakeryCounterStage({
  title = "BYTE'S CUPCAKE COUNTER",
  statusText,
  mood = 'happy',
  totalCupcakes = 5,
  collectedCount = 0,
  flavors = null,
  activeTurn = null,
  badgePill = null,
}) {
  return (
    <div className="w-full bg-[#120731]/92 border-2 border-purple-400/35 rounded-3xl p-4 sm:p-5 flex flex-col gap-3 shadow-inner relative overflow-hidden">
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <span className="font-display text-xs sm:text-sm text-amber-300 tracking-wide">
          🧁 {title}
        </span>
        {badgePill && (
          <span className="px-3 py-1 rounded-full bg-purple-500/25 border border-purple-300/40 text-xs font-mono font-bold text-cyan-200">
            {badgePill}
          </span>
        )}
      </div>

      {/* Byte + Cupcake Tray */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-4 flex flex-col items-center justify-center bg-[#1c0e45] border border-purple-400/30 rounded-2xl p-3">
          <ByteCharacter mood={mood} className="w-20 h-20 sm:w-24 sm:h-24" />
        </div>

        <div className="md:col-span-8 flex flex-col gap-2.5">
          {/* Cupcake Slots */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 bg-[#0c0421]/85 border border-purple-400/30 rounded-2xl p-3 min-h-[104px]">
            {Array.from({ length: totalCupcakes }).map((_, idx) => {
              const done = idx < collectedCount;
              const isCurrent = activeTurn === idx + 1;
              const label = flavors ? flavors[idx] : `#${idx + 1}`;
              return (
                <div
                  key={idx}
                  className={`flex flex-col items-center gap-1 px-2.5 py-2 rounded-2xl border transition-all duration-300 ${
                    isCurrent
                      ? 'bg-amber-400/20 border-amber-300 scale-110 shadow-[0_0_16px_rgba(250,204,21,0.45)]'
                      : done
                        ? 'bg-emerald-500/20 border-emerald-400/60'
                        : 'bg-[#1a0b3b] border-white/15 opacity-75'
                  }`}
                >
                  <CupcakeIcon
                    paletteIndex={idx % CUPCAKE_PALETTES.length}
                    collected={done}
                    className="w-8 h-8 sm:w-9 sm:h-9"
                  />
                  <span
                    className={`text-[11px] font-bold ${
                      done ? 'text-emerald-200' : isCurrent ? 'text-amber-200' : 'text-slate-300'
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Basket Fill Bar */}
          <div className="flex items-center gap-2.5">
            <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden border border-white/15">
              <div
                className="h-full rounded-full transition-all duration-300 bg-gradient-to-r from-pink-400 via-amber-300 to-emerald-400"
                style={{ width: `${totalCupcakes > 0 ? Math.round((collectedCount / totalCupcakes) * 100) : 0}%` }}
              />
            </div>
            <span className="font-mono text-xs font-bold text-amber-200 shrink-0">
              {collectedCount}/{totalCupcakes}
            </span>
          </div>

          {statusText && (
            <div className="text-xs sm:text-sm font-extrabold text-cyan-200 bg-[#1a0a39]/80 border border-cyan-400/30 rounded-xl px-3 py-2 text-center">
              {statusText}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   LEVEL 1: Collect All 5 Cupcakes! (Experience Known Fixed Count Repetition)
   ============================================================================ */
export function Level1CollectFiveCupcakes({ isCompleted, onComplete }) {
  const TOTAL = 5;
  const [collected, setCollected] = useState(0);
  const [answerPicked, setAnswerPicked] = useState(null);

  const allDone = collected === TOTAL;

  const handleCollectOne = () => {
    if (allDone) return;
    const next = collected + 1;
    setCollected(next);
    playChime(next === TOTAL ? 'win' : 'step');
  };

  const handleAnswer = (idx) => {
    setAnswerPicked(idx);
    if (idx === 0) {
      playChime('correct');
      onComplete?.();
    } else {
      playChime('wrong');
    }
  };

  const handleReplay = () => {
    setCollected(0);
    setAnswerPicked(null);
    playChime('tick');
  };

  const options = [
    'We knew there were 5 cupcakes, so Byte repeated the same pickup 5 times!',
    'Byte guessed randomly until he got bored.',
    'Byte baked a pizza instead.',
  ];

  return (
    <div className="w-full flex flex-col gap-3.5">
      <BakeryCounterStage
        title="ORDER #1 · FIXED 5 CUPCAKES"
        mood={allDone ? 'celebrating' : 'happy'}
        totalCupcakes={TOTAL}
        collectedCount={collected}
        activeTurn={!allDone ? collected + 1 : null}
        badgePill={`Turn ${Math.min(collected + (allDone ? 0 : 1), TOTAL)} of ${TOTAL}`}
        statusText={
          allDone
            ? 'All 5 cupcakes are in the basket! Byte stopped cleanly after cupcake 5!'
            : `Click to collect cupcake ${collected + 1} of ${TOTAL}.`
        }
      />

      {/* Primary Action */}
      {!allDone ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleCollectOne}
            className="btn-gold text-base sm:text-lg px-8 py-3 shadow-[0_0_24px_rgba(250,204,21,0.5)]"
          >
            <span>🧁</span>
            <span>Collect Cupcake ({collected + 1} of {TOTAL})</span>
          </button>
        </div>
      ) : (
        <div className="bg-[#1b0d42]/95 border-2 border-purple-400/40 rounded-2xl p-4 flex flex-col gap-3 text-left">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base sm:text-lg text-amber-300">
              Quick Check: How did Byte know when to stop?
            </h3>
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 text-xs font-bold text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Replay
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {options.map((opt, idx) => {
              const selected = answerPicked === idx;
              const right = selected && idx === 0;
              const wrong = selected && idx !== 0;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAnswer(idx)}
                  className={`min-h-[44px] text-left px-4 py-2.5 rounded-xl font-extrabold text-sm border transition cursor-pointer ${
                    right || (isCompleted && idx === 0)
                      ? 'bg-emerald-600/35 border-emerald-400 text-emerald-100'
                      : wrong
                        ? 'bg-rose-600/35 border-rose-400 text-rose-100'
                        : 'bg-[#120731] border-purple-400/35 text-slate-100 hover:border-amber-300'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {(answerPicked === 0 || isCompleted) && (
            <div className="bg-emerald-950/70 border border-emerald-400/50 rounded-xl px-4 py-2.5 text-sm font-extrabold text-emerald-100 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
              <span>A <strong>for loop</strong> repeats the same action when we already know how many turns we need (like 5 cupcakes)!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   LEVEL 2: Auto-Repeat a Fixed Order (Pick Count & Run Automatically)
   ============================================================================ */
export function Level2AutoFixedOrder({ isCompleted, onComplete }) {
  const [targetCount, setTargetCount] = useState(5);
  const [collected, setCollected] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [testedCounts, setTestedCounts] = useState([]);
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

  const handleSelectCount = (count) => {
    stopTimer();
    setIsRunning(false);
    setTargetCount(count);
    setCollected(0);
    playChime('tick');
  };

  const handleRunLoop = () => {
    if (isRunning) return;
    stopTimer();
    setCollected(0);
    setIsRunning(true);
    playChime('gateOpen');

    let step = 0;
    timerRef.current = setInterval(() => {
      step += 1;
      setCollected(step);
      if (step >= targetCount) {
        stopTimer();
        setIsRunning(false);
        playChime('win');
        setTestedCounts((prev) => (prev.includes(targetCount) ? prev : [...prev, targetCount]));
        onComplete?.();
      } else {
        playChime('step');
      }
    }, 520);
  };

  const finished = !isRunning && collected === targetCount && collected > 0;

  return (
    <div className="w-full flex flex-col gap-3.5">
      {/* Choose fixed order size */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs sm:text-sm font-bold text-slate-300 mr-1">Pick a fixed order:</span>
        {[3, 5, 6].map((cnt) => (
          <button
            key={cnt}
            type="button"
            disabled={isRunning}
            onClick={() => handleSelectCount(cnt)}
            className={`min-h-[40px] px-4 py-1.5 rounded-full font-display text-sm border transition cursor-pointer disabled:opacity-50 ${
              targetCount === cnt
                ? 'bg-amber-400 text-slate-950 border-white shadow-md'
                : 'bg-[#1a0a39] text-purple-100 border-purple-400/40 hover:border-amber-300'
            }`}
          >
            {cnt} Cupcakes
          </button>
        ))}
      </div>

      <BakeryCounterStage
        title={`AUTO-LOOP · range(${targetCount})`}
        mood={finished ? 'celebrating' : isRunning ? 'excited' : 'happy'}
        totalCupcakes={targetCount}
        collectedCount={collected}
        activeTurn={isRunning ? collected + 1 : null}
        badgePill={
          isRunning
            ? `Running Turn ${Math.min(collected + 1, targetCount)} of ${targetCount}`
            : finished
              ? `Finished ${targetCount} of ${targetCount}!`
              : `Ready: ${targetCount} turns`
        }
        statusText={
          isRunning
            ? `For loop moving automatically: Turn ${Math.min(collected + 1, targetCount)} of ${targetCount}...`
            : finished
              ? `Done! One click ran all ${targetCount} turns and stopped cleanly at ${targetCount} of ${targetCount}!`
              : `Press Run For Loop once and watch Byte collect all ${targetCount} cupcakes automatically!`
        }
      />

      {/* Code Preview + Single Start Button */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-[#190b3e] border border-purple-400/35 rounded-2xl p-3.5">
        <pre className="md:col-span-7 bg-[#0d0524] border border-purple-400/30 rounded-xl p-3 text-left font-mono text-xs sm:text-sm text-cyan-200 overflow-x-auto leading-relaxed">
{`for turn in range(${targetCount}):
    collect_cupcake()`}
        </pre>

        <div className="md:col-span-5 flex flex-col items-center gap-2">
          <button
            type="button"
            disabled={isRunning}
            onClick={handleRunLoop}
            className="btn-gold w-full justify-center text-sm sm:text-base py-3 px-5 disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{finished ? 'Run Again' : `Run For Loop (${targetCount} Turns)`}</span>
          </button>
          <span className="text-[11px] font-bold text-slate-300">
            Notice: Byte stops automatically after turn {targetCount}!
          </span>
        </div>
      </div>

      {(finished || isCompleted) && (
        <div className="bg-emerald-950/70 border border-emerald-400/50 rounded-xl px-4 py-2.5 text-sm font-extrabold text-emerald-100 text-left flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
          <span>
            You picked a fixed number ({testedCounts[testedCounts.length - 1] || targetCount}). Python&apos;s{' '}
            <code className="text-amber-300">for turn in range(...)</code> stepped through every turn automatically!
          </span>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   LEVEL 3: Pack a Cupcake Flavor Box (Stepping Through a Fixed List)
   ============================================================================ */
export function Level3PackFlavorBox({ isCompleted, onComplete }) {
  const FLAVORS = ['Berry', 'Choco', 'Vanilla', 'Lemon'];
  const [packedCount, setPackedCount] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [answerPicked, setAnswerPicked] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handlePackBox = () => {
    if (isRunning) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setPackedCount(0);
    setIsRunning(true);
    playChime('gateOpen');

    let step = 0;
    timerRef.current = setInterval(() => {
      step += 1;
      setPackedCount(step);
      if (step >= FLAVORS.length) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setIsRunning(false);
        playChime('win');
      } else {
        playChime('step');
      }
    }, 560);
  };

  const packedAll = !isRunning && packedCount === FLAVORS.length;

  const handleAnswer = (idx) => {
    setAnswerPicked(idx);
    if (idx === 0) {
      playChime('correct');
      onComplete?.();
    } else {
      playChime('wrong');
    }
  };

  return (
    <div className="w-full flex flex-col gap-3.5">
      <BakeryCounterStage
        title="GIFT BOX ORDER · FIXED FLAVOR LIST"
        mood={packedAll ? 'celebrating' : isRunning ? 'excited' : 'happy'}
        totalCupcakes={FLAVORS.length}
        collectedCount={packedCount}
        flavors={FLAVORS}
        activeTurn={isRunning ? packedCount + 1 : null}
        badgePill={
          isRunning
            ? `Packing: ${FLAVORS[packedCount] || ''}`
            : packedAll
              ? 'All 4 Flavors Packed!'
              : '4 Flavors Waiting'
        }
        statusText={
          isRunning
            ? `Turn ${packedCount + 1}: Byte packs ${FLAVORS[packedCount]} into the gift box...`
            : packedAll
              ? 'Box sealed! Byte visited Berry → Choco → Vanilla → Lemon and stopped!'
              : 'Press Pack Box Once to watch Byte visit each cupcake flavor in order!'
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-[#190b3e] border border-purple-400/35 rounded-2xl p-3.5">
        <pre className="md:col-span-7 bg-[#0d0524] border border-purple-400/30 rounded-xl p-3 text-left font-mono text-xs sm:text-sm text-cyan-200 overflow-x-auto leading-relaxed">
{`box = ["Berry", "Choco", "Vanilla", "Lemon"]
for flavor in box:
    pack(flavor)`}
        </pre>

        <div className="md:col-span-5 flex flex-col items-center gap-2">
          <button
            type="button"
            disabled={isRunning}
            onClick={handlePackBox}
            className="btn-gold w-full justify-center text-sm sm:text-base py-3 px-5 disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{packedAll ? 'Pack Box Again' : 'Start Packing Box'}</span>
          </button>
        </div>
      </div>

      {(packedAll || isCompleted) && (
        <div className="bg-[#1b0d42]/95 border-2 border-purple-400/40 rounded-2xl p-4 flex flex-col gap-2.5 text-left">
          <h3 className="font-display text-base text-amber-300">
            Why did Byte stop right after packing &ldquo;Lemon&rdquo;?
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              'Because Lemon was the last cupcake in the list!',
              'Because Byte dislikes yellow cupcakes.',
            ].map((opt, idx) => {
              const selected = answerPicked === idx;
              const right = (selected && idx === 0) || (isCompleted && idx === 0);
              const wrong = selected && idx !== 0;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAnswer(idx)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl font-extrabold text-sm text-left border transition cursor-pointer ${
                    right
                      ? 'bg-emerald-600/35 border-emerald-400 text-emerald-100'
                      : wrong
                        ? 'bg-rose-600/35 border-rose-400 text-rose-100'
                        : 'bg-[#120731] border-purple-400/35 text-slate-100 hover:border-amber-300'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   LEVEL 4: Predict How Many Turns! (Verify Exact For-Loop Stops + Award)
   ============================================================================ */
export function Level4PredictTurns({ isCompleted, onComplete }) {
  const [step, setStep] = useState('predict_a'); // 'predict_a' -> 'predict_b' -> 'done'
  const [pickedA, setPickedA] = useState(null);
  const [pickedB, setPickedB] = useState(null);
  const [demoCount, setDemoCount] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const runDemo = (maxCount, onFinish) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setDemoCount(0);
    let i = 0;
    timerRef.current = setInterval(() => {
      i += 1;
      setDemoCount(i);
      if (i >= maxCount) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        playChime('win');
        onFinish();
      } else {
        playChime('step');
      }
    }, 450);
  };

  const handleAnswerA = (idx) => {
    setPickedA(idx);
    if (idx === 1) {
      playChime('correct');
      runDemo(4, () => setStep('predict_b'));
    } else {
      playChime('wrong');
    }
  };

  const handleAnswerB = (idx) => {
    setPickedB(idx);
    if (idx === 0) {
      playChime('correct');
      runDemo(3, () => {
        setStep('done');
        onComplete?.();
      });
    } else {
      playChime('wrong');
    }
  };

  const showDone = step === 'done' || isCompleted;

  return (
    <div className="w-full flex flex-col gap-3.5">
      {!showDone && step === 'predict_a' && (
        <>
          <BakeryCounterStage
            title="PREDICTION A · range(1, 5)"
            mood="thinking"
            totalCupcakes={4}
            collectedCount={demoCount}
            badgePill="Predict first!"
            statusText="Look at range(1, 5) — remember range stops BEFORE the second number!"
          />
          <div className="bg-[#190b3e] border border-purple-400/35 rounded-2xl p-4 flex flex-col gap-3 text-left">
            <pre className="bg-[#0d0524] border border-purple-400/30 rounded-xl p-3 font-mono text-xs sm:text-sm text-cyan-200 overflow-x-auto">
{`for c in range(1, 5):
    collect_cupcake()`}
            </pre>
            <p className="font-display text-base text-amber-300">
              How many cupcakes will Byte collect in `range(1, 5)`?
            </p>
            <div className="grid grid-cols-3 gap-2">
              {['3 Cupcakes', '4 Cupcakes (1,2,3,4)', '5 Cupcakes'].map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAnswerA(idx)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl font-extrabold text-sm border transition cursor-pointer ${
                    pickedA === idx && idx === 1
                      ? 'bg-emerald-600/35 border-emerald-400 text-emerald-100'
                      : pickedA === idx
                        ? 'bg-rose-600/35 border-rose-400 text-rose-100'
                        : 'bg-[#120731] border-purple-400/35 text-white hover:border-amber-300'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {!showDone && step === 'predict_b' && (
        <>
          <BakeryCounterStage
            title="PREDICTION B · FIXED DELIVERY LIST"
            mood="happy"
            totalCupcakes={3}
            collectedCount={demoCount}
            flavors={['Pink', 'Gold', 'Blue']}
            badgePill="Challenge 2 of 2"
            statusText="How many deliveries will Byte make for ['Pink', 'Gold', 'Blue']?"
          />
          <div className="bg-[#190b3e] border border-purple-400/35 rounded-2xl p-4 flex flex-col gap-3 text-left">
            <pre className="bg-[#0d0524] border border-purple-400/30 rounded-xl p-3 font-mono text-xs sm:text-sm text-cyan-200 overflow-x-auto">
{`for tray in ["Pink", "Gold", "Blue"]:
    deliver_cupcake(tray)`}
            </pre>
            <p className="font-display text-base text-amber-300">
              How many turns will this for loop take before stopping?
            </p>
            <div className="grid grid-cols-3 gap-2">
              {['3 Turns', '1 Turn', '5 Turns'].map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAnswerB(idx)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl font-extrabold text-sm border transition cursor-pointer ${
                    pickedB === idx && idx === 0
                      ? 'bg-emerald-600/35 border-emerald-400 text-emerald-100'
                      : pickedB === idx
                        ? 'bg-rose-600/35 border-rose-400 text-rose-100'
                        : 'bg-[#120731] border-purple-400/35 text-white hover:border-amber-300'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {showDone && (
        <div className="bg-[#17093b]/95 border-2 border-amber-400/60 rounded-3xl p-5 flex flex-col items-center gap-4 shadow-[0_0_30px_rgba(250,204,21,0.2)]">
          <div className="flex items-center justify-center gap-4">
            <MayaCharacter mood="celebrating" className="w-20 h-20 sm:w-24 sm:h-24" />
            <div className="px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-display text-sm sm:text-base flex items-center gap-2 shadow-lg">
              <Award className="w-5 h-5" />
              <span>FOR LOOP EXPLORER</span>
            </div>
            <ByteCharacter mood="celebrating" className="w-20 h-20 sm:w-24 sm:h-24" />
          </div>

          <p className="font-display text-base sm:text-lg text-amber-200">
            &ldquo;Excellent! You helped Byte master fixed-count cupcake loops!&rdquo;
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left">
            {[
              { title: '1. Known Count', text: 'For loops shine when you know how many cupcakes or turns you have.' },
              { title: '2. Automatic Turns', text: 'Byte advances from Turn 1 to the last turn automatically.' },
              { title: '3. range() or Lists', text: 'Loop over numbers with range(n) or items with a list.' },
              { title: '4. Clean Stop', text: 'Once the last cupcake is collected, the loop stops cleanly!' },
            ].map((card) => (
              <div
                key={card.title}
                className="bg-[#110630] border border-purple-400/35 rounded-xl p-3"
              >
                <div className="font-display text-sm text-amber-300">{card.title}</div>
                <p className="text-xs sm:text-sm font-bold text-slate-200 mt-0.5">{card.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   ACTIVITY 5: Why Use a For Loop? (Compare For vs While on Known 5 Cupcakes)
   ============================================================================ */
export function Level5WhyForLoop({ isCompleted, onComplete }) {
  const TOTAL = 5;
  const [loopMode, setLoopMode] = useState('for'); // 'for' | 'while'
  const [collected, setCollected] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [modesObserved, setModesObserved] = useState({ for: false, while: false });
  const [answerPicked, setAnswerPicked] = useState(null);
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

  const handleSwitchMode = (mode) => {
    stopTimer();
    setIsRunning(false);
    setLoopMode(mode);
    setCollected(0);
    playChime('tick');
  };

  const handleRunDemo = () => {
    if (isRunning) return;
    stopTimer();
    setCollected(0);
    setIsRunning(true);
    playChime('gateOpen');

    let step = 0;
    timerRef.current = setInterval(() => {
      step += 1;
      setCollected(step);
      if (step >= TOTAL) {
        stopTimer();
        setIsRunning(false);
        playChime('win');
        setModesObserved((prev) => ({ ...prev, [loopMode]: true }));
      } else {
        playChime('step');
      }
    }, 520);
  };

  const handleAnswer = (opt) => {
    setAnswerPicked(opt);
    if (opt === 'For Loop') {
      playChime('correct');
      onComplete?.();
    } else {
      playChime('wrong');
    }
  };

  const hasObserved =
    modesObserved.for || modesObserved.while || collected === TOTAL || isCompleted;

  const statusMessage =
    collected === 0
      ? loopMode === 'for'
        ? 'For Loop Plan: Byte knows there are 5 cupcakes — step straight through 1 to 5!'
        : 'While Loop Plan: Byte checks "Are there fewer than 5 cupcakes?" before every pickup.'
      : collected < TOTAL
        ? loopMode === 'for'
          ? `For Loop · ${collected} of ${TOTAL} cupcakes collected.`
          : `While Loop Check: Less than 5? Yes! ${collected} of ${TOTAL} cupcakes collected.`
        : loopMode === 'for'
          ? '5 of 5 cupcakes collected. For Loop finished smoothly right on cupcake 5!'
          : '5 of 5 cupcakes collected. While Loop also finished, after checking the condition 6 times!';

  return (
    <div className="w-full flex flex-col gap-3.5">
      {/* Mode Switcher: For Loop vs While Loop */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs sm:text-sm font-bold text-slate-300 mr-1">
          Try both approaches:
        </span>
        {[
          { key: 'for', label: 'For Loop (Known Count)' },
          { key: 'while', label: 'While Loop (Condition Check)' },
        ].map((m) => (
          <button
            key={m.key}
            type="button"
            disabled={isRunning}
            onClick={() => handleSwitchMode(m.key)}
            className={`min-h-[42px] px-4 py-1.5 rounded-full font-display text-xs sm:text-sm border transition cursor-pointer disabled:opacity-50 ${
              loopMode === m.key
                ? m.key === 'for'
                  ? 'bg-amber-400 text-slate-950 border-white shadow-md'
                  : 'bg-cyan-400 text-slate-950 border-white shadow-md'
                : 'bg-[#1a0a39] text-purple-100 border-purple-400/40 hover:border-amber-300'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* 5 Cupcakes in a Row Counter */}
      <BakeryCounterStage
        title={
          loopMode === 'for'
            ? 'FOR LOOP · COLLECT EXACTLY 5 CUPCAKES'
            : 'WHILE LOOP · CHECK BEFORE EACH CUPCAKE'
        }
        mood={collected === TOTAL ? 'celebrating' : isRunning ? 'excited' : 'happy'}
        totalCupcakes={TOTAL}
        collectedCount={collected}
        activeTurn={isRunning ? collected + 1 : null}
        badgePill={
          collected > 0
            ? `${collected} of ${TOTAL} cupcakes collected`
            : '5 cupcakes ready'
        }
        statusText={statusMessage}
      />

      {/* Side Note + Run Button */}
      <div className="bg-[#190b3e] border border-purple-400/35 rounded-2xl p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
        <div className="text-xs sm:text-sm font-bold text-slate-200 leading-snug flex-1">
          {loopMode === 'for' ? (
            <span>
              <strong className="text-amber-300">For Loop:</strong> Runs 5 set turns right from 1 to 5.
            </span>
          ) : (
            <span>
              <strong className="text-cyan-300">While Loop:</strong> Works too—it checks a rule before every pickup.
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={isRunning}
          onClick={handleRunDemo}
          className="btn-gold shrink-0 text-sm sm:text-base px-6 py-2.5 disabled:opacity-50"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{collected === TOTAL ? 'Collect 5 Again' : 'Watch Byte Collect 5'}</span>
        </button>
      </div>

      {/* Understanding Check */}
      {hasObserved && (
        <div className="bg-[#1b0d42]/95 border-2 border-purple-400/40 rounded-2xl p-4 flex flex-col gap-3 text-left">
          <h3 className="font-display text-base sm:text-lg text-amber-300">
            Byte already knows there are 5 cupcakes. Which loop would make this task simpler?
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {['For Loop', 'While Loop'].map((opt) => {
              const selected = answerPicked === opt;
              const right = (selected && opt === 'For Loop') || (isCompleted && opt === 'For Loop');
              const wrong = selected && opt !== 'For Loop';
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleAnswer(opt)}
                  className={`min-h-[46px] px-4 py-2.5 rounded-xl font-display text-sm sm:text-base border transition cursor-pointer ${
                    right
                      ? 'bg-emerald-600/35 border-emerald-400 text-emerald-100'
                      : wrong
                        ? 'bg-rose-600/35 border-rose-400 text-rose-100'
                        : 'bg-[#120731] border-purple-400/35 text-white hover:border-amber-300'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {answerPicked === 'While Loop' && !isCompleted && (
            <div className="bg-amber-950/60 border border-amber-400/45 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold text-amber-100">
              A While Loop can do this task too, but it has to check a condition on every cupcake! When Byte already knows there are 5 cupcakes, try the loop built for fixed counts.
            </div>
          )}

          {(answerPicked === 'For Loop' || isCompleted) && (
            <div className="bg-emerald-950/70 border border-emerald-400/50 rounded-xl px-4 py-3 text-xs sm:text-sm font-extrabold text-emerald-100 flex flex-col gap-1.5">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                <span>
                  When we already know how many times an action needs to happen, a <strong>For Loop</strong> is usually a simpler choice.
                </span>
              </div>
              <p className="text-cyan-200 pl-7">
                A <strong>While Loop</strong> is useful when we need to keep repeating an action until something happens.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   ACTIVITY 6: Can You Tell the Difference? (For Loop vs While Loop)
   ============================================================================ */
export function Level6ForVsWhile({ isCompleted, onComplete }) {
  const [challenge1, setChallenge1] = useState(null);
  const [challenge2, setChallenge2] = useState(null);

  const c1Right = challenge1 === 'For Loop' || isCompleted;
  const c2Right = challenge2 === 'While Loop' || isCompleted;
  const allSolved = c1Right && c2Right;

  const handleChallenge1 = (opt) => {
    setChallenge1(opt);
    if (opt === 'For Loop') {
      playChime('correct');
    } else {
      playChime('wrong');
    }
  };

  const handleChallenge2 = (opt) => {
    setChallenge2(opt);
    if (opt === 'While Loop') {
      playChime('win');
      onComplete?.();
    } else {
      playChime('wrong');
    }
  };

  return (
    <div className="w-full flex flex-col gap-4 text-left">
      {/* Side-by-Side Visual Comparison with Byte */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* For Loop Visual */}
        <div className="bg-[#120731] border-2 border-amber-400/55 rounded-2xl p-4 flex flex-col items-center text-center gap-2.5">
          <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-display text-xs sm:text-sm">
            For Loop
          </span>
          <div className="flex items-center gap-3">
            <ByteCharacter mood={c1Right ? 'celebrating' : 'happy'} className="w-16 h-16 shrink-0" />
            <div className="flex items-center gap-1 bg-[#1b0e43] border border-purple-400/40 rounded-full px-2.5 py-1.5">
              {[0, 1, 2, 3, 4].map((idx) => (
                <CupcakeIcon key={idx} paletteIndex={idx} collected className="w-6 h-6" />
              ))}
            </div>
          </div>
          <p className="font-display text-sm sm:text-base text-amber-200">
            &ldquo;Collect exactly 5 cupcakes.&rdquo;
          </p>
        </div>

        {/* While Loop Visual with Energy Meter */}
        <div className="bg-[#120731] border-2 border-cyan-400/55 rounded-2xl p-4 flex flex-col items-center text-center gap-2.5">
          <span className="px-3 py-1 rounded-full bg-cyan-400 text-slate-950 font-display text-xs sm:text-sm">
            While Loop
          </span>
          <div className="flex items-center gap-3">
            <ByteCharacter mood={c2Right ? 'celebrating' : 'curious'} className="w-16 h-16 shrink-0" />
            <CupcakeIcon paletteIndex={1} collected className="w-8 h-8 animate-bot-bob" />
            <div className="flex flex-col items-center gap-0.5">
              <div className="w-8 h-14 rounded-xl bg-[#0d0524] border-2 border-cyan-400/70 p-0.5 flex flex-col justify-end overflow-hidden">
                <div
                  className={`w-full rounded-lg transition-all duration-500 ${
                    c2Right
                      ? 'h-full bg-gradient-to-t from-emerald-400 via-amber-300 to-yellow-200'
                      : 'h-3/5 bg-gradient-to-t from-pink-400 via-amber-300 to-cyan-300'
                  }`}
                />
              </div>
              <span className="text-[10px] font-mono text-cyan-200 font-bold">
                {c2Right ? 'FULL!' : 'Meter'}
              </span>
            </div>
          </div>
          <p className="font-display text-sm sm:text-base text-cyan-200">
            &ldquo;Keep collecting cupcakes until the energy meter is full.&rdquo;
          </p>
        </div>
      </div>

      {/* Key Differences Table */}
      <div className="bg-[#120731] border border-purple-400/40 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-2 bg-[#231256] border-b border-purple-400/35 text-center font-display text-sm sm:text-base">
          <div className="py-2 px-3 text-amber-300 border-r border-purple-400/30">For Loop</div>
          <div className="py-2 px-3 text-cyan-300">While Loop</div>
        </div>
        {[
          [
            'Repeats a set number of times or for each item.',
            'Repeats while a condition is true.',
          ],
          [
            'Useful when repetitions are known.',
            'Useful when repetition depends on a condition.',
          ],
          [
            'Example: Collect 5 cupcakes.',
            'Example: Collect until the meter is full.',
          ],
        ].map(([leftText, rightText], rowIdx) => (
          <div
            key={rowIdx}
            className="grid grid-cols-2 border-t border-white/10 text-xs sm:text-sm font-bold text-slate-100"
          >
            <div className="p-2.5 sm:p-3 border-r border-purple-400/25">{leftText}</div>
            <div className="p-2.5 sm:p-3">{rightText}</div>
          </div>
        ))}
      </div>

      {/* Challenge 1 */}
      <div className="bg-[#190b3e] border-2 border-purple-400/40 rounded-2xl p-4 flex flex-col gap-2.5">
        <div className="text-xs font-mono text-amber-300 font-bold uppercase">Challenge 1</div>
        <p className="font-display text-sm sm:text-base text-white">
          Byte needs to collect exactly 5 cupcakes. Which loop should Byte use?
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {['For Loop', 'While Loop'].map((opt) => {
            const picked = challenge1 === opt;
            const right = (picked && opt === 'For Loop') || (isCompleted && opt === 'For Loop');
            const wrong = picked && opt !== 'For Loop';
            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleChallenge1(opt)}
                className={`min-h-[44px] px-4 py-2 rounded-xl font-display text-sm border transition cursor-pointer ${
                  right
                    ? 'bg-emerald-600/35 border-emerald-400 text-emerald-100'
                    : wrong
                      ? 'bg-rose-600/35 border-rose-400 text-rose-100'
                      : 'bg-[#120731] border-purple-400/35 text-white hover:border-amber-300'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {challenge1 === 'While Loop' && !isCompleted && (
          <p className="text-xs sm:text-sm font-bold text-amber-200 bg-amber-950/60 border border-amber-400/40 rounded-xl px-3 py-2">
            Look closely: Byte already knows the exact number is 5 cupcakes! Which loop is made for a known number of repeats?
          </p>
        )}
        {c1Right && (
          <p className="text-xs sm:text-sm font-bold text-emerald-200 bg-emerald-950/60 border border-emerald-400/40 rounded-xl px-3 py-2">
            ✅ Spot on! Collecting 5 cupcakes is a known count, so a For Loop is the cleanest choice.
          </p>
        )}
      </div>

      {/* Challenge 2 */}
      {(c1Right || challenge2 != null) && (
        <div className="bg-[#190b3e] border-2 border-cyan-400/40 rounded-2xl p-4 flex flex-col gap-2.5">
          <div className="text-xs font-mono text-cyan-300 font-bold uppercase">Challenge 2</div>
          <p className="font-display text-sm sm:text-base text-white">
            Byte must keep collecting cupcakes until the energy meter becomes full. Which loop is a natural choice?
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {['For Loop', 'While Loop'].map((opt) => {
              const picked = challenge2 === opt;
              const right = (picked && opt === 'While Loop') || (isCompleted && opt === 'While Loop');
              const wrong = picked && opt !== 'While Loop';
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChallenge2(opt)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl font-display text-sm border transition cursor-pointer ${
                    right
                      ? 'bg-emerald-600/35 border-emerald-400 text-emerald-100'
                      : wrong
                        ? 'bg-rose-600/35 border-rose-400 text-rose-100'
                        : 'bg-[#120731] border-purple-400/35 text-white hover:border-cyan-300'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {challenge2 === 'For Loop' && !isCompleted && (
            <p className="text-xs sm:text-sm font-bold text-amber-200 bg-amber-950/60 border border-amber-400/40 rounded-xl px-3 py-2">
              Not quite! Here Byte does not know the cupcake count ahead of time—Byte must keep checking whether the energy meter is full.
            </p>
          )}
          {c2Right && (
            <p className="text-xs sm:text-sm font-bold text-emerald-200 bg-emerald-950/60 border border-emerald-400/40 rounded-xl px-3 py-2">
              ✅ Exactly! Repeating until a condition changes (&ldquo;meter is full&rdquo;) is a natural job for a While Loop!
            </p>
          )}
        </div>
      )}

      {/* Completion Summary */}
      {allSolved && (
        <div className="bg-[#17093b]/95 border-2 border-amber-400/60 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left shadow-[0_0_24px_rgba(250,204,21,0.2)]">
          <MayaCharacter mood="celebrating" className="w-16 h-16 shrink-0" />
          <p className="font-display text-base sm:text-lg text-amber-200">
            Great work! You now know when to use a For Loop and when to use a While Loop.
          </p>
          <ByteCharacter mood="celebrating" className="w-16 h-16 shrink-0" />
        </div>
      )}
    </div>
  );
}
