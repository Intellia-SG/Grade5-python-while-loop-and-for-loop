import React, { useEffect, useRef, useState } from 'react';
import { Award, Check, Play, RotateCcw, Store } from 'lucide-react';
import { playChime } from '../../audio.js';
import { ByteCharacter, MayaCharacter } from '../shared/CharacterArt.jsx';

const CUSTOMER_FACES = ['👧', '👦', '🧑', '👩', '👨', '🧒', '👧🏽', '👦🏾'];
const SNACK_ICONS = ['🧁', '🍪', '🥨', '🍩'];

/**
 * Continuous Snack Shop Counter & Customer Queue shared across all 4 levels.
 */
function SnackShopCounter({
  queueCount,
  servedCount = 0,
  servingNow = false,
  byteMood = 'happy',
  stuckInfinite = false,
  statusText,
}) {
  const visibleQueue = Math.min(Math.max(queueCount, 0), 8);

  return (
    <div className="w-full bg-[#120731]/95 border-2 border-purple-400/40 rounded-3xl p-3.5 sm:p-5 flex flex-col gap-3 shadow-inner relative overflow-hidden">
      {/* Shop Sign Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex items-center gap-2 text-amber-300 font-display text-xs sm:text-sm">
          <Store className="w-4 h-4 shrink-0" />
          <span>BYTE&apos;S BUSY SNACK SHOP</span>
        </div>
        <span className="text-xs font-extrabold text-cyan-200 bg-cyan-950/70 border border-cyan-400/35 px-2.5 py-0.5 rounded-full">
          {statusText || `Served: ${servedCount}`}
        </span>
      </div>

      {/* Main Counter + Customer Queue */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        {/* Left: Byte behind Snack Counter */}
        <div className="sm:col-span-5 flex flex-col items-center justify-end bg-[#1b0e43]/85 border border-purple-400/30 rounded-2xl p-3 relative">
          <div className="flex items-center gap-2">
            <ByteCharacter mood={byteMood} className="w-16 h-16 sm:w-20 sm:h-20" />
            <div className="flex flex-col items-center gap-1">
              <span
                className={`text-2xl sm:text-3xl transition-transform duration-300 ${
                  servingNow ? 'scale-125 -translate-y-1' : ''
                }`}
                aria-hidden="true"
              >
                {servingNow ? '🧁✨' : '🧁'}
              </span>
              <span className="text-[11px] font-bold text-amber-200">
                {servingNow ? 'Serving!' : 'Counter'}
              </span>
            </div>
          </div>

          {/* Countertop */}
          <div className="w-full mt-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-700/70 via-indigo-700/70 to-purple-700/70 border border-purple-300/40 flex items-center justify-between text-xs sm:text-sm">
            <span className="tracking-widest" aria-hidden="true">
              {SNACK_ICONS.slice(0, 3).join(' ')}
            </span>
            <span className="text-amber-300 font-bold text-xs" aria-label="Cash register">
              🧾 Register
            </span>
          </div>
        </div>

        {/* Right: Customer Queue */}
        <div className="sm:col-span-7 flex flex-col gap-2 bg-[#160a38]/80 border border-purple-400/25 rounded-2xl p-3 min-h-[128px] justify-center">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span>Customer Queue</span>
            <span className="text-amber-300 font-display">
              {queueCount === 0 ? 'Queue Empty!' : `${queueCount} waiting`}
            </span>
          </div>

          {queueCount === 0 ? (
            <div className="py-4 flex flex-col items-center justify-center gap-1 text-center">
              <span className="text-2xl" aria-hidden="true">✨🪑✨</span>
              <span className="text-xs sm:text-sm font-extrabold text-emerald-300">
                No customers waiting!
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 py-1">
              {Array.from({ length: visibleQueue }).map((_, idx) => {
                const isFront = idx === 0;
                const face = CUSTOMER_FACES[idx % CUSTOMER_FACES.length];
                return (
                  <div
                    key={idx}
                    className={`flex flex-col items-center px-2.5 py-2 rounded-2xl border transition-all duration-300 ${
                      isFront && stuckInfinite
                        ? 'bg-rose-950/70 border-rose-400 animate-pulse'
                        : isFront && servingNow
                          ? 'bg-emerald-900/60 border-emerald-400 scale-105'
                          : isFront
                            ? 'bg-amber-400/15 border-amber-300/70'
                            : 'bg-[#1f1049] border-purple-400/30'
                    }`}
                  >
                    <span className="text-2xl sm:text-3xl leading-none" aria-hidden="true">
                      {face}
                    </span>
                    <span className="text-[10px] font-black text-slate-200 mt-1">
                      {isFront ? (servingNow ? 'Yum! 😊' : 'Next') : `#${idx + 1}`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   LEVEL 1: WHAT IS A LOOP? — SERVE THE CUSTOMERS!
   ========================================================================= */
export function Level1ServeCustomers({ isCompleted, onComplete }) {
  const [queue, setQueue] = useState(isCompleted ? 0 : 3);
  const [served, setServed] = useState(isCompleted ? 3 : 0);
  const [servingNow, setServingNow] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(isCompleted ? 0 : null);
  const serveTimerRef = useRef(null);

  const allServed = queue === 0;
  const answeredCorrectly = selectedAnswer === 0;

  useEffect(() => {
    return () => {
      if (serveTimerRef.current) clearTimeout(serveTimerRef.current);
    };
  }, []);

  const handleServe = () => {
    if (queue <= 0 || servingNow) return;
    setServingNow(true);
    playChime('star');
    serveTimerRef.current = setTimeout(() => {
      setQueue((q) => Math.max(0, q - 1));
      setServed((s) => s + 1);
      setServingNow(false);
    }, 320);
  };

  const handleAnswer = (idx) => {
    setSelectedAnswer(idx);
    if (idx === 0) {
      playChime('win');
      onComplete();
    } else {
      playChime('wrong');
    }
  };

  const handleReplay = () => {
    setQueue(3);
    setServed(0);
    setServingNow(false);
    setSelectedAnswer(null);
  };

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <SnackShopCounter
        queueCount={queue}
        servedCount={served}
        servingNow={servingNow}
        byteMood={allServed ? 'excited' : 'happy'}
      />

      {!allServed ? (
        <button
          type="button"
          disabled={servingNow}
          onClick={handleServe}
          className="btn-gold text-base sm:text-lg px-8 py-3 disabled:opacity-60"
        >
          <span>🧁</span>
          <span>Serve Customer</span>
        </button>
      ) : (
        <div className="w-full flex flex-col items-center gap-3 fade-in-up">
          {/* Discovery Question */}
          <div className="w-full bg-[#1a0a39]/90 border border-purple-400/40 rounded-2xl p-4 flex flex-col items-center gap-3">
            <p className="font-display text-base sm:text-lg text-amber-300">
              All 3 customers are happy! What did Byte do again and again?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
              {['Served customers', 'Changed the shop', 'Closed the door'].map((opt, idx) => {
                const isPicked = selectedAnswer === idx;
                const isRight = idx === 0;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleAnswer(idx)}
                    className={`min-h-[48px] px-4 py-2 rounded-2xl font-display text-sm sm:text-base border-2 transition cursor-pointer ${
                      answeredCorrectly && isRight
                        ? 'bg-emerald-600 text-white border-emerald-300'
                        : isPicked && !isRight
                          ? 'bg-amber-700 text-white border-amber-300'
                          : 'bg-[#140933] text-slate-100 border-purple-400/40 hover:border-amber-300'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {selectedAnswer != null && !answeredCorrectly && (
              <p className="text-xs sm:text-sm font-extrabold text-amber-200">
                Think about what Byte repeated 3 times for each customer in line!
              </p>
            )}
          </div>

          {/* Simple Explanation */}
          {answeredCorrectly && (
            <div className="w-full bg-emerald-950/80 border border-emerald-400/60 rounded-2xl p-4 text-left flex flex-col gap-1.5 fade-in-up">
              <p className="font-display text-base text-emerald-200">
                💡 A loop repeats the same instructions multiple times.
              </p>
              <p className="text-xs sm:text-sm font-bold text-slate-100">
                Instead of doing a totally different job each time, Byte repeated the exact same serving action 3 times!
              </p>
            </div>
          )}

          <button type="button" onClick={handleReplay} className="btn-secondary text-xs px-4 py-1.5">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay Level 1</span>
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   LEVEL 2: WHAT IS A WHILE LOOP? — KEEP SERVING WHILE CUSTOMERS WAIT!
   ========================================================================= */
export function Level2WhileCondition({ isCompleted, onComplete }) {
  const [startCount, setStartCount] = useState(3);
  const [queue, setQueue] = useState(isCompleted ? 0 : 3);
  const [served, setServed] = useState(isCompleted ? 3 : 0);
  const [running, setRunning] = useState(false);
  const [servingNow, setServingNow] = useState(false);
  const [finishedRun, setFinishedRun] = useState(isCompleted);

  const conditionTrue = queue > 0;

  useEffect(() => {
    if (!running) return undefined;
    if (queue <= 0) {
      setRunning(false);
      setServingNow(false);
      setFinishedRun(true);
      playChime('win');
      onComplete();
      return undefined;
    }

    setServingNow(true);
    const id = setTimeout(() => {
      playChime('star');
      setServingNow(false);
      setQueue((q) => Math.max(0, q - 1));
      setServed((s) => s + 1);
    }, 650);

    return () => clearTimeout(id);
  }, [running, queue, onComplete]);

  const handleAdjust = (delta) => {
    if (running) return;
    const next = Math.min(6, Math.max(1, startCount + delta));
    setStartCount(next);
    setQueue(next);
    setServed(0);
    setFinishedRun(false);
    playChime('tick');
  };

  const handleStart = () => {
    if (running) return;
    if (queue === 0) {
      setQueue(startCount);
      setServed(0);
    }
    setFinishedRun(false);
    playChime('step');
    setRunning(true);
  };

  const handleReset = () => {
    setRunning(false);
    setServingNow(false);
    setQueue(startCount);
    setServed(0);
    setFinishedRun(false);
  };

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <SnackShopCounter
        queueCount={queue}
        servedCount={served}
        servingNow={servingNow}
        byteMood={queue === 0 && finishedRun ? 'excited' : 'happy'}
      />

      {/* Condition Panel */}
      <div
        className={`w-full rounded-2xl border-2 px-4 py-3 flex flex-wrap items-center justify-between gap-2 transition-colors ${
          conditionTrue
            ? 'bg-emerald-950/60 border-emerald-400/70'
            : 'bg-rose-950/60 border-rose-400/65'
        }`}
      >
        <div className="text-left">
          <span className="text-xs font-mono text-slate-300 block">
            Condition Check: &ldquo;Are customers waiting?&rdquo;
          </span>
          <span className="font-display text-sm sm:text-base text-white">
            {conditionTrue
              ? 'TRUE – Customers are waiting.'
              : 'FALSE – Nobody is waiting.'}
          </span>
        </div>

        <span
          className={`px-3 py-1 rounded-full font-display text-xs sm:text-sm ${
            conditionTrue ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'
          }`}
        >
          {conditionTrue ? 'TRUE · Continue' : 'FALSE · Stop'}
        </span>
      </div>

      {/* Controls: Adjust starting customers + Start Serving */}
      <div className="w-full flex flex-wrap items-center justify-center gap-2.5">
        <div className="flex items-center gap-1.5 bg-[#1a0a39] border border-purple-400/40 rounded-full px-3 py-1">
          <span className="text-xs font-bold text-slate-200 mr-1">Start with:</span>
          <button
            type="button"
            disabled={running || startCount <= 1}
            onClick={() => handleAdjust(-1)}
            aria-label="Remove customer"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold disabled:opacity-35 cursor-pointer"
          >
            −
          </button>
          <span className="font-display text-base text-amber-300 w-6 text-center">{startCount}</span>
          <button
            type="button"
            disabled={running || startCount >= 6}
            onClick={() => handleAdjust(1)}
            aria-label="Add customer"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold disabled:opacity-35 cursor-pointer"
          >
            +
          </button>
        </div>

        <button
          type="button"
          disabled={running}
          onClick={handleStart}
          className="btn-gold text-sm sm:text-base px-6 py-2.5 disabled:opacity-55"
        >
          <Play className="w-4 h-4" />
          <span>{running ? 'Serving...' : finishedRun ? 'Run Again' : 'Start Serving'}</span>
        </button>

        {served > 0 && !running && (
          <button type="button" onClick={handleReset} className="btn-secondary text-xs px-4 py-2">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Python while Syntax Reveal */}
      {finishedRun && (
        <div className="w-full bg-[#1a0a39]/95 border border-cyan-400/50 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center text-left fade-in-up">
          <div className="md:col-span-5 bg-[#09041c] border border-cyan-400/40 rounded-xl p-3 font-mono text-xs sm:text-sm text-cyan-200">
            <pre className="m-0 whitespace-pre">
              {'while condition:\n    # repeat these instructions'}
            </pre>
          </div>
          <div className="md:col-span-7 flex flex-col gap-1">
            <p className="font-display text-sm sm:text-base text-amber-300">
              A while loop repeats instructions as long as a condition is True.
            </p>
            <ul className="text-xs font-bold text-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-1">
              <li>• <code className="text-cyan-300">while</code> means keep checking.</li>
              <li>• <code className="text-cyan-300">condition</code> decides whether to continue.</li>
              <li>• Indented lines are repeated.</li>
              <li>• <code className="text-rose-300">False</code> means stop.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   LEVEL 3: WHY DO WE NEED A WHILE LOOP? — THE BUSY SHOP!
   ========================================================================= */
export function Level3BusyShop({ isCompleted, onComplete }) {
  const [customerCount, setCustomerCount] = useState(3);
  const [activePanel, setActivePanel] = useState('A'); // 'A' | 'B'
  // Method A (manual) state
  const [aLeft, setALeft] = useState(isCompleted ? 0 : 3);
  const [aClicks, setAClicks] = useState(isCompleted ? 3 : 0);
  const [aServingNow, setAServingNow] = useState(false);
  // Method B (automatic while loop) state
  const [bLeft, setBLeft] = useState(isCompleted ? 0 : 3);
  const [bServed, setBServed] = useState(isCompleted ? 3 : 0);
  const [bRunning, setBRunning] = useState(false);
  const [bServingNow, setBServingNow] = useState(false);

  const aTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (aTimerRef.current) clearTimeout(aTimerRef.current);
    };
  }, []);

  // Controlled timer for Method B automatic serving (1 customer at a time)
  useEffect(() => {
    if (!bRunning) return undefined;
    if (bLeft <= 0) {
      setBRunning(false);
      setBServingNow(false);
      playChime('correct');
      return undefined;
    }

    setBServingNow(true);
    const id = setTimeout(() => {
      playChime('star');
      setBServingNow(false);
      setBLeft((left) => Math.max(0, left - 1));
      setBServed((s) => s + 1);
    }, 420);

    return () => clearTimeout(id);
  }, [bRunning, bLeft]);

  const aDone = aLeft === 0;
  const bDone = bLeft === 0 && !bRunning;
  const bothDone = aDone && bDone;

  // Mark Level 3 complete once student finishes both Method A and Method B
  useEffect(() => {
    if (bothDone) {
      onComplete();
    }
  }, [bothDone, onComplete]);

  const handleSelectCount = (n) => {
    if (bRunning || aServingNow) return;
    setCustomerCount(n);
    setALeft(n);
    setAClicks(0);
    setBLeft(n);
    setBServed(0);
    setBRunning(false);
    setBServingNow(false);
    playChime('tick');
  };

  const handleServeOneManual = () => {
    if (aLeft <= 0 || aServingNow || bRunning) return;
    setActivePanel('A');
    setAServingNow(true);
    playChime('star');
    aTimerRef.current = setTimeout(() => {
      setAServingNow(false);
      setALeft((left) => Math.max(0, left - 1));
      setAClicks((c) => c + 1);
    }, 240);
  };

  const handleStartAuto = () => {
    if (bRunning || bLeft <= 0 || aServingNow) return;
    setActivePanel('B');
    playChime('step');
    setBRunning(true);
  };

  const handleReplay = () => {
    if (aTimerRef.current) clearTimeout(aTimerRef.current);
    setCustomerCount(3);
    setActivePanel('A');
    setALeft(3);
    setAClicks(0);
    setAServingNow(false);
    setBLeft(3);
    setBServed(0);
    setBRunning(false);
    setBServingNow(false);
  };

  const displayQueue = activePanel === 'B' ? bLeft : aLeft;
  const displayServed = activePanel === 'B' ? bServed : aClicks;
  const displayServing = activePanel === 'B' ? bServingNow : aServingNow;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <SnackShopCounter
        queueCount={displayQueue}
        servedCount={displayServed}
        servingNow={displayServing}
        byteMood={displayQueue === 0 && displayServed > 0 ? 'excited' : 'happy'}
        statusText={
          activePanel === 'B'
            ? bRunning
              ? `Method B serving automatically (${bLeft} left)`
              : `Method B served ${bServed} of ${customerCount}`
            : `Method A: ${aLeft} ${aLeft === 1 ? 'customer' : 'customers'} left`
        }
      />

      {/* Customer Count Selection */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs font-extrabold text-slate-200">Choose customer count:</span>
        {[3, 5, 8].map((n) => (
          <button
            key={n}
            type="button"
            disabled={bRunning || aServingNow}
            onClick={() => handleSelectCount(n)}
            className={`min-h-[40px] px-4 py-1.5 rounded-full font-display text-xs sm:text-sm border transition cursor-pointer disabled:opacity-50 ${
              customerCount === n
                ? 'bg-amber-400 text-slate-950 border-white shadow-md'
                : 'bg-[#1a0a39] text-slate-200 border-purple-400/40 hover:border-amber-300'
            }`}
          >
            {n} Customers
          </button>
        ))}
      </div>

      {/* Side-by-Side Method A (Manual) vs Method B (Automatic While Loop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full text-left">
        {/* Method A – Without a Loop */}
        <div
          className={`bg-[#180c3b]/95 border-2 rounded-2xl p-4 flex flex-col justify-between gap-3 transition ${
            activePanel === 'A' ? 'border-amber-300/70' : 'border-purple-400/35'
          }`}
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm sm:text-base text-rose-300">
                Method A · Without a Loop
              </span>
              {aDone && <Check className="w-5 h-5 text-emerald-400 shrink-0" />}
            </div>

            <p className="text-xs sm:text-sm font-bold text-slate-100 leading-snug">
              Click once to serve one customer. Keep clicking until everyone is served!
            </p>

            <div className="bg-[#11072d] border border-purple-400/30 rounded-xl px-3 py-2 flex items-center justify-between text-xs font-extrabold">
              <span className="text-amber-300">
                {aDone
                  ? 'All customers served!'
                  : `${aLeft} ${aLeft === 1 ? 'customer' : 'customers'} left`}
              </span>
              <span className="text-slate-300">Clicks: {aClicks}/{customerCount}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={aDone || aServingNow || bRunning}
            onClick={handleServeOneManual}
            className="btn-secondary text-sm py-2.5 w-full disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span>🧁</span>
            <span>{aDone ? `All ${customerCount} Served` : 'Serve One Customer'}</span>
          </button>
        </div>

        {/* Method B – With a While Loop */}
        <div
          className={`bg-[#180c3b]/95 border-2 rounded-2xl p-4 flex flex-col justify-between gap-3 transition ${
            activePanel === 'B' ? 'border-cyan-400' : 'border-cyan-400/40'
          }`}
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm sm:text-base text-cyan-300">
                Method B · With a While Loop
              </span>
              {bDone && <Check className="w-5 h-5 text-emerald-400 shrink-0" />}
            </div>

            <p className="text-xs sm:text-sm font-bold text-slate-100 leading-snug">
              Click once and Byte keeps serving customers until nobody is waiting!
            </p>

            <div className="bg-[#11072d] border border-cyan-400/30 rounded-xl px-3 py-2 flex items-center justify-between text-xs font-extrabold">
              <span className="text-cyan-200">
                {bDone
                  ? 'All customers served!'
                  : `${bLeft} ${bLeft === 1 ? 'customer' : 'customers'} waiting`}
              </span>
              <span className="text-slate-300">
                {bRunning ? 'Serving automatically...' : bDone ? '1 click!' : 'Needs 1 click'}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={bDone || bRunning || aServingNow}
            onClick={handleStartAuto}
            className="btn-gold text-sm py-2.5 w-full disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4" />
            <span>
              {bRunning ? 'Serving...' : bDone ? `All ${customerCount} Served` : 'Start Serving'}
            </span>
          </button>
        </div>
      </div>

      {/* Short Comparison After Both Methods Complete */}
      {bothDone && (
        <div className="w-full bg-emerald-950/75 border-2 border-emerald-400/55 rounded-2xl p-4 flex flex-col gap-2.5 text-left fade-in-up">
          <p className="font-display text-sm sm:text-base text-amber-300">
            Notice the difference for {customerCount} customers:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm font-extrabold">
            <div className="bg-[#120731]/80 border border-purple-400/30 rounded-xl p-3 text-slate-100">
              <span className="text-rose-300 font-display block mb-0.5">Method A:</span>
              You repeat the action yourself ({customerCount} clicks).
            </div>
            <div className="bg-[#120731]/80 border border-cyan-400/35 rounded-xl p-3 text-slate-100">
              <span className="text-cyan-300 font-display block mb-0.5">Method B:</span>
              Byte repeats the action automatically (1 click).
            </div>
          </div>
          <p className="text-xs sm:text-sm font-extrabold text-emerald-100">
            💡 While loops are useful when we want to repeat something until a condition changes!
          </p>
          <button
            type="button"
            onClick={handleReplay}
            className="btn-secondary text-xs px-4 py-1.5 self-center mt-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay Level 3</span>
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   LEVEL 4: THE LOOP CHALLENGE — CAN BYTE RUN THE SHOP CORRECTLY?
   - Challenge A: The Never-Ending Shop (plain English, visual 3 -> 2 -> 1 -> 0)
   - Challenge B: The Empty Shop (Yes / No prediction, condition false at start)
   - Final Recap: 4 simple visual cards + WHILE LOOP EXPLORER award
   ========================================================================= */
export function Level4LoopChallenge({ isCompleted, onComplete }) {
  const [subStep, setSubStep] = useState(isCompleted ? 'recap' : 'A'); // 'A' | 'B' | 'recap'
  // Challenge A state
  const [aFixed, setAFixed] = useState(isCompleted);
  const [aQueue, setAQueue] = useState(isCompleted ? 0 : 3);
  const [aServed, setAServed] = useState(isCompleted ? 3 : 0);
  const [aRunning, setARunning] = useState(false);
  const [aStuckServing, setAStuckServing] = useState(false);
  const [aWrongChoice, setAWrongChoice] = useState(null);
  // Challenge B state
  const [bAnswer, setBAnswer] = useState(isCompleted ? 'No' : null);
  const [bChecking, setBChecking] = useState(false);
  const [bChecked, setBChecked] = useState(isCompleted);

  // Visual loop showing Byte repeatedly serving the first customer without removing anyone
  useEffect(() => {
    if (subStep !== 'A' || aFixed) {
      setAStuckServing(false);
      return undefined;
    }
    const id = setInterval(() => {
      setAStuckServing((prev) => !prev);
    }, 750);
    return () => clearInterval(id);
  }, [subStep, aFixed]);

  // Controlled timer showing queue dropping 3 -> 2 -> 1 -> 0 after Challenge A is solved
  useEffect(() => {
    if (subStep !== 'A' || !aRunning) return undefined;
    if (aQueue <= 0) {
      setARunning(false);
      playChime('win');
      return undefined;
    }
    const id = setTimeout(() => {
      playChime('star');
      setAQueue((q) => Math.max(0, q - 1));
      setAServed((s) => s + 1);
    }, 650);
    return () => clearTimeout(id);
  }, [subStep, aRunning, aQueue]);

  // Controlled timer for Challenge B: Byte checks empty queue and does not serve
  useEffect(() => {
    if (!bChecking) return undefined;
    const id = setTimeout(() => {
      setBChecking(false);
      setBChecked(true);
      playChime(bAnswer === 'No' ? 'win' : 'tick');
      onComplete();
    }, 500);
    return () => clearTimeout(id);
  }, [bChecking, bAnswer, onComplete]);

  const handleChooseReasonA = (idx) => {
    if (aFixed) return;
    if (idx === 0) {
      playChime('correct');
      setAWrongChoice(null);
      setAFixed(true);
      setAQueue(3);
      setAServed(0);
      setARunning(true);
    } else {
      playChime('wrong');
      setAWrongChoice(idx);
    }
  };

  const handleAnswerB = (choice) => {
    if (bChecking || bChecked) return;
    setBAnswer(choice);
    setBChecking(true);
    playChime('step');
  };

  const handleReplayAll = () => {
    setSubStep('A');
    setAFixed(false);
    setAQueue(3);
    setAServed(0);
    setARunning(false);
    setAStuckServing(false);
    setAWrongChoice(null);
    setBAnswer(null);
    setBChecking(false);
    setBChecked(false);
  };

  const challengeAOptions = [
    'Byte is not removing customers from the queue.',
    'Byte is serving too quickly.',
    'Byte needs more snacks.',
  ];

  const recapCards = [
    {
      num: '1',
      title: 'Check',
      text: 'Byte checks whether customers are waiting.',
      icon: '👀',
    },
    {
      num: '2',
      title: 'Repeat',
      text: 'Byte keeps serving while customers are waiting.',
      icon: '🔄',
    },
    {
      num: '3',
      title: 'Update',
      text: 'Byte removes each customer after serving.',
      icon: '✅',
    },
    {
      num: '4',
      title: 'Stop',
      text: 'Byte stops when nobody is waiting.',
      icon: '🛑',
    },
  ];

  return (
    <div className="w-full flex flex-col items-center gap-4">
      {/* Challenge Stepper */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {[
          { key: 'A', label: 'Challenge A · Never-Ending Shop' },
          { key: 'B', label: 'Challenge B · Empty Shop' },
          { key: 'recap', label: 'Final Recap' },
        ].map((tab) => {
          const active = subStep === tab.key;
          const locked =
            (tab.key === 'B' && !aFixed) ||
            (tab.key === 'recap' && !bChecked);
          return (
            <button
              key={tab.key}
              type="button"
              disabled={locked}
              onClick={() => setSubStep(tab.key)}
              className={`min-h-[38px] px-3.5 py-1 rounded-full font-display text-xs border transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                active
                  ? 'bg-amber-400 text-slate-950 border-white'
                  : 'bg-[#1a0a39] text-slate-200 border-purple-400/35'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* CHALLENGE A – THE NEVER-ENDING SHOP */}
      {subStep === 'A' && (
        <div className="w-full flex flex-col items-center gap-3 fade-in-up">
          <SnackShopCounter
            queueCount={aQueue}
            servedCount={aServed}
            servingNow={aFixed ? aRunning : aStuckServing}
            stuckInfinite={!aFixed}
            byteMood={!aFixed ? 'dizzy' : aQueue === 0 ? 'excited' : 'happy'}
            statusText={
              !aFixed
                ? 'Byte keeps serving, but the queue never gets smaller!'
                : aQueue === 0
                  ? 'Finished! Queue: 3 → 2 → 1 → 0'
                  : `Removing served customer... ${aQueue} waiting`
            }
          />

          {/* Simple Status Banner */}
          {!aFixed ? (
            <div className="w-full bg-[#1a0a39]/90 border border-rose-400/45 rounded-2xl p-4 flex flex-col items-center gap-3">
              <p className="font-display text-base sm:text-lg text-amber-300">
                Why can&apos;t Byte finish serving everyone?
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
                {challengeAOptions.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleChooseReasonA(idx)}
                    className={`min-h-[52px] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold border-2 transition cursor-pointer ${
                      aWrongChoice === idx
                        ? 'bg-amber-700 text-white border-amber-300'
                        : 'bg-[#120731] hover:bg-[#2a1765] text-white border-purple-400/45 hover:border-amber-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {aWrongChoice != null && (
                <p className="text-xs sm:text-sm font-extrabold text-amber-200">
                  Look at the customer queue above—why is the number of waiting customers still 3?
                </p>
              )}
            </div>
          ) : (
            <div className="w-full bg-emerald-950/75 border-2 border-emerald-400/55 rounded-2xl p-4 flex flex-col gap-2.5 text-left fade-in-up">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-sm sm:text-base text-emerald-200">
                  ✅ After serving a customer, Byte must remove that customer from the queue.
                </p>
                <span className="px-3 py-1 rounded-full bg-[#120731] border border-emerald-400/50 font-display text-xs text-amber-300">
                  Queue: 3 → 2 → 1 → 0
                </span>
              </div>

              {!aRunning && aQueue === 0 && (
                <>
                  <p className="text-xs sm:text-sm font-bold text-slate-100">
                    Great! Byte now knows when to stop. If the queue never changes, Byte may keep working forever!
                  </p>
                  <div className="bg-[#160a38] border border-purple-400/40 rounded-xl p-3">
                    <span className="font-display text-sm text-amber-300 block">
                      Infinite Loop
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-200">
                      An infinite loop happens when something keeps repeating and never stops.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubStep('B')}
                    className="btn-gold text-sm px-5 py-2 self-end"
                  >
                    Next: Challenge B →
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* CHALLENGE B – THE EMPTY SHOP */}
      {subStep === 'B' && (
        <div className="w-full flex flex-col items-center gap-3 fade-in-up">
          <SnackShopCounter
            queueCount={0}
            servedCount={0}
            byteMood="curious"
            statusText={
              bChecking
                ? 'Byte is checking the queue...'
                : bChecked
                  ? 'Nobody is waiting · Byte did not serve!'
                  : 'Empty shop · 0 customers waiting'
            }
          />

          {!bChecked ? (
            <div className="w-full bg-[#1a0a39]/90 border border-purple-400/40 rounded-2xl p-4 flex flex-col items-center gap-3">
              <p className="font-display text-base sm:text-lg text-amber-300">
                {bChecking
                  ? 'Byte checks the queue... Nobody is waiting!'
                  : 'There are no customers waiting. Should Byte start serving?'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-sm">
                <button
                  type="button"
                  disabled={bChecking}
                  onClick={() => handleAnswerB('Yes')}
                  className="btn-secondary text-sm py-2.5 disabled:opacity-50"
                >
                  Yes
                </button>
                <button
                  type="button"
                  disabled={bChecking}
                  onClick={() => handleAnswerB('No')}
                  className="btn-gold text-sm py-2.5 disabled:opacity-50"
                >
                  No
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full bg-emerald-950/75 border-2 border-emerald-400/55 rounded-2xl p-4 flex flex-col gap-2 text-left fade-in-up">
              <p className="font-display text-sm sm:text-base text-amber-300">
                {bAnswer === 'No'
                  ? '✅ Correct! When there are no customers, Byte has no reason to start serving.'
                  : 'Byte checked the queue and saw nobody was waiting, so Byte did not start! When there are no customers, Byte has no reason to start serving.'}
              </p>
              <p className="text-xs sm:text-sm font-bold text-slate-100">
                💡 A while loop only starts when its condition is true. If the condition is false at the beginning, the loop does not run.
              </p>
              <button
                type="button"
                onClick={() => setSubStep('recap')}
                className="btn-gold text-sm px-5 py-2 self-end"
              >
                See Final Recap →
              </button>
            </div>
          )}
        </div>
      )}

      {/* FINAL RECAP – 4 SIMPLE VISUAL CARDS + AWARD */}
      {subStep === 'recap' && (
        <div className="w-full bg-[#180c3b]/95 border-2 border-amber-400/60 rounded-3xl p-4 sm:p-5 flex flex-col items-center gap-4 text-center fade-in-up">
          <div className="flex items-center justify-center gap-3">
            <MayaCharacter mood="happy" className="w-14 h-14" />
            <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-[0_0_20px_rgba(250,204,21,0.65)]">
              <Award className="w-7 h-7" />
            </div>
            <ByteCharacter mood="excited" className="w-14 h-14" />
          </div>

          <span className="px-4 py-1 rounded-full bg-amber-400/20 border border-amber-300 text-amber-300 font-display text-xs sm:text-sm tracking-wide">
            🏅 WHILE LOOP EXPLORER
          </span>

          <p className="font-display text-base sm:text-lg text-white">
            Maya: &ldquo;Excellent! You helped Byte understand how while loops work!&rdquo;
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left">
            {recapCards.map((card) => (
              <div
                key={card.num}
                className="bg-[#11072d] border border-purple-400/40 rounded-2xl p-3.5 flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-purple-600/35 border border-purple-300/50 flex items-center justify-center text-lg shrink-0">
                  {card.icon}
                </div>
                <div>
                  <p className="font-display text-sm text-amber-300">
                    {card.num}. {card.title}:
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-slate-100 leading-snug mt-0.5">
                    {card.text}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <button type="button" onClick={handleReplayAll} className="btn-secondary text-xs px-4 py-1.5">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay Level 4</span>
          </button>
        </div>
      )}
    </div>
  );
}
