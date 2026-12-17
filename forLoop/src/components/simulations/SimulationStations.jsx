import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { ByteCharacter, CUPCAKE_PALETTES, CupcakeIcon } from '../shared/CharacterArt.jsx';
import { SIMULATION_STATIONS } from '../../data/simulationData.js';
import { playChime } from '../../audio.js';

function CodeTracer({ lines, activeLine }) {
  return (
    <div className="bg-[#0b0420] border border-cyan-400/35 rounded-2xl p-3 font-mono text-xs sm:text-[13px] text-left overflow-x-auto">
      {lines.map((line, idx) => {
        const isCurrent = activeLine === idx;
        return (
          <div
            key={idx}
            className={`px-2.5 py-1 rounded-lg transition-colors flex items-center gap-2 ${
              isCurrent
                ? 'bg-amber-400/25 text-amber-200 border-l-4 border-amber-400 font-bold'
                : 'text-cyan-100/85'
            }`}
          >
            <span className="text-[10px] text-slate-500 w-4 select-none shrink-0">{idx + 1}</span>
            <pre className="whitespace-pre font-mono">{line}</pre>
          </div>
        );
      })}
    </div>
  );
}

function SimControls({ running, finished, onPlayPause, onStep, onReset }) {
  return (
    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
      <button
        type="button"
        onClick={onPlayPause}
        className="btn-gold text-xs sm:text-sm px-4 py-2"
      >
        {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
        <span>{running ? 'Pause' : finished ? 'Replay' : 'Play'}</span>
      </button>
      <button
        type="button"
        disabled={running || finished}
        onClick={onStep}
        className="btn-secondary text-xs sm:text-sm px-4 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <StepForward className="w-4 h-4" />
        <span>Step</span>
      </button>
      <button
        type="button"
        onClick={onReset}
        className="min-h-[40px] px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-display text-white cursor-pointer transition inline-flex items-center gap-1.5"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>Reset</span>
      </button>
    </div>
  );
}

/* ============================================================================
   STATION 1: 5-Cupcake Collector (for turn in range(1, target + 1):)
   ============================================================================ */
export function Station1CupcakeCollector({ isCompleted, onComplete }) {
  const station = SIMULATION_STATIONS[0];
  const [target, setTarget] = useState(5);
  const [turn, setTurn] = useState(0); // 0 = before start, 1..target = collecting, > target = done
  const [stepPhase, setStepPhase] = useState(0); // 0=init, 1=for header, 2=collect, 3=print, 4=done
  const [outputs, setOutputs] = useState([]);
  const [running, setRunning] = useState(false);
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
    setRunning(false);
  };

  const reset = (nextTarget = target) => {
    stopTimer();
    setTurn(0);
    setStepPhase(0);
    setOutputs([]);
    if (nextTarget !== target) setTarget(nextTarget);
  };

  const advanceStep = (curTurn, curPhase) => {
    if (curPhase === 0) {
      playChime('tick');
      return { nextTurn: 1, nextPhase: 1, addOut: null, done: false };
    }
    if (curPhase === 1) {
      if (curTurn <= target) {
        playChime('step');
        return { nextTurn: curTurn, nextPhase: 2, addOut: null, done: false };
      }
      playChime('win');
      return { nextTurn: curTurn, nextPhase: 4, addOut: 'Basket complete!', done: true };
    }
    if (curPhase === 2) {
      playChime('tick');
      return {
        nextTurn: curTurn,
        nextPhase: 3,
        addOut: `Collected: ${curTurn} of ${target}`,
        done: false,
      };
    }
    if (curPhase === 3) {
      const upcoming = curTurn + 1;
      if (upcoming <= target) {
        playChime('tick');
        return { nextTurn: upcoming, nextPhase: 1, addOut: null, done: false };
      }
      playChime('win');
      return { nextTurn: target, nextPhase: 4, addOut: 'Basket complete!', done: true };
    }
    return { nextTurn: curTurn, nextPhase: 4, addOut: null, done: true };
  };

  const stepRef = useRef({ turn, stepPhase });
  stepRef.current = { turn, stepPhase };

  const handleStep = () => {
    const res = advanceStep(stepRef.current.turn, stepRef.current.stepPhase);
    setTurn(res.nextTurn);
    setStepPhase(res.nextPhase);
    if (res.addOut) setOutputs((prev) => [...prev, res.addOut]);
    if (res.done) {
      stopTimer();
      onComplete?.();
    }
  };

  const handlePlayPause = () => {
    if (running) {
      stopTimer();
      return;
    }
    let curTurn = stepPhase === 4 ? 0 : turn;
    let curPhase = stepPhase === 4 ? 0 : stepPhase;
    if (stepPhase === 4) {
      setTurn(0);
      setStepPhase(0);
      setOutputs([]);
    }
    setRunning(true);
    timerRef.current = setInterval(() => {
      const res = advanceStep(curTurn, curPhase);
      curTurn = res.nextTurn;
      curPhase = res.nextPhase;
      setTurn(curTurn);
      setStepPhase(curPhase);
      if (res.addOut) setOutputs((prev) => [...prev, res.addOut]);
      if (res.done) {
        stopTimer();
        onComplete?.();
      }
    }, 480);
  };

  const activeLine =
    stepPhase === 0 ? 0 : stepPhase === 1 ? 1 : stepPhase === 2 ? 2 : stepPhase === 3 ? 3 : 4;
  const collectedDisplay = stepPhase === 0 ? 0 : stepPhase === 4 ? target : stepPhase >= 2 ? turn : Math.max(0, turn - 1);
  const codeLines = [
    `target = ${target}`,
    ...station.codeLines.slice(1),
  ];

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#160a38] border border-cyan-400/35 rounded-2xl px-4 py-2.5">
        <span className="text-xs sm:text-sm font-bold text-cyan-200">
          Set Target Cupcakes ({station.minTarget}–{station.maxTarget}):
        </span>
        <div className="flex gap-1.5">
          {[3, 5, 6, 7].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => reset(val)}
              className={`min-w-[38px] min-h-[36px] px-3 rounded-full font-mono text-xs font-bold border cursor-pointer transition ${
                target === val
                  ? 'bg-cyan-400 text-slate-950 border-white'
                  : 'bg-[#110630] text-cyan-200 border-cyan-400/40'
              }`}
            >
              {val}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Visual Basket */}
        <div className="lg:col-span-5 bg-[#120731] border border-purple-400/35 rounded-2xl p-4 flex flex-col items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ByteCharacter mood={stepPhase === 4 ? 'celebrating' : running ? 'excited' : 'happy'} className="w-20 h-20" />
            <div className="text-left">
              <div className="font-display text-sm text-amber-300">
                Collected: {collectedDisplay} / {target}
              </div>
              <div className="text-xs font-mono text-cyan-200 mt-0.5">
                {stepPhase === 4 ? 'Loop finished!' : stepPhase === 0 ? 'Ready to start' : `Turn ${turn} of ${target}`}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2 bg-[#0c0420] border border-white/10 rounded-2xl p-3 w-full">
            {Array.from({ length: target }).map((_, idx) => (
              <CupcakeIcon
                key={idx}
                paletteIndex={idx % CUPCAKE_PALETTES.length}
                collected={idx < collectedDisplay}
                className="w-8 h-8 transition-transform duration-300"
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 w-full text-center font-mono text-xs">
            <div className="bg-[#1b0e43] rounded-xl p-2 border border-purple-400/30">
              <div className="text-slate-400 text-[10px]">target</div>
              <div className="text-amber-300 font-bold">{target}</div>
            </div>
            <div className="bg-[#1b0e43] rounded-xl p-2 border border-purple-400/30">
              <div className="text-slate-400 text-[10px]">turn</div>
              <div className="text-cyan-200 font-bold">{stepPhase === 0 ? '-' : turn}</div>
            </div>
            <div className="bg-[#1b0e43] rounded-xl p-2 border border-purple-400/30">
              <div className="text-slate-400 text-[10px]">status</div>
              <div className="text-emerald-300 font-bold">
                {stepPhase === 4 ? 'Done' : stepPhase === 0 ? 'Idle' : 'Looping'}
              </div>
            </div>
          </div>
        </div>

        {/* Code + Output */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <CodeTracer lines={codeLines} activeLine={activeLine} />
          <div className="bg-[#0b0420] border border-emerald-400/30 rounded-2xl p-3 text-left min-h-[112px]">
            <div className="text-[11px] font-mono text-emerald-300 uppercase mb-1">
              Simulated Output
            </div>
            <div className="font-mono text-xs text-emerald-100 space-y-0.5 max-h-[96px] overflow-y-auto">
              {outputs.length === 0 ? (
                <span className="text-slate-500">Click Play or Step to run...</span>
              ) : (
                outputs.map((line, i) => <div key={i}>{line}</div>)
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <SimControls
          running={running}
          finished={stepPhase === 4}
          onPlayPause={handlePlayPause}
          onStep={handleStep}
          onReset={() => reset(target)}
        />
        {(stepPhase === 4 || isCompleted) && (
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-300">
            <CheckCircle2 className="w-4 h-4" /> Station 1 Verified!
          </span>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   STATION 2: Flavor Box Packer (for flavor in box:)
   ============================================================================ */
export function Station2BoxPacker({ isCompleted, onComplete }) {
  const station = SIMULATION_STATIONS[1];
  const flavors = station.flavors;
  const [idx, setIdx] = useState(-1); // -1 = init, 0..3 = packing item
  const [phase, setPhase] = useState('init'); // 'init' | 'head' | 'add' | 'print' | 'done'
  const [packed, setPacked] = useState(0);
  const [outputs, setOutputs] = useState([]);
  const [running, setRunning] = useState(false);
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
    setRunning(false);
  };

  const reset = () => {
    stopTimer();
    setIdx(-1);
    setPhase('init');
    setPacked(0);
    setOutputs([]);
  };

  const stepState = (curIdx, curPhase, curPacked) => {
    if (curPhase === 'init') {
      playChime('tick');
      return { idx: 0, phase: 'head', packed: 0, out: null, done: false };
    }
    if (curPhase === 'head') {
      playChime('step');
      return { idx: curIdx, phase: 'add', packed: curPacked + 1, out: null, done: false };
    }
    if (curPhase === 'add') {
      playChime('tick');
      return {
        idx: curIdx,
        phase: 'print',
        packed: curPacked,
        out: `Box slot ${curPacked} : ${flavors[curIdx]}`,
        done: false,
      };
    }
    if (curPhase === 'print') {
      const next = curIdx + 1;
      if (next < flavors.length) {
        playChime('tick');
        return { idx: next, phase: 'head', packed: curPacked, out: null, done: false };
      }
      playChime('win');
      return {
        idx: curIdx,
        phase: 'done',
        packed: curPacked,
        out: `Box sealed with ${curPacked} cupcakes!`,
        done: true,
      };
    }
    return { idx: curIdx, phase: 'done', packed: curPacked, out: null, done: true };
  };

  const curRef = useRef({ idx, phase, packed });
  curRef.current = { idx, phase, packed };

  const handleStep = () => {
    const res = stepState(curRef.current.idx, curRef.current.phase, curRef.current.packed);
    setIdx(res.idx);
    setPhase(res.phase);
    setPacked(res.packed);
    if (res.out) setOutputs((prev) => [...prev, res.out]);
    if (res.done) {
      stopTimer();
      onComplete?.();
    }
  };

  const handlePlayPause = () => {
    if (running) {
      stopTimer();
      return;
    }
    let s =
      phase === 'done'
        ? { idx: -1, phase: 'init', packed: 0 }
        : { idx, phase, packed };
    if (phase === 'done') {
      setIdx(-1);
      setPhase('init');
      setPacked(0);
      setOutputs([]);
    }
    setRunning(true);
    timerRef.current = setInterval(() => {
      const res = stepState(s.idx, s.phase, s.packed);
      s = { idx: res.idx, phase: res.phase, packed: res.packed };
      setIdx(res.idx);
      setPhase(res.phase);
      setPacked(res.packed);
      if (res.out) setOutputs((prev) => [...prev, res.out]);
      if (res.done) {
        stopTimer();
        onComplete?.();
      }
    }, 460);
  };

  const activeLine =
    phase === 'init' ? 0 : phase === 'head' ? 2 : phase === 'add' ? 3 : phase === 'print' ? 4 : 5;

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5 bg-[#120731] border border-purple-400/35 rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center gap-3">
            <ByteCharacter mood={phase === 'done' ? 'celebrating' : 'happy'} className="w-16 h-16" />
            <div className="text-left">
              <div className="font-display text-sm text-amber-300">
                flavor = {idx >= 0 ? `"${flavors[idx]}"` : 'not started'}
              </div>
              <div className="text-xs font-mono text-pink-200">packed = {packed} of 4</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {flavors.map((fl, i) => {
              const isPacked = i < packed;
              const isNow = i === idx && phase !== 'done';
              return (
                <div
                  key={fl}
                  className={`p-2.5 rounded-xl border flex items-center gap-2 transition-all ${
                    isNow
                      ? 'bg-amber-400/20 border-amber-300'
                      : isPacked
                        ? 'bg-emerald-500/20 border-emerald-400'
                        : 'bg-[#0c0420] border-white/15 opacity-75'
                  }`}
                >
                  <CupcakeIcon paletteIndex={i} collected={isPacked} className="w-7 h-7" />
                  <span className="font-display text-xs text-white">{fl}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-3">
          <CodeTracer lines={station.codeLines} activeLine={activeLine} />
          <div className="bg-[#0b0420] border border-emerald-400/30 rounded-2xl p-3 text-left min-h-[112px]">
            <div className="text-[11px] font-mono text-emerald-300 uppercase mb-1">
              Simulated Output
            </div>
            <div className="font-mono text-xs text-emerald-100 space-y-0.5 max-h-[96px] overflow-y-auto">
              {outputs.length === 0 ? (
                <span className="text-slate-500">Click Play or Step to run...</span>
              ) : (
                outputs.map((line, i) => <div key={i}>{line}</div>)
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <SimControls
          running={running}
          finished={phase === 'done'}
          onPlayPause={handlePlayPause}
          onStep={handleStep}
          onReset={reset}
        />
        {(phase === 'done' || isCompleted) && (
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-300">
            <CheckCircle2 className="w-4 h-4" /> Station 2 Verified!
          </span>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   STATION 3: 3-Customer Delivery Cart (for stop in range(1, 4):)
   ============================================================================ */
export function Station3DeliveryCounter({ isCompleted, onComplete }) {
  const station = SIMULATION_STATIONS[2];
  const [stopNum, setStopNum] = useState(0);
  const [delivered, setDelivered] = useState(0);
  const [phase, setPhase] = useState('init'); // 'init' | 'head' | 'add' | 'print' | 'done'
  const [outputs, setOutputs] = useState([]);
  const [running, setRunning] = useState(false);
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
    setRunning(false);
  };

  const reset = () => {
    stopTimer();
    setStopNum(0);
    setDelivered(0);
    setPhase('init');
    setOutputs([]);
  };

  const stepState = (curStop, curPhase, curDelivered) => {
    if (curPhase === 'init') {
      playChime('tick');
      return { stopNum: 1, phase: 'head', delivered: 0, out: null, done: false };
    }
    if (curPhase === 'head') {
      playChime('step');
      return { stopNum: curStop, phase: 'add', delivered: curDelivered + 2, out: null, done: false };
    }
    if (curPhase === 'add') {
      playChime('tick');
      return {
        stopNum: curStop,
        phase: 'print',
        delivered: curDelivered,
        out: `Stop ${curStop} -> delivered: ${curDelivered}`,
        done: false,
      };
    }
    if (curPhase === 'print') {
      const nextStop = curStop + 1;
      if (nextStop <= 3) {
        playChime('tick');
        return { stopNum: nextStop, phase: 'head', delivered: curDelivered, out: null, done: false };
      }
      playChime('win');
      return {
        stopNum: 3,
        phase: 'done',
        delivered: curDelivered,
        out: 'All 3 stops finished!',
        done: true,
      };
    }
    return { stopNum: curStop, phase: 'done', delivered: curDelivered, out: null, done: true };
  };

  const curRef = useRef({ stopNum, phase, delivered });
  curRef.current = { stopNum, phase, delivered };

  const handleStep = () => {
    const res = stepState(curRef.current.stopNum, curRef.current.phase, curRef.current.delivered);
    setStopNum(res.stopNum);
    setPhase(res.phase);
    setDelivered(res.delivered);
    if (res.out) setOutputs((prev) => [...prev, res.out]);
    if (res.done) {
      stopTimer();
      onComplete?.();
    }
  };

  const handlePlayPause = () => {
    if (running) {
      stopTimer();
      return;
    }
    let s =
      phase === 'done'
        ? { stopNum: 0, phase: 'init', delivered: 0 }
        : { stopNum, phase, delivered };
    if (phase === 'done') {
      setStopNum(0);
      setPhase('init');
      setDelivered(0);
      setOutputs([]);
    }
    setRunning(true);
    timerRef.current = setInterval(() => {
      const res = stepState(s.stopNum, s.phase, s.delivered);
      s = { stopNum: res.stopNum, phase: res.phase, delivered: res.delivered };
      setStopNum(res.stopNum);
      setPhase(res.phase);
      setDelivered(res.delivered);
      if (res.out) setOutputs((prev) => [...prev, res.out]);
      if (res.done) {
        stopTimer();
        onComplete?.();
      }
    }, 480);
  };

  const activeLine =
    phase === 'init' ? 0 : phase === 'head' ? 1 : phase === 'add' ? 2 : phase === 'print' ? 3 : 4;

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5 bg-[#120731] border border-purple-400/35 rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center gap-3">
            <ByteCharacter mood={phase === 'done' ? 'celebrating' : 'happy'} className="w-16 h-16" />
            <div className="text-left">
              <div className="font-display text-sm text-amber-300">
                total_delivered = {delivered} cupcakes
              </div>
              <div className="text-xs font-mono text-cyan-200">
                stop = {stopNum === 0 ? '-' : stopNum} of 3
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((stop) => {
              const reached = delivered >= stop * 2;
              const isActive = stop === stopNum && phase !== 'done' && phase !== 'init';
              return (
                <div
                  key={stop}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1 ${
                    isActive
                      ? 'bg-amber-400/20 border-amber-300'
                      : reached
                        ? 'bg-emerald-500/20 border-emerald-400'
                        : 'bg-[#0c0420] border-white/15 opacity-75'
                  }`}
                >
                  <span className="font-display text-xs text-white">Stop {stop}</span>
                  <div className="flex gap-1">
                    <CupcakeIcon paletteIndex={stop} collected={reached} className="w-5 h-5" />
                    <CupcakeIcon paletteIndex={stop + 1} collected={reached} className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono text-amber-200">+2 cupcakes</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-3">
          <CodeTracer lines={station.codeLines} activeLine={activeLine} />
          <div className="bg-[#0b0420] border border-emerald-400/30 rounded-2xl p-3 text-left min-h-[112px]">
            <div className="text-[11px] font-mono text-emerald-300 uppercase mb-1">
              Simulated Output
            </div>
            <div className="font-mono text-xs text-emerald-100 space-y-0.5 max-h-[96px] overflow-y-auto">
              {outputs.length === 0 ? (
                <span className="text-slate-500">Click Play or Step to run...</span>
              ) : (
                outputs.map((line, i) => <div key={i}>{line}</div>)
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <SimControls
          running={running}
          finished={phase === 'done'}
          onPlayPause={handlePlayPause}
          onStep={handleStep}
          onReset={reset}
        />
        {(phase === 'done' || isCompleted) && (
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-300">
            <CheckCircle2 className="w-4 h-4" /> Station 3 Verified!
          </span>
        )}
      </div>
    </div>
  );
}
