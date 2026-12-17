import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { playChime } from '../../audio.js';
import { ByteCharacter } from '../shared/CharacterArt.jsx';

function CodePanel({ lines, activeLine, errorLine = null }) {
  return (
    <div className="bg-[#09041c] border border-cyan-400/40 rounded-2xl p-3 sm:p-4 font-mono text-xs sm:text-sm overflow-x-auto">
      {lines.map((line, idx) => {
        const isCurrent = activeLine === idx;
        const isErr = errorLine === idx;
        return (
          <div
            key={idx}
            className={`flex items-center gap-2.5 px-2.5 py-1 rounded-lg transition-colors ${
              isCurrent
                ? 'bg-amber-400/25 border-l-4 border-amber-400 text-amber-200 font-bold'
                : isErr
                  ? 'bg-rose-500/20 border-l-4 border-rose-400 text-rose-200'
                  : 'text-cyan-200'
            }`}
          >
            <span className="text-[11px] text-slate-500 w-4 text-right select-none shrink-0">
              {idx + 1}
            </span>
            <pre className="m-0 whitespace-pre font-mono">{line || ' '}</pre>
          </div>
        );
      })}
    </div>
  );
}

function ControlBar({ playing, finished, onPlayPause, onStep, onReset }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={finished}
        onClick={onPlayPause}
        className="btn-gold text-xs sm:text-sm px-4 py-2 disabled:opacity-45 disabled:cursor-not-allowed"
      >
        {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        <span>{playing ? 'Pause' : 'Play'}</span>
      </button>
      <button
        type="button"
        disabled={playing || finished}
        onClick={onStep}
        className="min-h-[44px] px-4 py-2 rounded-full bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/60 text-cyan-200 font-display text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition"
      >
        <StepForward className="w-4 h-4" />
        <span>Step</span>
      </button>
      <button
        type="button"
        onClick={onReset}
        className="btn-secondary text-xs sm:text-sm px-4 py-2"
      >
        <RotateCcw className="w-4 h-4" />
        <span>Reset</span>
      </button>
    </div>
  );
}

/* =========================================================================
   STATION 1: THE MAGICAL WATER TANK
   ========================================================================= */
