import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import { BgSymbols } from '../components/TopNav.jsx';
import { ByteCharacter, CupcakeIcon, MayaCharacter } from '../components/shared/CharacterArt.jsx';
import { CORE_FEEDBACK_MESSAGES } from '../data/feedbackData.js';
import {
  CONFIDENCE_LEVELS,
  KEY_TAKEAWAYS,
  REFLECT_CODE_CHALLENGE,
  REFLECT_RECAP_QUESTIONS,
} from '../data/storyData.js';
import { WORKSHOP_PROJECTS } from '../data/simulationData.js';
import { PRACTICE_WORLDS } from '../data/practiceData.js';
import {
  narrateCompletion,
  narrateFeedback,
  narrateQuestion,
  playChime,
  stopNarration,
} from '../audio.js';

export function ReflectPhase({
  xp,
  stars,
  bestStreak,
  worldResults,
  completedProjects = {},
  reflectState,
  onUpdateReflect,
  muted,
  onComplete,
}) {
  const [recapIdx, setRecapIdx] = useState(0);
  const [localRecapAnswers, setLocalRecapAnswers] = useState({});
  const [localCodeAnswer, setLocalCodeAnswer] = useState(null);
  const [localConfidence, setLocalConfidence] = useState(null);

  const recapAnswers = reflectState ? reflectState.recapAnswers : localRecapAnswers;
  const codeAnswer = reflectState ? reflectState.codeChallengeAnswer : localCodeAnswer;
  const confidence = reflectState ? reflectState.confidence : localConfidence;

  const setRecapAnswer = (qId, oIdx) => {
    if (onUpdateReflect) {
      onUpdateReflect((prev) => ({
        ...prev,
        recapAnswers: { ...prev.recapAnswers, [qId]: oIdx },
      }));
    } else {
      setLocalRecapAnswers((prev) => ({ ...prev, [qId]: oIdx }));
    }
  };

  const setCodeAnswer = (oIdx) => {
    if (onUpdateReflect) onUpdateReflect({ codeChallengeAnswer: oIdx });
    else setLocalCodeAnswer(oIdx);
  };

  const setConfidence = (val) => {
    if (onUpdateReflect) onUpdateReflect({ confidence: val });
    else setLocalConfidence(val);
  };

  const activeRecap = REFLECT_RECAP_QUESTIONS[recapIdx];
  const recapSolvedCount = REFLECT_RECAP_QUESTIONS.filter(
    (q) => recapAnswers[q.id] === q.correctIndex
  ).length;
  const totalRecap = REFLECT_RECAP_QUESTIONS.length;

  useEffect(() => {
    narrateQuestion(activeRecap.id, activeRecap.question, !muted);
    return () => stopNarration();
  }, [activeRecap.id, activeRecap.question, muted]);

  const handleSubmit = () => {
    if (!muted) {
      narrateCompletion(CORE_FEEDBACK_MESSAGES.reflect_done, true);
    }
    try {
      confetti({ particleCount: 130, spread: 85, origin: { y: 0.6 } });
    } catch {
      // ignore confetti errors
    }
    onComplete(confidence);
  };

  const allRecapSolved = recapSolvedCount === totalRecap;
  const codeSolved = codeAnswer === REFLECT_CODE_CHALLENGE.correctIndex;
  const canComplete = allRecapSolved && codeSolved && Boolean(confidence);

  const projectsDoneCount = WORKSHOP_PROJECTS.filter((p) =>
    Boolean(completedProjects[p.id])
  ).length;
  const worldsDoneCount = (worldResults || []).filter((r) => r != null && r > 0).length;

  return (
    <PhaseShell>
      <div className="w-full max-w-5xl glass-card items-center fade-in-up z-20 my-auto gap-5">
        <div className="phase-band phase-band--reflect" />
        <div className="flex flex-wrap items-center justify-center gap-3">
          <h2 className="text-main-heading flex items-center gap-2.5 text-center">
            <span>📝</span>
            <span>Reflect · Master of the For Loop</span>
          </h2>
          <QuestionReplayButton
            muted={muted}
            label="Read"
            onReplay={() => narrateQuestion(activeRecap.id, activeRecap.question, true)}
          />
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
          <div className="bg-[#1a0a39]/90 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center">
            <span className="text-number text-amber-400 mt-0.5">{stars} / 30</span>
            <span className="text-label mt-0.5">Stars Earned</span>
          </div>
          <div className="bg-[#1a0a39]/90 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center">
            <span className="text-number text-cyan-300 mt-0.5">{xp}</span>
            <span className="text-label mt-0.5">Total XP</span>
          </div>
          <div className="bg-[#1a0a39]/90 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center">
            <span className="text-number text-emerald-300 mt-0.5">{worldsDoneCount} / 10</span>
            <span className="text-label mt-0.5">Levels Cleared</span>
          </div>
          <div className="bg-[#1a0a39]/90 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center">
            <span className="text-number text-pink-300 mt-0.5">{projectsDoneCount} / 3</span>
            <span className="text-label mt-0.5">Mini Apps</span>
          </div>
        </div>

        {/* Core Takeaways + Recap Check */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 w-full items-start">
          {/* Takeaways */}
          <div className="lg:col-span-5 bg-[#120731] border border-purple-400/35 rounded-2xl p-4 text-left flex flex-col gap-2.5">
            <h3 className="font-display text-base text-amber-300">
              What You Learned About For Loops
            </h3>
            <ul className="space-y-2">
              {KEY_TAKEAWAYS.map((t) => (
                <li
                  key={t.id}
                  className="bg-[#1b0e43] border border-purple-400/25 rounded-xl p-2.5 text-xs sm:text-sm font-bold text-slate-100"
                >
                  <span className="text-amber-300 font-display block">{t.title}</span>
                  <span>{t.text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Recap Questions + Final Code Challenge */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Recap Stepper */}
            <div className="bg-[#120731] border-2 border-purple-400/40 rounded-2xl p-4 text-left flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-sm text-amber-300">
                  Concept Check ({recapSolvedCount}/{totalRecap} Solved)
                </span>
                <div className="flex flex-wrap gap-1">
                  {REFLECT_RECAP_QUESTIONS.map((q, i) => {
                    const solved = recapAnswers[q.id] === q.correctIndex;
                    const active = i === recapIdx;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setRecapIdx(i)}
                        className={`w-7 h-7 rounded-full font-display text-xs cursor-pointer border ${
                          active
                            ? 'bg-amber-400 text-slate-950 border-white'
                            : solved
                              ? 'bg-emerald-500 text-slate-950 border-emerald-200'
                              : 'bg-[#1b0e43] text-slate-300 border-white/20'
                        }`}
                      >
                        {solved ? '✓' : i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="font-display text-base text-white">{activeRecap.question}</p>

              <div className="grid grid-cols-1 gap-2">
                {activeRecap.options.map((opt, idx) => {
                  const picked = recapAnswers[activeRecap.id] === idx;
                  const right = idx === activeRecap.correctIndex;
                  const showRight = picked && right;
                  const showWrong = picked && !right;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setRecapAnswer(activeRecap.id, idx);
                        if (right) {
                          playChime('correct');
                          narrateFeedback({
                            feedbackText: CORE_FEEDBACK_MESSAGES.reflect_recap_correct,
                            explanationText: activeRecap.explanation,
                            category: 'correct',
                            autoplay: !muted,
                          });
                        } else {
                          playChime('wrong');
                        }
                      }}
                      className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-left border transition cursor-pointer ${
                        showRight
                          ? 'bg-emerald-600/40 border-emerald-400 text-emerald-100'
                          : showWrong
                            ? 'bg-rose-600/40 border-rose-400 text-rose-100'
                            : 'bg-[#1a0a39] border-purple-400/35 text-slate-100 hover:border-amber-300'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {recapAnswers[activeRecap.id] === activeRecap.correctIndex && (
                <div className="text-xs sm:text-sm font-bold text-emerald-200 bg-emerald-950/60 border border-emerald-400/40 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                  <span>✅ {activeRecap.explanation}</span>
                  {recapIdx < totalRecap - 1 && (
                    <button
                      type="button"
                      onClick={() => setRecapIdx((i) => i + 1)}
                      className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-display text-xs cursor-pointer shrink-0"
                    >
                      Next →
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Final Coding Challenge */}
            <div className="bg-[#120731] border-2 border-cyan-400/40 rounded-2xl p-4 text-left flex flex-col gap-3">
              <div className="font-display text-sm text-cyan-300">
                🏆 Final Bakery Code Challenge
              </div>
              <p className="text-xs sm:text-sm font-extrabold text-white">
                {REFLECT_CODE_CHALLENGE.prompt}
              </p>
              <div className="grid grid-cols-1 gap-2">
                {REFLECT_CODE_CHALLENGE.options.map((opt, idx) => {
                  const picked = codeAnswer === idx;
                  const isRight = idx === REFLECT_CODE_CHALLENGE.correctIndex;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setCodeAnswer(idx);
                        if (isRight) {
                          playChime('correct');
                          narrateFeedback({
                            feedbackText: CORE_FEEDBACK_MESSAGES.reflect_recap_correct,
                            explanationText: REFLECT_CODE_CHALLENGE.explanation,
                            category: 'correct',
                            autoplay: !muted,
                          });
                        } else {
                          playChime('wrong');
                        }
                      }}
                      className={`p-3 rounded-xl font-mono text-xs text-left border transition cursor-pointer ${
                        codeSolved && isRight
                          ? 'bg-emerald-600/35 border-emerald-400 text-white'
                          : picked && !isRight
                            ? 'bg-amber-700/45 border-amber-300 text-white'
                            : 'bg-[#1a0a39] border-purple-400/40 text-cyan-100 hover:border-cyan-300'
                      }`}
                    >
                      <div className="font-display text-amber-300 mb-1">{opt.label}</div>
                      <pre className="whitespace-pre-wrap leading-relaxed">{opt.code}</pre>
                    </button>
                  );
                })}
              </div>

              {codeAnswer != null && (
                <p className={`text-xs sm:text-sm font-extrabold ${codeSolved ? 'text-emerald-300' : 'text-amber-200'}`}>
                  {codeSolved
                    ? `✅ ${REFLECT_CODE_CHALLENGE.explanation}`
                    : '🤖 Hint: Look for range(1, 4) to print 1, 2, 3, with "Order complete!" NOT indented inside the loop!'}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Confidence Check-In */}
        <div className="w-full flex flex-wrap items-center justify-center gap-2.5">
          <span className="text-label text-slate-200 mr-1">
            How do you feel about Python for loops?
          </span>
          {CONFIDENCE_LEVELS.map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setConfidence(lvl.id)}
              className={`min-h-[42px] px-4 py-1.5 rounded-full font-display text-[14.5px] sm:text-[15.5px] cursor-pointer transition border-2 ${
                confidence === lvl.id
                  ? 'bg-amber-400 text-slate-950 border-white shadow-md scale-105'
                  : 'bg-[#1a0a39] text-slate-100 border-purple-400/35 hover:border-amber-300'
              }`}
            >
              {lvl.icon} {lvl.label}
            </button>
          ))}
        </div>

        {/* Submit */}
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            disabled={!canComplete}
            onClick={handleSubmit}
            className="btn-gold px-8 py-3 shadow-[0_0_25px_rgba(250,204,21,0.6)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>Claim FOR LOOP MASTER Badge! 🏅</span>
          </button>
          {!canComplete && (
            <span className="text-xs font-bold text-slate-300 text-center">
              Solve all {totalRecap} recap questions ({recapSolvedCount}/{totalRecap}), complete the Final Challenge ({codeSolved ? '✓' : '0/1'}), and select your confidence!
            </span>
          )}
        </div>
      </div>
    </PhaseShell>
  );
}

export function CelebrationScreen({ xp, stars, bestStreak, completedProjects = {}, confidence, onRestart }) {
  useEffect(() => {
    try {
      confetti({ particleCount: 160, spread: 95, origin: { y: 0.5 } });
    } catch {
      // ignore
    }
  }, []);

  const projectsDoneCount = WORKSHOP_PROJECTS.filter((p) =>
    Boolean(completedProjects[p.id])
  ).length;
  const confObj = CONFIDENCE_LEVELS.find((c) => c.id === confidence) || CONFIDENCE_LEVELS[2];

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <BgSymbols />
      <div className="w-full max-w-2xl glass-card items-center text-center fade-in-up z-20 gap-4">
        <div className="flex items-center justify-center gap-4">
          <MayaCharacter mood="celebrating" className="w-20 h-20 sm:w-24 sm:h-24" />
          <div className="flex gap-1.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <CupcakeIcon key={i} paletteIndex={i} collected className="w-7 h-7 animate-bounce" />
            ))}
          </div>
          <ByteCharacter mood="celebrating" className="w-20 h-20 sm:w-24 sm:h-24" />
        </div>

        <div className="px-5 py-2 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 font-display text-base sm:text-xl shadow-[0_0_28px_rgba(250,204,21,0.6)]">
          🏅 Badge Unlocked: FOR LOOP MASTER
        </div>

        <h2 className="text-main-heading text-white">Mission Complete, Explorer!</h2>
        <p className="text-body text-slate-200 max-w-lg">
          You helped Byte collect cupcakes cleanly and mastered Python for loops,{' '}
          <code className="text-amber-300 font-mono">range()</code>, fixed lists, and automatic stops!
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
          <div className="bg-[#1a0a39] border border-amber-400/40 rounded-2xl p-3 flex flex-col items-center">
            <span className="text-amber-300 font-display text-xl sm:text-2xl">{xp}</span>
            <span className="text-slate-300 text-xs sm:text-sm">Total XP</span>
          </div>
          <div className="bg-[#1a0a39] border border-amber-400/40 rounded-2xl p-3 flex flex-col items-center">
            <span className="text-amber-300 font-display text-xl sm:text-2xl">{stars} ⭐</span>
            <span className="text-slate-300 text-xs sm:text-sm">Stars Earned</span>
          </div>
          <div className="bg-[#1a0a39] border border-amber-400/40 rounded-2xl p-3 flex flex-col items-center">
            <span className="text-emerald-300 font-display text-xl sm:text-2xl">{projectsDoneCount}/3</span>
            <span className="text-slate-300 text-xs sm:text-sm">Mini Apps</span>
          </div>
          <div className="bg-[#1a0a39] border border-amber-400/40 rounded-2xl p-3 flex flex-col items-center">
            <span className="text-cyan-300 font-display text-xl sm:text-2xl">{bestStreak}x</span>
            <span className="text-slate-300 text-xs sm:text-sm">Best Streak</span>
          </div>
        </div>

        <div className="bg-[#150834] border border-purple-400/40 rounded-2xl px-4 py-2.5 text-sm font-bold text-purple-100">
          Your Level: {confObj.icon} <strong className="text-amber-300">{confObj.label}</strong> —{' '}
          {PRACTICE_WORLDS.length} levels ready whenever you want to replay!
        </div>

        <button type="button" onClick={onRestart} className="btn-gold px-8 py-3 mt-1">
          🔄 Replay Module From Start
        </button>
      </div>
    </div>
  );
}
