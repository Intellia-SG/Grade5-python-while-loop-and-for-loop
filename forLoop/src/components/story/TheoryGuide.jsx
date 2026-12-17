import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Play, RotateCcw, Sparkles } from 'lucide-react';
import { THEORY_LESSONS } from '../../data/storyData.js';
import { ByteCharacter, CupcakeIcon } from '../shared/CharacterArt.jsx';
import { QuestionReplayButton } from '../shared/QuestionReplayButton.jsx';
import { narrate, playChime, stopNarration } from '../../audio.js';

export function TheoryGuide({
  muted,
  completedLessons = [],
  onMarkLessonDone,
  onGoSimulate,
}) {
  const [lessonIdx, setLessonIdx] = useState(0);
  const [selectedTermIdx, setSelectedTermIdx] = useState(0);
  const [demoCupcakes, setDemoCupcakes] = useState(0);
  const [flowIdx, setFlowIdx] = useState(0);
  const [rangeMode, setRangeMode] = useState('zero'); // 'zero' = range(5), 'one' = range(1, 6)
  const [rangeStepIdx, setRangeStepIdx] = useState(0);
  const [listStepIdx, setListStepIdx] = useState(0);
  const [quizState, setQuizState] = useState({}); // lessonId -> { picked, correct }

  const lesson = THEORY_LESSONS[lessonIdx];
  const lessonQuiz = quizState[lesson.id] || {};
  const isLessonDone = completedLessons.includes(lesson.id);

  useEffect(() => {
    setSelectedTermIdx(0);
    setDemoCupcakes(0);
    setFlowIdx(0);
    setRangeStepIdx(0);
    setListStepIdx(0);
    narrate({ text: `${lesson.title}. ${lesson.definition}`, style: 'statement' }, !muted);
    return () => stopNarration();
  }, [lesson.id, lesson.title, lesson.definition, muted]);

  const handleAnswerQuickCheck = (optIdx) => {
    const isCorrect = optIdx === lesson.quickCheck.correctIndex;
    setQuizState((prev) => ({
      ...prev,
      [lesson.id]: { picked: optIdx, correct: isCorrect },
    }));
    if (isCorrect) {
      playChime('correct');
      onMarkLessonDone?.(lesson.id);
      if (!muted) {
        narrate({ text: lesson.quickCheck.feedback, style: 'correct' }, true);
      }
    } else {
      playChime('wrong');
    }
  };

  const rangeValues = rangeMode === 'zero' ? [0, 1, 2, 3, 4] : [1, 2, 3, 4, 5];
  const boxFlavors = ['Berry', 'Choco', 'Vanilla', 'Lemon'];

  return (
    <div className="w-full max-w-5xl flex flex-col gap-4 z-20 fade-in-up">
      {/* Lesson Stepper Pills */}
      <div className="bg-[#160a38]/92 border border-purple-400/35 rounded-2xl p-2.5 flex items-center gap-1.5 overflow-x-auto">
        {THEORY_LESSONS.map((item, idx) => {
          const done = completedLessons.includes(item.id);
          const active = idx === lessonIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playChime('tick');
                setLessonIdx(idx);
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl font-display text-xs sm:text-sm shrink-0 flex items-center gap-1.5 border transition cursor-pointer ${
                active
                  ? 'bg-amber-400 text-slate-950 border-white shadow-md'
                  : done
                    ? 'bg-emerald-950/75 text-emerald-200 border-emerald-400/50'
                    : 'bg-[#120731] text-slate-200 border-purple-400/30 hover:border-amber-300'
              }`}
            >
              <span>{done ? '✓' : `L${item.number}`}</span>
              <span className="hidden md:inline">{item.badge}</span>
            </button>
          );
        })}
      </div>

      {/* Main Lesson Card */}
      <div className="glass-card !p-5 sm:!p-6 flex flex-col gap-4 text-left">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 font-mono text-xs font-bold">
                {lesson.tag}
              </span>
              {isLessonDone && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-xs font-bold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Lesson Completed
                </span>
              )}
            </div>
            <h2 className="text-section-heading text-amber-300">{lesson.title}</h2>
          </div>

          <QuestionReplayButton
            muted={muted}
            label="Read Lesson"
            onReplay={() =>
              narrate(
                { text: `${lesson.title}. ${lesson.definition}. ${lesson.explanation}`, style: 'statement' },
                true
              )
            }
          />
        </div>

        {/* Definition Banner */}
        <div className="bg-[#23164e] border-l-4 border-amber-400 rounded-r-2xl px-4 py-3 text-slate-100 font-extrabold text-[15px] sm:text-base">
          {lesson.definition}
        </div>

        <p className="text-body text-[15px] sm:text-base text-slate-200 leading-relaxed">
          {lesson.explanation}
        </p>

        {/* Lesson 1 Interactive 5-Cupcake Basket Demo */}
        {lesson.demoSteps && (
          <div className="bg-[#120731] border border-purple-400/40 rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ByteCharacter mood={demoCupcakes >= 5 ? 'celebrating' : 'happy'} className="w-16 h-16" />
                <div>
                  <div className="font-display text-sm text-amber-300">
                    Fixed Mission: Collect 5 Cupcakes ({demoCupcakes} / 5)
                  </div>
                  <div className="text-xs font-bold text-slate-300">
                    Tap to collect 1 cupcake per turn until all 5 are done!
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={demoCupcakes >= 5}
                  onClick={() => {
                    const next = Math.min(5, demoCupcakes + 1);
                    setDemoCupcakes(next);
                    playChime(next === 5 ? 'win' : 'step');
                  }}
                  className="btn-gold text-xs sm:text-sm px-4 py-2 disabled:opacity-50"
                >
                  {demoCupcakes >= 5 ? 'Basket Full (5/5)!' : `Turn ${demoCupcakes + 1}: Collect Cupcake`}
                </button>
                <button
                  type="button"
                  onClick={() => setDemoCupcakes(0)}
                  aria-label="Reset cupcake demo"
                  className="min-h-[38px] px-3 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 py-2">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className={`px-3 py-2 rounded-xl border flex flex-col items-center gap-1 ${
                    idx < demoCupcakes
                      ? 'bg-emerald-500/20 border-emerald-400'
                      : 'bg-[#1a0a39] border-white/15 opacity-70'
                  }`}
                >
                  <CupcakeIcon paletteIndex={idx} collected={idx < demoCupcakes} className="w-8 h-8" />
                  <span className="text-[11px] font-mono text-amber-200">Turn {idx + 1}</span>
                </div>
              ))}
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-bold text-slate-200">
              {lesson.demoSteps.map((st, idx) => (
                <li key={idx} className="bg-[#1b0e43] border border-purple-400/25 rounded-xl p-2.5">
                  <span className="text-amber-300 font-display mr-1">Step {idx + 1}:</span>
                  {st}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Lesson 2 Manual vs For Loop */}
        {lesson.comparison && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-[#120731] border border-rose-400/40 rounded-2xl p-4">
              <div className="font-display text-sm text-rose-300 mb-2">
                {lesson.comparison.manualTitle}
              </div>
              <pre className="bg-black/40 rounded-xl p-3 font-mono text-xs text-rose-100 overflow-x-auto leading-relaxed">
                {lesson.comparison.manualCode}
              </pre>
            </div>
            <div className="bg-[#120731] border border-emerald-400/50 rounded-2xl p-4">
              <div className="font-display text-sm text-emerald-300 mb-2">
                {lesson.comparison.loopTitle}
              </div>
              <pre className="bg-black/40 rounded-xl p-3 font-mono text-xs sm:text-sm text-emerald-200 overflow-x-auto leading-relaxed">
                {lesson.comparison.loopCode}
              </pre>
            </div>
          </div>
        )}

        {/* Lesson 3 Flow Diagram */}
        {lesson.flowSteps && (
          <div className="bg-[#120731] border border-purple-400/35 rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-sm text-amber-300">
                Interactive For Loop Flow (Click each step!)
              </span>
              <button
                type="button"
                onClick={() => {
                  playChime('step');
                  setFlowIdx((i) => (i + 1) % lesson.flowSteps.length);
                }}
                className="btn-secondary text-xs px-3.5 py-1.5"
              >
                Next Step →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              {lesson.flowSteps.map((stepItem, idx) => (
                <button
                  key={stepItem.id}
                  type="button"
                  onClick={() => setFlowIdx(idx)}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    flowIdx === idx
                      ? 'bg-amber-400/20 border-amber-300 text-white shadow-md'
                      : 'bg-[#1a0a39] border-white/15 text-slate-300 hover:border-purple-300'
                  }`}
                >
                  <div className="text-[11px] font-mono text-amber-300 font-bold">
                    {idx + 1}.
                  </div>
                  <div className="font-display text-xs sm:text-sm mt-0.5">{stepItem.label}</div>
                </button>
              ))}
            </div>
            <div className="bg-[#1d0e47] border border-cyan-400/40 rounded-xl px-4 py-2.5 text-sm font-bold text-cyan-100">
              {lesson.flowSteps[flowIdx].detail}
            </div>
          </div>
        )}

        {/* Lesson 4 / 7 / 8 Code Sample & Breakdown */}
        {lesson.codeSample && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-7 bg-[#0d0524] border border-cyan-400/40 rounded-2xl p-4">
              <div className="text-xs font-mono text-cyan-300 uppercase mb-2">Python Example</div>
              <pre className="font-mono text-xs sm:text-sm text-cyan-100 overflow-x-auto leading-relaxed">
                {lesson.codeSample}
              </pre>
              {lesson.outputPreview && (
                <div className="mt-3 pt-3 border-t border-white/10">
                  <div className="text-[11px] font-mono text-emerald-300 uppercase mb-1">
                    Printed Output
                  </div>
                  <pre className="font-mono text-xs text-emerald-200 overflow-x-auto leading-relaxed">
                    {lesson.outputPreview}
                  </pre>
                </div>
              )}
            </div>

            {lesson.lineBreakdown && (
              <div className="md:col-span-5 flex flex-col gap-2">
                {lesson.lineBreakdown.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-[#140836] border border-purple-400/35 rounded-xl p-3"
                  >
                    <code className="text-xs font-mono text-amber-300 block mb-1">
                      {item.code.trim()}
                    </code>
                    <p className="text-xs font-bold text-slate-200">{item.meaning}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Lesson 5 Vocabulary Explorer */}
        {lesson.terms && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-2 gap-2">
              {lesson.terms.map((t, idx) => (
                <button
                  key={t.term}
                  type="button"
                  onClick={() => {
                    playChime('tick');
                    setSelectedTermIdx(idx);
                  }}
                  className={`min-h-[42px] px-3 py-2 rounded-xl border font-display text-xs sm:text-sm text-left transition cursor-pointer ${
                    selectedTermIdx === idx
                      ? 'bg-amber-400 text-slate-950 border-white shadow-md'
                      : 'bg-[#120731] text-purple-100 border-purple-400/35 hover:border-amber-300'
                  }`}
                >
                  {idx + 1}. {t.term}
                </button>
              ))}
            </div>
            <div className="md:col-span-5 bg-[#120731] border-2 border-amber-400/50 rounded-2xl p-4 flex flex-col justify-center">
              <div className="text-xs font-mono text-amber-300 uppercase mb-1">Meaning</div>
              <div className="font-display text-xl text-white mb-2">
                {lesson.terms[selectedTermIdx].term}
              </div>
              <p className="text-sm font-bold text-slate-200 leading-relaxed">
                {lesson.terms[selectedTermIdx].meaning}
              </p>
            </div>
          </div>
        )}

        {/* Lesson 6 Interactive Range Stepper */}
        {lesson.interactiveRangeDemo && (
          <div className="bg-[#120731] border border-cyan-400/40 rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRangeMode('zero');
                    setRangeStepIdx(0);
                  }}
                  className={`px-3.5 py-1.5 rounded-full font-mono text-xs sm:text-sm font-bold border cursor-pointer ${
                    rangeMode === 'zero'
                      ? 'bg-cyan-400 text-slate-950 border-white'
                      : 'bg-[#1a0a39] text-cyan-200 border-cyan-400/40'
                  }`}
                >
                  range(5)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRangeMode('one');
                    setRangeStepIdx(0);
                  }}
                  className={`px-3.5 py-1.5 rounded-full font-mono text-xs sm:text-sm font-bold border cursor-pointer ${
                    rangeMode === 'one'
                      ? 'bg-amber-400 text-slate-950 border-white'
                      : 'bg-[#1a0a39] text-amber-200 border-amber-400/40'
                  }`}
                >
                  range(1, 6)
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  playChime('step');
                  setRangeStepIdx((i) => (i + 1) % rangeValues.length);
                }}
                className="btn-gold text-xs px-4 py-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Next Value
              </button>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 py-2">
              {rangeValues.map((val, idx) => (
                <div
                  key={val}
                  className={`w-12 h-12 rounded-2xl border flex flex-col items-center justify-center font-mono font-bold transition-all ${
                    idx === rangeStepIdx
                      ? 'bg-amber-400 text-slate-950 border-white scale-110 shadow-lg'
                      : 'bg-[#1b0e43] text-cyan-100 border-purple-400/40'
                  }`}
                >
                  <span>{val}</span>
                </div>
              ))}
            </div>
            <p className="text-xs sm:text-sm font-bold text-cyan-100">
              Current turn {rangeStepIdx + 1} of 5 → loop variable value is{' '}
              <span className="text-amber-300 font-mono">{rangeValues[rangeStepIdx]}</span>.
            </p>
          </div>
        )}

        {/* Lesson 7 Interactive List Stepper */}
        {lesson.interactiveListDemo && (
          <div className="bg-[#120731] border border-pink-400/40 rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm text-pink-200">
                Current `flavor` = &quot;{boxFlavors[listStepIdx]}&quot; (Turn {listStepIdx + 1} of 4)
              </span>
              <button
                type="button"
                onClick={() => {
                  playChime('step');
                  setListStepIdx((i) => (i + 1) % boxFlavors.length);
                }}
                className="btn-gold text-xs px-4 py-1.5"
              >
                Next Item →
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {boxFlavors.map((fl, idx) => (
                <div
                  key={fl}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                    idx === listStepIdx
                      ? 'bg-amber-400/20 border-amber-300 scale-105'
                      : 'bg-[#1b0e43] border-white/15 opacity-75'
                  }`}
                >
                  <CupcakeIcon paletteIndex={idx} collected={idx <= listStepIdx} className="w-8 h-8" />
                  <span className="font-display text-xs text-white">{fl}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Lesson 9 Comparison Cards */}
        {lesson.comparisonCards && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {lesson.comparisonCards.map((card, idx) => (
              <div
                key={card.title}
                className={`rounded-2xl p-4 border ${
                  idx === 0
                    ? 'bg-emerald-950/35 border-emerald-400/60'
                    : 'bg-[#120731] border-purple-400/35'
                }`}
              >
                <div className="font-display text-base text-amber-300 mb-2">{card.title}</div>
                <pre className="bg-black/40 rounded-xl p-3 font-mono text-xs text-cyan-200 mb-2">
                  {card.example}
                </pre>
                <p className="text-xs sm:text-sm font-bold text-slate-200">{card.when}</p>
              </div>
            ))}
          </div>
        )}

        {/* Key Idea Strip */}
        <div className="bg-amber-400/12 border border-amber-300/45 rounded-xl px-4 py-2.5 flex items-center gap-2 text-amber-200 text-xs sm:text-sm font-extrabold">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span>Key Idea: {lesson.keyIdea}</span>
        </div>

        {/* Quick Check Question */}
        {lesson.quickCheck && (
          <div className="bg-[#180a3d] border-2 border-purple-400/40 rounded-2xl p-4 flex flex-col gap-2.5">
            <div className="font-display text-sm sm:text-base text-white">
              Quick Check: {lesson.quickCheck.question}
            </div>
            <div className="grid grid-cols-1 gap-2">
              {lesson.quickCheck.options.map((opt, idx) => {
                const isSelected = lessonQuiz.picked === idx;
                const isRight =
                  (isSelected && idx === lesson.quickCheck.correctIndex) ||
                  (isLessonDone && idx === lesson.quickCheck.correctIndex);
                const isWrong = isSelected && idx !== lesson.quickCheck.correctIndex;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAnswerQuickCheck(idx)}
                    className={`min-h-[44px] text-left px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border transition cursor-pointer ${
                      isRight
                        ? 'bg-emerald-600/35 border-emerald-400 text-emerald-100'
                        : isWrong
                          ? 'bg-rose-600/35 border-rose-400 text-rose-100'
                          : 'bg-[#10062b] border-purple-400/35 text-slate-100 hover:border-amber-300'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {(lessonQuiz.correct || isLessonDone) && (
              <div className="text-xs sm:text-sm font-bold text-emerald-200 bg-emerald-950/60 border border-emerald-400/40 rounded-xl px-3.5 py-2">
                {lesson.quickCheck.feedback}
              </div>
            )}
          </div>
        )}

        {/* Bottom Prev / Next Lesson Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
          <button
            type="button"
            disabled={lessonIdx === 0}
            onClick={() => setLessonIdx((i) => i - 1)}
            className="btn-secondary text-sm px-5 py-2 disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" /> Previous Lesson
          </button>

          {lessonIdx < THEORY_LESSONS.length - 1 ? (
            <button
              type="button"
              onClick={() => setLessonIdx((i) => i + 1)}
              className="btn-gold text-sm px-5 py-2"
            >
              Next Lesson <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoSimulate}
              className="btn-gold text-sm px-5 py-2"
            >
              Go to Simulate Lab 🧪 →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