export function Station1WaterTank({ isCompleted, onComplete }) {
  const [target, setTarget] = useState(5);
  const [stepIndex, setStepIndex] = useState(0); // 0 = before init
  const [playing, setPlaying] = useState(false);

  // Build deterministic Python execution trace for water = 0; while water < target: water += 1; print(water)
  const trace = React.useMemo(() => {
    const frames = [
      { line: -1, water: '—', cond: 'Ready', iteration: 0, output: [], status: 'Ready' },
      { line: 0, water: 0, cond: 'Not checked yet', iteration: 0, output: [], status: 'Initialized water = 0' },
    ];
    let w = 0;
    let iter = 0;
    let out = [];
    while (w < target) {
      frames.push({
        line: 2,
        water: w,
        cond: `${w} < ${target} → True`,
        iteration: iter + 1,
        output: [...out],
        status: 'Condition True · Entering body',
      });
      iter += 1;
      w += 1;
      frames.push({
        line: 3,
        water: w,
        cond: 'Running body',
        iteration: iter,
        output: [...out],
        status: `Updated water to ${w}`,
      });
      out = [...out, String(w)];
      frames.push({
        line: 4,
        water: w,
        cond: 'Running body',
        iteration: iter,
        output: [...out],
        status: `Printed ${w}`,
      });
    }
    frames.push({
      line: 2,
      water: w,
      cond: `${w} < ${target} → False`,
      iteration: iter,
      output: [...out],
      status: 'Stopped! Condition became False',
      done: true,
    });
    return frames;
  }, [target]);

  const current = trace[Math.min(stepIndex, trace.length - 1)];
  const finished = stepIndex >= trace.length - 1;

  const advance = () => {
    setStepIndex((prev) => {
      const next = Math.min(prev + 1, trace.length - 1);
      const frame = trace[next];
      if (frame.line === 3) playChime('water');
      else if (frame.done) {
        playChime('win');
        onComplete();
      } else {
        playChime('tick');
      }
      if (next >= trace.length - 1) setPlaying(false);
      return next;
    });
  };

  useEffect(() => {
    if (!playing || finished) return undefined;
    const id = setInterval(advance, 550);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, finished, trace]);

  const reset = (newTarget = target) => {
    setPlaying(false);
    setTarget(newTarget);
    setStepIndex(0);
  };

  const waterNum = typeof current.water === 'number' ? current.water : 0;
  const codeLines = [
    'water = 0',
    '',
    `while water < ${target}:`,
    '    water += 1',
    '    print(water)',
  ];

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Target Level Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#11072d] border border-cyan-400/35 rounded-2xl px-4 py-2.5">
        <span className="text-xs sm:text-sm font-extrabold text-cyan-200">
          Target Tank Level: <strong className="text-amber-300">{target}</strong>
        </span>
        <div className="flex items-center gap-1.5">
          {[3, 5, 7].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => reset(lvl)}
              className={`min-h-[34px] px-3 py-1 rounded-full font-display text-xs cursor-pointer transition border ${
                target === lvl
                  ? 'bg-cyan-400 text-slate-950 border-white'
                  : 'bg-[#1a0a39] text-slate-200 border-purple-400/40 hover:border-cyan-300'
              }`}
            >
              Target {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        {/* Code + Controls */}
        <div className="md:col-span-7 flex flex-col gap-3">
          <CodePanel lines={codeLines} activeLine={current.line} />
          <ControlBar
            playing={playing}
            finished={finished}
            onPlayPause={() => setPlaying((p) => !p)}
            onStep={advance}
            onReset={() => reset(target)}
          />
          {/* Telemetry Grid */}
          <div className="grid grid-cols-2 gap-2.5 text-left">
            <div className="bg-[#11072d] border border-purple-400/30 rounded-xl p-2.5">
              <span className="text-[11px] font-mono text-slate-400 block">Variable: water</span>
              <span className="font-display text-lg text-amber-300">{current.water}</span>
            </div>
            <div className="bg-[#11072d] border border-purple-400/30 rounded-xl p-2.5">
              <span className="text-[11px] font-mono text-slate-400 block">Iteration</span>
              <span className="font-display text-lg text-cyan-300">{current.iteration}</span>
            </div>
            <div className="col-span-2 bg-[#11072d] border border-purple-400/30 rounded-xl p-2.5">
              <span className="text-[11px] font-mono text-slate-400 block">Condition &amp; Status</span>
              <span className="text-xs sm:text-sm font-extrabold text-white">
                {current.cond} · <span className="text-emerald-300">{current.status}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Visual Water Tank + Output */}
        <div className="md:col-span-5 flex flex-col justify-between gap-3 bg-[#11072d] border border-cyan-400/35 rounded-2xl p-4 items-center">
          <div className="relative w-32 h-44 rounded-b-3xl rounded-t-xl border-4 border-cyan-300/75 bg-[#07112b] overflow-hidden flex flex-col justify-end shadow-[0_0_24px_rgba(56,189,248,0.22)]">
            <div className="absolute inset-x-0 top-4 border-t-2 border-dashed border-amber-300 flex justify-end pr-2 z-10">
              <span className="text-[10px] font-black text-amber-300 bg-[#07112b] px-1 -mt-2.5">
                FULL ({target})
              </span>
            </div>
            <div
              className="w-full bg-gradient-to-t from-blue-600 via-cyan-400 to-sky-300 transition-all duration-300"
              style={{ height: `${(waterNum / target) * 90}%` }}
            />
          </div>

          <div className="w-full bg-[#09041c] border border-white/15 rounded-xl p-3 text-left">
            <span className="text-[11px] font-mono text-slate-400 block mb-1">Python Output:</span>
            <div className="font-mono text-sm text-emerald-300 min-h-[24px]">
              {current.output.length ? current.output.join('  ') : '(waiting...)'}
            </div>
          </div>

          {isCompleted && (
            <span className="text-xs font-black text-emerald-300">✅ Station 1 Completed!</span>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   STATION 2: THE ROBOT COUNTDOWN
   ========================================================================= */
export function Station2Countdown({ isCompleted, onComplete }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const trace = React.useMemo(() => {
    const frames = [
      { line: -1, count: '—', cond: 'Ready', iteration: 0, output: [], status: 'Ready for launch' },
      { line: 0, count: 5, cond: 'Not checked yet', iteration: 0, output: [], status: 'Initialized count = 5' },
    ];
    let c = 5;
    let iter = 0;
    let out = [];
    while (c > 0) {
      frames.push({
        line: 2,
        count: c,
        cond: `${c} > 0 → True`,
        iteration: iter + 1,
        output: [...out],
        status: 'Condition True · Counting down',
      });
      iter += 1;
      out = [...out, String(c)];
      frames.push({
        line: 3,
        count: c,
        cond: 'Running body',
        iteration: iter,
        output: [...out],
        status: `Printed ${c}`,
      });
      c -= 1;
      frames.push({
        line: 4,
        count: c,
        cond: 'Running body',
        iteration: iter,
        output: [...out],
        status: `Decremented count to ${c}`,
      });
    }
    frames.push({
      line: 2,
      count: c,
      cond: `0 > 0 → False`,
      iteration: iter,
      output: [...out],
      status: 'Loop stopped! Moving to line 7',
    });
    out = [...out, 'Blast off!'];
    frames.push({
      line: 6,
      count: c,
      cond: 'Loop finished',
      iteration: iter,
      output: [...out],
      status: 'Blast off!',
      blasted: true,
    });
    return frames;
  }, []);

  const current = trace[Math.min(stepIndex, trace.length - 1)];
  const finished = stepIndex >= trace.length - 1;

  const advance = () => {
    setStepIndex((prev) => {
      const next = Math.min(prev + 1, trace.length - 1);
      const frame = trace[next];
      if (frame.blasted) {
        playChime('win');
        onComplete();
      } else if (frame.line === 3) {
        playChime('step');
      } else {
        playChime('tick');
      }
      if (next >= trace.length - 1) setPlaying(false);
      return next;
    });
  };

  useEffect(() => {
    if (!playing || finished) return undefined;
    const id = setInterval(advance, 480);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, finished]);

  const codeLines = [
    'count = 5',
    '',
    'while count > 0:',
    '    print(count)',
    '    count -= 1',
    '',
    'print("Blast off!")',
  ];

  const remainingNums = [5, 4, 3, 2, 1].filter((n) => !current.output.includes(String(n)));

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
      <div className="md:col-span-7 flex flex-col gap-3">
        <CodePanel lines={codeLines} activeLine={current.line} />
        <ControlBar
          playing={playing}
          finished={finished}
          onPlayPause={() => setPlaying((p) => !p)}
          onStep={advance}
          onReset={() => {
            setPlaying(false);
            setStepIndex(0);
          }}
        />
        <div className="grid grid-cols-2 gap-2.5 text-left">
          <div className="bg-[#11072d] border border-purple-400/30 rounded-xl p-2.5">
            <span className="text-[11px] font-mono text-slate-400 block">Variable: count</span>
            <span className="font-display text-lg text-amber-300">{current.count}</span>
          </div>
          <div className="bg-[#11072d] border border-purple-400/30 rounded-xl p-2.5">
            <span className="text-[11px] font-mono text-slate-400 block">Iteration</span>
            <span className="font-display text-lg text-cyan-300">{current.iteration}</span>
          </div>
          <div className="col-span-2 bg-[#11072d] border border-purple-400/30 rounded-xl p-2.5">
            <span className="text-[11px] font-mono text-slate-400 block">Condition &amp; Status</span>
            <span className="text-xs sm:text-sm font-extrabold text-white">
              {current.cond} · <span className="text-emerald-300">{current.status}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Countdown Launchpad */}
      <div className="md:col-span-5 bg-[#11072d] border border-amber-400/40 rounded-2xl p-4 flex flex-col justify-between items-center gap-3">
        <div className="flex items-center gap-2 flex-wrap justify-center min-h-[42px]">
          {[5, 4, 3, 2, 1].map((n) => {
            const active = remainingNums.includes(n);
            return (
              <span
                key={n}
                className={`w-9 h-9 rounded-xl font-display text-base flex items-center justify-center transition-all duration-300 border ${
                  active
                    ? 'bg-amber-400/20 border-amber-300 text-amber-200 scale-100'
                    : 'bg-white/5 border-white/10 text-slate-600 scale-75 opacity-40 line-through'
                }`}
              >
                {n}
              </span>
            );
          })}
        </div>

        <div className={`transition-transform duration-500 ${current.blasted ? '-translate-y-3 scale-110' : ''}`}>
          <ByteCharacter mood={current.blasted ? 'excited' : 'happy'} className="w-20 h-20" />
          {current.blasted && (
            <p className="font-display text-lg text-amber-300 mt-1 animate-bounce">
              🚀 Blast off!
            </p>
          )}
        </div>

        <div className="w-full bg-[#09041c] border border-white/15 rounded-xl p-3 text-left">
          <span className="text-[11px] font-mono text-slate-400 block mb-1">Python Output:</span>
          <div className="font-mono text-xs sm:text-sm text-emerald-300 min-h-[24px]">
            {current.output.length ? current.output.join(' · ') : '(waiting...)'}
          </div>
        </div>

        {isCompleted && (
          <span className="text-xs font-black text-emerald-300">✅ Station 2 Completed!</span>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   STATION 3: THE INFINITE LOOP REPAIR SHOP
   ========================================================================= */
export function Station3RepairShop({ isCompleted, onComplete }) {
  const [repaired, setRepaired] = useState(isCompleted);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [fixFeedback, setFixFeedback] = useState(null);

  const brokenLines = [
    'count = 1',
    '',
    'while count <= 5:',
    '    print(count)',
    '    # Missing update!',
  ];

  const fixedLines = [
    'count = 1',
    '',
    'while count <= 5:',
    '    print(count)',
    '    count += 1',
  ];

  const trace = React.useMemo(() => {
    const frames = [
      { line: -1, count: '—', cond: 'Ready', iteration: 0, output: [], status: 'Ready to test' },
      { line: 0, count: 1, cond: 'Not checked yet', iteration: 0, output: [], status: 'Initialized count = 1' },
    ];
    let c = 1;
    let iter = 0;
    let out = [];
    if (!repaired) {
      for (let round = 0; round < 5; round += 1) {
        frames.push({
          line: 2,
          count: 1,
          cond: '1 <= 5 → True (stuck!)',
          iteration: iter + 1,
          output: [...out],
          status: 'Condition still True!',
        });
        iter += 1;
        out = [...out, '1'];
        frames.push({
          line: 3,
          count: 1,
          cond: 'Running body',
          iteration: iter,
          output: [...out],
          status: round === 4 ? 'Infinite Loop Detected! count never changes!' : 'Printed 1 again...',
          infiniteAlert: round === 4,
        });
      }
      return frames;
    }

    while (c <= 5) {
      frames.push({
        line: 2,
        count: c,
        cond: `${c} <= 5 → True`,
        iteration: iter + 1,
        output: [...out],
        status: 'Condition True',
      });
      iter += 1;
      out = [...out, String(c)];
      frames.push({
        line: 3,
        count: c,
        cond: 'Running body',
        iteration: iter,
        output: [...out],
        status: `Printed ${c}`,
      });
      c += 1;
      frames.push({
        line: 4,
        count: c,
        cond: 'Updated!',
        iteration: iter,
        output: [...out],
        status: `Updated count to ${c}`,
      });
    }
    frames.push({
      line: 2,
      count: c,
      cond: `${c} <= 5 → False`,
      iteration: iter,
      output: [...out],
      status: 'Stopped cleanly at 5!',
      done: true,
    });
    return frames;
  }, [repaired]);

  const current = trace[Math.min(stepIndex, trace.length - 1)];
  const finished = stepIndex >= trace.length - 1;

  const advance = () => {
    setStepIndex((prev) => {
      const next = Math.min(prev + 1, trace.length - 1);
      const frame = trace[next];
      if (frame.infiniteAlert) playChime('glitch');
      else if (frame.done) {
        playChime('win');
        onComplete();
      } else {
        playChime('tick');
      }
      if (next >= trace.length - 1) setPlaying(false);
      return next;
    });
  };

  useEffect(() => {
    if (!playing || finished) return undefined;
    const id = setInterval(advance, 420);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, finished, trace]);

  const handleChooseFix = (choice) => {
    if (choice === 'inc') {
      playChime('correct');
      setRepaired(true);
      setPlaying(false);
      setStepIndex(0);
      setFixFeedback('Nice catch! count += 1 added. Now press Play or Step to verify it stops at 5!');
    } else if (choice === 'dec') {
      playChime('wrong');
      setFixFeedback('Careful! count -= 1 goes 1 → 0 → -1 → -2... which is ALWAYS <= 5 (still infinite!).');
    } else {
      playChime('wrong');
      setFixFeedback('count = 1 keeps resetting count back to 1! We need to increase count.');
    }
  };

  return (
    <div className="w-full flex flex-col gap-3">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        <div className="md:col-span-7 flex flex-col gap-3">
          <CodePanel
            lines={repaired ? fixedLines : brokenLines}
            activeLine={current.line}
            errorLine={!repaired ? 4 : null}
          />
          <ControlBar
            playing={playing}
            finished={finished}
            onPlayPause={() => setPlaying((p) => !p)}
            onStep={advance}
            onReset={() => {
              setPlaying(false);
              setStepIndex(0);
            }}
          />
        </div>

        <div className="md:col-span-5 bg-[#11072d] border border-purple-400/35 rounded-2xl p-4 flex flex-col justify-between gap-3 text-left">
          <div className="flex items-center justify-between">
            <span className="font-display text-sm text-amber-300">
              {repaired ? 'Mode: Repaired Code' : 'Mode: Broken Loop'}
            </span>
            <span className="text-xs font-mono text-cyan-300">count = {current.count}</span>
          </div>

          <p className="text-xs sm:text-sm font-extrabold text-white">
            {current.cond} ·{' '}
            <span className={current.infiniteAlert ? 'text-rose-300' : 'text-emerald-300'}>
              {current.status}
            </span>
          </p>

          <div className="bg-[#09041c] border border-white/15 rounded-xl p-3">
            <span className="text-[11px] font-mono text-slate-400 block mb-1">
              Output (Iteration {current.iteration}):
            </span>
            <div className="font-mono text-sm text-cyan-200 min-h-[24px]">
              {current.output.length
                ? current.output.join(', ') + (!repaired && current.infiniteAlert ? ', 1, 1...' : '')
                : '(waiting...)'}
            </div>
          </div>

          {!repaired ? (
            <div className="flex flex-col gap-2 pt-1 border-t border-white/10">
              <span className="text-xs font-extrabold text-amber-200">
                Choose the missing update to repair this infinite loop:
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleChooseFix('inc')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 font-mono text-xs text-emerald-200 cursor-pointer"
                >
                  count += 1
                </button>
                <button
                  type="button"
                  onClick={() => handleChooseFix('reset')}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 font-mono text-xs text-slate-200 cursor-pointer"
                >
                  count = 1
                </button>
                <button
                  type="button"
                  onClick={() => handleChooseFix('dec')}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 font-mono text-xs text-slate-200 cursor-pointer"
                >
                  count -= 1
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
              <span className="text-xs font-bold text-emerald-300">
                {isCompleted ? '✅ Station 3 Completed!' : 'Run repaired code to finish!'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setRepaired(false);
                  setStepIndex(0);
                  setPlaying(false);
                  setFixFeedback(null);
                }}
                className="text-xs font-bold text-purple-300 underline cursor-pointer"
              >
                Compare Broken
              </button>
            </div>
          )}

          {fixFeedback && (
            <p className="text-xs font-bold text-amber-200 bg-amber-950/60 border border-amber-400/40 rounded-xl px-3 py-2">
              {fixFeedback}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
