import React, { useState } from 'react';
import { THEORY_LESSONS } from '../../data/storyData.js';
import { ByteCharacter, CupcakeIcon } from '../shared/CharacterArt.jsx';
import { playChime } from '../../audio.js';

export function TheoryGuide({ completedLessons = [], onMarkLessonDone, onEnterSimulate }) {
  const [lessonIdx, setLessonIdx] = useState(0);
  const [demoCupcakes, setDemoCupcakes] = useState(0);
  const [activeFlowStep, setActiveFlowStep] = useState(0);
  const [selectedPart, setSelectedPart] = useState(0);
  const [selectedTerm, setSelectedTerm] = useState(0);
  const [boolResultIdx, setBoolResultIdx] = useState(0);
  const [showFixedInfinite, setShowFixedInfinite] = useState(false);

  const TOTAL_DEMO_CUPCAKES = 5;
  const demoFull = demoCupcakes >= TOTAL_DEMO_CUPCAKES;
  const demoPercent = Math.round((demoCupcakes / TOTAL_DEMO_CUPCAKES) * 100);

  const lesson = THEORY_LESSONS[lessonIdx];
  const isDone = completedLessons.includes(lesson.id);
  const allLessonsDone = completedLessons.length === THEORY_LESSONS.length;

  const markDoneAndNext = () => {
    playChime('correct');
    if (onMarkLessonDone) onMarkLessonDone(lesson.id);
    if (lessonIdx < THEORY_LESSONS.length - 1) {
      setLessonIdx((i) => i + 1);
    }
  };

  return (
    <div className="w-full flex flex-col gap-4 fade-in-up">
      {/* Lesson Stepper Pills */}
      <div className="w-full bg-[#140933]/90 border border-purple-400/35 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs sm:text-sm font-extrabold text-slate-200">
          While Loop Field Guide ·{' '}
          <span className="text-amber-300">
            {completedLessons.length}/{THEORY_LESSONS.length} Lessons Read
          </span>
        </span>
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Theory lessons">
          {THEORY_LESSONS.map((l, idx) => {
            const done = completedLessons.includes(l.id);
            const active = idx === lessonIdx;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  playChime('tick');
                  setLessonIdx(idx);
                }}
                aria-label={`Lesson ${l.num}: ${l.title}`}
                className={`min-w-[34px] h-9 px-2.5 rounded-full font-display text-xs transition cursor-pointer border flex items-center justify-center ${
                  active
                    ? 'bg-amber-400 text-slate-950 border-white shadow-md scale-105'
                    : done
                      ? 'bg-emerald-900/80 text-emerald-200 border-emerald-400/60'
                      : 'bg-[#1a0a39] text-slate-300 border-purple-400/35 hover:border-amber-300'
                }`}
              >
                {done && !active ? '✓' : l.num}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Lesson Card */}
      <div className="w-full bg-[#180c3b]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 flex flex-col gap-4 text-left shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <span className="inline-block text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-900/80 border border-purple-400/40 text-purple-200 mb-1">
              Lesson {lesson.num} of 9 · {lesson.badge}
            </span>
            <h3 className="text-section-heading text-amber-300">{lesson.title}</h3>
          </div>
          {isDone && (
            <span className="px-3 py-1 rounded-full bg-emerald-900/80 border border-emerald-400/50 text-emerald-200 text-xs font-black">
              ✓ Completed
            </span>
          )}
        </div>

        {/* Core Summary + Explanation */}
        <div className="bg-[#23164e]/85 border border-cyan-400/35 rounded-2xl p-3.5 sm:p-4">
          <p className="font-display text-base sm:text-lg text-white leading-snug">{lesson.summary}</p>
          <p className="text-sm sm:text-[15.5px] font-bold text-slate-200 mt-1.5 leading-relaxed">
            {lesson.explanation}
          </p>
        </div>

        {/* Lesson 1 Visual + Byte Cupcake Collection Demo */}
        {lesson.visualExample && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {lesson.visualExample.steps.map((step, i) => (
                <div
                  key={i}
                  className="bg-[#11072d] border border-purple-400/35 rounded-2xl p-3 flex items-center gap-2.5"
                >
                  <span className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 font-display flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-sm font-extrabold text-slate-100">{step}</span>
                </div>
              ))}
            </div>

            {/* Consistent Cupcake & Energy Meter Demonstration */}
            <div className="bg-[#0d0524]/95 border border-purple-400/35 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ByteCharacter
                  mood={demoFull ? 'excited' : 'happy'}
                  className="w-16 h-16 sm:w-20 sm:h-20"
                />
                <div className="flex flex-col gap-2">
                  <div className="bg-[#1b0e43] border border-purple-400/45 rounded-full py-1.5 px-3 flex items-center gap-1.5">
                    {Array.from({ length: TOTAL_DEMO_CUPCAKES }).map((_, idx) => (
                      <CupcakeIcon
                        key={idx}
                        paletteIndex={idx}
                        collected={idx < demoCupcakes}
                        className="w-6 h-6 sm:w-7 sm:h-7"
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={demoFull}
                      onClick={() => {
                        const next = Math.min(TOTAL_DEMO_CUPCAKES, demoCupcakes + 1);
                        setDemoCupcakes(next);
                        playChime(next >= TOTAL_DEMO_CUPCAKES ? 'win' : 'step');
                      }}
                      className="btn-gold text-xs sm:text-sm px-4 py-1.5 disabled:opacity-55 disabled:cursor-not-allowed"
                    >
                      {demoFull ? 'Meter Full! (Stopped)' : '🧁 Add Cupcake to Meter'}
                    </button>
                    {demoCupcakes > 0 && (
                      <button
                        type="button"
                        onClick={() => setDemoCupcakes(0)}
                        className="btn-secondary text-xs px-3 py-1.5"
                      >
                        ↺ Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Matching Energy Meter */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-black text-amber-300 tracking-wider">FULL</span>
                  <div className="w-10 h-24 rounded-2xl bg-[#110632] border-2 border-cyan-400/60 p-1 flex flex-col justify-end relative overflow-hidden">
                    <div
                      className={`w-full rounded-xl transition-all duration-300 ${
                        demoFull
                          ? 'bg-gradient-to-t from-emerald-400 via-amber-300 to-yellow-200'
                          : 'bg-gradient-to-t from-pink-400 via-amber-300 to-cyan-300'
                      }`}
                      style={{ height: `${demoPercent}%` }}
                    />
                    <div className="absolute inset-x-1 top-2 border-t border-dashed border-amber-300/80" />
                  </div>
                  <span className="text-[11px] font-display text-cyan-200">
                    {demoCupcakes}/{TOTAL_DEMO_CUPCAKES}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Lesson 2 & Lesson 8 Side-by-Side Comparison */}
        {lesson.compare && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-[#09041c] border border-rose-400/40 rounded-2xl p-3.5">
              <p className="font-display text-sm text-rose-300 mb-2">{lesson.compare.manualTitle}</p>
              <pre className="font-mono text-xs sm:text-sm text-rose-100 overflow-x-auto leading-relaxed">
                {lesson.compare.manualCode.join('\n')}
              </pre>
            </div>
            <div className="bg-[#09041c] border border-emerald-400/45 rounded-2xl p-3.5">
              <p className="font-display text-sm text-emerald-300 mb-2">{lesson.compare.loopTitle}</p>
              <pre className="font-mono text-xs sm:text-sm text-cyan-200 overflow-x-auto leading-relaxed">
                {lesson.compare.loopCode.join('\n')}
              </pre>
            </div>
            {lesson.num === 8 && (
              <div className="md:col-span-2 bg-[#11072d] border border-amber-400/40 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs sm:text-sm font-extrabold text-amber-200">
                  Compare output:{' '}
                  {showFixedInfinite
                    ? 'Fixed prints Collect cupcake 1, 2, 3, 4, 5 and STOPS!'
                    : 'Broken prints Collect cupcake 1 forever—the meter never fills!'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playChime(showFixedInfinite ? 'glitch' : 'correct');
                    setShowFixedInfinite((v) => !v);
                  }}
                  className="btn-secondary text-xs px-4 py-1.5"
                >
                  {showFixedInfinite ? 'Show Broken Output' : 'Preview Fixed Output'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Lesson 3 Interactive Flow Diagram */}
        {lesson.flowSteps && (
          <div className="flex flex-col gap-2.5 bg-[#11072d] border border-cyan-400/35 rounded-2xl p-3.5">
            <span className="text-xs font-mono text-cyan-300 uppercase">
              Interactive Flow Diagram (Click any stage!)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {lesson.flowSteps.map((st, idx) => (
                <React.Fragment key={st.id}>
                  <button
                    type="button"
                    onClick={() => {
                      playChime('step');
                      setActiveFlowStep(idx);
                    }}
                    className={`px-3 py-2 rounded-xl font-display text-xs sm:text-sm border transition cursor-pointer ${
                      activeFlowStep === idx
                        ? 'bg-cyan-400 text-slate-950 border-white shadow-md'
                        : 'bg-[#1d0f49] text-slate-100 border-purple-400/35 hover:border-cyan-300'
                    }`}
                  >
                    {st.label}
                  </button>
                  {idx < lesson.flowSteps.length - 1 && (
                    <span className="text-amber-300 font-bold">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
            <p className="text-sm font-extrabold text-emerald-200 bg-emerald-950/50 border border-emerald-400/35 rounded-xl px-3.5 py-2">
              {lesson.flowSteps[activeFlowStep].label}: {lesson.flowSteps[activeFlowStep].detail}
            </p>
          </div>
        )}

        {/* Lesson 4 Syntax + Example */}
        {lesson.syntaxCode && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <div className="bg-[#09041c] border border-amber-400/40 rounded-2xl p-3.5">
                <span className="text-xs font-mono text-amber-300 block mb-1">Basic Pattern</span>
                <pre className="font-mono text-xs sm:text-sm text-amber-100">
                  {lesson.syntaxCode.join('\n')}
                </pre>
              </div>
              <div className="bg-[#09041c] border border-cyan-400/40 rounded-2xl p-3.5">
                <span className="text-xs font-mono text-cyan-300 block mb-1">Working Example</span>
                <pre className="font-mono text-xs sm:text-sm text-cyan-200">
                  {lesson.code.join('\n')}
                </pre>
                <div className="mt-2 pt-2 border-t border-white/10 text-xs font-mono text-emerald-300">
                  Output: {lesson.expectedOutput.join(', ')}
                </div>
              </div>
            </div>
            <div className="bg-[#11072d] border border-purple-400/35 rounded-2xl p-3.5 flex flex-col gap-2">
              <span className="font-display text-sm text-purple-200">Line-by-Line Breakdown</span>
              {lesson.lineNotes.map((note, i) => (
                <p key={i} className="text-xs sm:text-sm font-bold text-slate-200 bg-[#1a0a39] rounded-xl px-3 py-2 border border-white/10">
                  {note}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Lesson 5: 13 Basic Terminology Cards */}
        {lesson.terms && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-7 flex flex-wrap gap-1.5">
              {lesson.terms.map((item, idx) => (
                <button
                  key={item.term}
                  type="button"
                  onClick={() => {
                    playChime('tick');
                    setSelectedTerm(idx);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-display border transition cursor-pointer ${
                    selectedTerm === idx
                      ? 'bg-cyan-400 text-slate-950 border-white'
                      : 'bg-[#11072d] text-slate-200 border-purple-400/35 hover:border-cyan-300'
                  }`}
                >
                  {item.term}
                </button>
              ))}
            </div>
            <div className="md:col-span-5 bg-[#11072d] border-2 border-cyan-400/45 rounded-2xl p-4 flex flex-col justify-center">
              <span className="font-display text-lg text-amber-300">
                {lesson.terms[selectedTerm].term}
              </span>
              <p className="text-sm font-extrabold text-slate-100 mt-1.5 leading-relaxed">
                {lesson.terms[selectedTerm].def}
              </p>
            </div>
          </div>
        )}

        {/* Lesson 6: 4 Parts Highlighter */}
        {lesson.parts && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
            <div className="bg-[#09041c] border border-cyan-400/40 rounded-2xl p-4">
              <pre className="font-mono text-sm text-cyan-200 leading-relaxed">
                {lesson.code.join('\n')}
              </pre>
              <div className="mt-2 pt-2 border-t border-white/10 text-xs font-mono text-emerald-300">
                Output: {lesson.expectedOutput.join(' · ')}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-2">
                {lesson.parts.map((p, idx) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      playChime('step');
                      setSelectedPart(idx);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      selectedPart === idx
                        ? 'bg-purple-700/70 border-amber-300 text-white'
                        : 'bg-[#11072d] border-purple-400/35 text-slate-200 hover:border-amber-300'
                    }`}
                  >
                    <span className="font-display text-xs text-amber-300 block">{p.label}</span>
                    <code className="font-mono text-xs text-cyan-200">{p.code}</code>
                  </button>
                ))}
              </div>
              <p className="text-xs sm:text-sm font-extrabold text-emerald-200 bg-emerald-950/60 border border-emerald-400/40 rounded-xl px-3.5 py-2.5">
                {lesson.parts[selectedPart].label}: {lesson.parts[selectedPart].desc}
              </p>
            </div>
          </div>
        )}

        {/* Lesson 7: True & False Evaluator */}
        {lesson.booleanExamples && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {lesson.booleanExamples.map((b, idx) => (
                <button
                  key={b.expr}
                  type="button"
                  onClick={() => {
                    playChime(b.result ? 'correct' : 'gateClose');
                    setBoolResultIdx(idx);
                  }}
                  className={`p-3 rounded-2xl border-2 font-mono text-sm font-black transition cursor-pointer ${
                    boolResultIdx === idx
                      ? 'bg-[#2a1760] border-amber-300 text-white'
                      : 'bg-[#11072d] border-purple-400/35 text-cyan-200 hover:border-cyan-300'
                  }`}
                >
                  {b.expr}
                </button>
              ))}
            </div>
            <div
              className={`rounded-2xl px-4 py-3 border flex items-center justify-between gap-3 ${
                lesson.booleanExamples[boolResultIdx].result
                  ? 'bg-emerald-950/75 border-emerald-400/60 text-emerald-100'
                  : 'bg-rose-950/75 border-rose-400/60 text-rose-100'
              }`}
            >
              <span className="text-sm font-extrabold">
                {lesson.booleanExamples[boolResultIdx].reason}
              </span>
              <span className="font-display text-base px-3 py-1 rounded-full bg-black/30 shrink-0">
                {lesson.booleanExamples[boolResultIdx].result ? 'True' : 'False'}
              </span>
            </div>
          </div>
        )}

        {/* Lesson 9: Brief While vs For Comparison */}
        {lesson.comparisonCards && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {lesson.comparisonCards.map((c) => (
              <div
                key={c.title}
                className={`rounded-2xl p-4 border-2 ${
                  c.accent === 'cyan'
                    ? 'bg-cyan-950/40 border-cyan-400/50'
                    : 'bg-amber-950/30 border-amber-400/40'
                }`}
              >
                <p className="font-display text-base text-white">{c.title}</p>
                <p className="text-sm font-black text-amber-300 mt-1">{c.rule}</p>
                <p className="text-xs sm:text-sm font-bold text-slate-200 mt-1.5 leading-snug">{c.when}</p>
              </div>
            ))}
          </div>
        )}

        {/* Key Takeaway Callout */}
        {lesson.keyPoint && lesson.keyPoint !== lesson.summary && (
          <div className="bg-[#23164e] border border-amber-400/50 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-extrabold text-amber-200 flex items-center gap-2">
            <span>💡</span>
            <span>{lesson.keyPoint}</span>
          </div>
        )}

        {/* Footer Lesson Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-white/10">
          <button
            type="button"
            disabled={lessonIdx === 0}
            onClick={() => setLessonIdx((i) => i - 1)}
            className="btn-secondary text-sm px-5 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            ← Previous Lesson
          </button>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={markDoneAndNext}
              className="btn-gold text-sm sm:text-base px-6"
            >
              {lessonIdx < THEORY_LESSONS.length - 1
                ? isDone
                  ? 'Next Lesson →'
                  : 'Got It! Next Lesson →'
                : isDone
                  ? 'Lesson 9 Complete ✓'
                  : 'Complete Lesson 9 ✓'}
            </button>

            {allLessonsDone && (
              <button
                type="button"
                onClick={onEnterSimulate}
                className="min-h-[44px] px-5 py-2 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display text-sm sm:text-base cursor-pointer transition shadow-lg"
              >
                Enter Simulate Lab 🧪 →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
