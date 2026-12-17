import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import { BgSymbols } from '../components/TopNav.jsx';
import { ByteCharacter, MayaCharacter } from '../components/shared/CharacterArt.jsx';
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

  const allRecapSolved = recapSolvedCount === REFLECT_RECAP_QUESTIONS.length;
  const codeSolved = codeAnswer === REFLECT_CODE_CHALLENGE.correctIndex;
  const canComplete = allRecapSolved && codeSolved && Boolean(confidence);

  return (
    <PhaseShell>
      <div className="w-full max-w-5xl glass-card items-center fade-in-up z-20 my-auto gap-4 sm:gap-5">
        <div className="w-full flex flex-col items-center">
          <div className="phase-band phase-band--reflect" />
          <h2 className="text-main-heading flex items-center gap-2.5 text-center">
            <span>🏆</span>
            <span>Reflect · Master of the While Loop</span>
          </h2>
        </div>

        {/* Score Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
          <div className="bg-[#23164e]/95 border-2 border-purple-400/35 rounded-2xl p-3.5 flex flex-col items-center text-center shadow-lg">
            <span className="text-2xl">✨</span>
            <span className="text-number text-amber-400 mt-0.5">{xp}</span>
            <span className="text-label mt-0.5">Total XP</span>
          </div>

          <div className="bg-[#23164e]/95 border-2 border-purple-400/35 rounded-2xl p-3.5 flex flex-col items-center text-center shadow-lg">
            <span className="text-2xl">⭐</span>
            <span className="text-number text-amber-400 mt-0.5">{stars} / 30</span>
            <span className="text-label mt-0.5">Stars Earned</span>
          </div>

          <div className="bg-[#23164e]/95 border-2 border-purple-400/35 rounded-2xl p-3.5 flex flex-col items-center text-center shadow-lg">
            <span className="text-2xl">🛠️</span>
            <span className="text-number text-amber-400 mt-0.5">
              {WORKSHOP_PROJECTS.filter((p) => Boolean(completedProjects[p.id])).length} / 3
            </span>
            <span className="text-label mt-0.5">Projects Built</span>
          </div>
        </div>

        {/* World Results Overview */}
        <div className="w-full flex flex-col items-center gap-2">
          <span className="text-label text-amber-300">Level Results Overview</span>
          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2 w-full">
            {PRACTICE_WORLDS.map((w, idx) => {
              const res = worldResults[idx];
              return (
                <div
                  key={w.id}
                  className="bg-[#1d0f49]/85 border border-purple-400/35 rounded-xl p-2 flex flex-col items-center justify-between text-center"
                >
                  <span className="text-[12.5px] font-black text-slate-200">L{idx + 1}</span>
                  <span className="text-sm font-900 text-amber-400">
                    {res != null && res > 0 ? `${res}★` : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Takeaways + 8-Concept Recap */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
          <div className="bg-[#180c3b]/95 border border-purple-400/35 rounded-2xl p-4 sm:p-5 text-left flex flex-col gap-2.5">
            <h3 className="text-card-heading text-cyan-300">Key Concepts Mastered</h3>
            {KEY_TAKEAWAYS.map((tip, i) => (
              <div
                key={i}
                className="text-[14.5px] sm:text-[15.5px] font-extrabold text-slate-100 flex items-start gap-2 leading-relaxed"
              >
                <span className="text-amber-400 shrink-0">✦</span>
                <span>{tip}</span>
              </div>
            ))}
          </div>

          {/* 8 Interactive Recap Questions */}
          <div className="bg-[#180c3b]/95 border border-purple-400/35 rounded-2xl p-4 sm:p-5 text-left flex flex-col justify-between gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-label text-emerald-300">
                8-Concept Recap ({recapSolvedCount}/8)
              </span>
              <div className="flex flex-wrap items-center gap-1">
                <QuestionReplayButton
                  muted={muted}
                  label=""
                  onReplay={() => narrateQuestion(activeRecap.id, activeRecap.question, true)}
                />
                {REFLECT_RECAP_QUESTIONS.map((rq, idx) => (
                  <button
                    key={rq.id}
                    type="button"
                    onClick={() => setRecapIdx(idx)}
                    aria-label={`Recap ${idx + 1}: ${rq.topic}`}
                    className={`w-7 h-7 rounded-full text-xs font-black cursor-pointer transition ${
                      idx === recapIdx
                        ? 'bg-amber-400 text-slate-950'
                        : recapAnswers[rq.id] === rq.correctIndex
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <span className="text-xs font-mono text-cyan-300">{activeRecap.topic}</span>
            <p className="text-body text-[16px] sm:text-[17px] text-white font-extrabold leading-snug">
              {activeRecap.question}
            </p>

            <div className="flex flex-col gap-2">
              {activeRecap.options.map((opt, oIdx) => {
                const chosen = recapAnswers[activeRecap.id];
                const isThis = chosen === oIdx;
                const isRight = oIdx === activeRecap.correctIndex;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    onClick={() => {
                      if (recapAnswers[activeRecap.id] === oIdx) return;
                      setRecapAnswer(activeRecap.id, oIdx);
                      const ok = oIdx === activeRecap.correctIndex;
                      narrateFeedback({
                        feedbackText: ok
                          ? CORE_FEEDBACK_MESSAGES.reflect_recap_correct
                          : CORE_FEEDBACK_MESSAGES.reflect_recap_wrong,
                        category: ok ? 'correct' : 'wrong',
                        autoplay: !muted,
                      });
                    }}
                    className={`min-h-[42px] px-3.5 py-2 rounded-xl text-[14px] font-extrabold cursor-pointer transition border text-left ${
                      chosen === activeRecap.correctIndex && isRight
                        ? 'bg-emerald-600 text-white border-emerald-300'
                        : isThis
                          ? 'bg-amber-700 text-white border-amber-300'
                          : 'bg-white/10 text-slate-100 border-white/20 hover:border-cyan-300'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {recapAnswers[activeRecap.id] != null && (
              <div
                className={`text-[13.5px] font-extrabold px-3 py-2 rounded-xl border ${
                  recapAnswers[activeRecap.id] === activeRecap.correctIndex
                    ? 'bg-emerald-950/75 border-emerald-400/50 text-emerald-200'
                    : 'bg-amber-950/75 border-amber-400/50 text-amber-200'
                }`}
              >
                {recapAnswers[activeRecap.id] === activeRecap.correctIndex
                  ? CORE_FEEDBACK_MESSAGES.reflect_recap_correct
                  : CORE_FEEDBACK_MESSAGES.reflect_recap_wrong}
              </div>
            )}
          </div>
        </div>

        {/* Final Coding Challenge */}
        <div className="w-full bg-[#180c3b]/95 border-2 border-cyan-400/35 rounded-2xl p-4 sm:p-5 text-left flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-card-heading text-cyan-300">
              🐍 {REFLECT_CODE_CHALLENGE.title}
            </h3>
            <span
              className={`text-xs font-black px-3 py-1 rounded-full border ${
                codeSolved
                  ? 'bg-emerald-800/70 border-emerald-400 text-emerald-200'
                  : 'bg-white/10 border-white/20 text-slate-300'
              }`}
            >
              {codeSolved ? '✅ Challenge Solved!' : 'Complete the loop'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <pre className="bg-[#09041c] border border-cyan-400/40 rounded-2xl p-4 font-mono text-xs sm:text-sm text-cyan-200 overflow-x-auto leading-relaxed">
              {[
                ...REFLECT_CODE_CHALLENGE.codePrefix,
                codeSolved ? REFLECT_CODE_CHALLENGE.options[0] : '    # ??? (missing update!)',
                ...REFLECT_CODE_CHALLENGE.codeSuffix,
              ].join('\n')}
            </pre>

            <div className="flex flex-col gap-2">
              <p className="text-body text-[15px] sm:text-base text-white font-extrabold">
                {REFLECT_CODE_CHALLENGE.prompt}
              </p>
              {REFLECT_CODE_CHALLENGE.options.map((opt, idx) => {
                const picked = codeAnswer === idx;
                const isRight = idx === REFLECT_CODE_CHALLENGE.correctIndex;
                return (
                  <button
                    key={idx}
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
                    className={`min-h-[42px] px-4 py-2 rounded-xl font-mono text-sm font-extrabold text-left border transition cursor-pointer ${
                      codeSolved && isRight
                        ? 'bg-emerald-600 text-white border-emerald-300'
                        : picked && !isRight
                          ? 'bg-amber-700 text-white border-amber-300'
                          : 'bg-[#1a0a39] text-cyan-200 border-purple-400/40 hover:border-cyan-300'
                    }`}
                  >
                    {opt.trim()}
                  </button>
                );
              })}
              {codeAnswer != null && (
                <p
                  className={`text-xs sm:text-sm font-extrabold mt-1 ${
                    codeSolved ? 'text-emerald-300' : 'text-amber-200'
                  }`}
                >
                  {codeSolved
                    ? `✅ ${REFLECT_CODE_CHALLENGE.explanation}`
                    : '🤖 Hint: We start at 1 and want to climb 1 → 2 → 3 → 4 to exit <= 3!'}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Confidence Check-In */}
        <div className="w-full flex flex-wrap items-center justify-center gap-2.5">
          <span className="text-label text-slate-200 mr-1">How do you feel about Python while loops?</span>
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
              {lvl.emoji} {lvl.label}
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
            <span>Claim WHILE LOOP MASTER Badge! 🏅</span>
          </button>
          {!canComplete && (
            <span className="text-xs font-bold text-slate-300 text-center">
              Solve all 8 recap questions ({recapSolvedCount}/8), complete the Final Coding Challenge ({codeSolved ? '✓' : '0/1'}), and select your confidence!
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

  const confObj = CONFIDENCE_LEVELS.find((c) => c.id === confidence);
  const concepts = [
    'Loops & Repetition',
    'Variables & Initialization',
    'Boolean True / False',
    'Condition Checks',
    'Loop Body & Indentation',
    'Increment & Decrement',
    'Termination & Infinite Loops',
  ];

  return (
    <div className="flex-1 w-full flex flex-col items-center justify-center p-4 relative select-none z-20">
      <BgSymbols />

      <div className="w-full max-w-2xl glass-card items-center text-center fade-in-up z-30 my-auto gap-4 border-2 border-amber-400/65 shadow-[0_0_50px_rgba(250,204,21,0.28)]">
        <div className="w-full border-2 border-dashed border-amber-400/45 rounded-2xl p-5 sm:p-6 flex flex-col items-center gap-4 bg-[#1a0a39]/75">
          <div className="flex items-center justify-center gap-3">
            <MayaCharacter mood="happy" className="w-16 h-16" />
            <span className="text-5xl animate-bounce">🏅</span>
            <ByteCharacter mood="excited" className="w-16 h-16" />
          </div>

          <div className="bg-[#23164e] border border-amber-400/60 text-amber-300 text-xs sm:text-sm font-black px-5 py-1.5 rounded-full tracking-wider uppercase shadow-md">
            Badge Unlocked: WHILE LOOP MASTER
          </div>

          <h1 className="text-main-heading text-amber-300">
            Mission Complete, Explorer!
          </h1>

          <p className="text-body text-slate-100 leading-relaxed font-extrabold max-w-lg">
            You helped Byte conquer The Loop Laboratory and learned how to control Python while loops safely and creatively!
          </p>

          {confObj && (
            <div className="px-4 py-1.5 rounded-full bg-purple-900/65 border border-purple-400/45 text-sm font-extrabold text-purple-100">
              Self-Check: {confObj.emoji} {confObj.label}
            </div>
          )}

          {/* Stats */}
          <div className="w-full bg-[#11072d] border border-white/15 rounded-2xl p-4 grid grid-cols-3 gap-2 items-center">
            <div className="flex flex-col items-center">
              <span className="text-amber-400 font-display text-xl sm:text-2xl">{xp} XP</span>
              <span className="text-slate-300 text-xs sm:text-sm">Total XP</span>
            </div>
            <div className="flex flex-col items-center border-x border-white/15">
              <span className="text-amber-300 font-display text-xl sm:text-2xl">{stars} ⭐</span>
              <span className="text-slate-300 text-xs sm:text-sm">Stars Earned</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-cyan-300 font-display text-xl sm:text-2xl">{bestStreak}★</span>
              <span className="text-slate-300 text-xs sm:text-sm">Best Level</span>
            </div>
          </div>

          {/* Concepts Learned + Projects Completed */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
            <div className="bg-[#11072d] border border-purple-400/35 rounded-2xl p-3.5">
              <p className="font-display text-sm text-cyan-300 mb-2">Concepts Mastered:</p>
              <ul className="flex flex-col gap-1 text-xs font-extrabold text-slate-200">
                {concepts.map((c) => (
                  <li key={c}>✅ {c}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#11072d] border border-purple-400/35 rounded-2xl p-3.5">
              <p className="font-display text-sm text-amber-300 mb-2">Mini Projects:</p>
              <ul className="flex flex-col gap-1.5 text-xs font-extrabold">
                {WORKSHOP_PROJECTS.map((pr) => {
                  const built = Boolean(completedProjects[pr.id]);
                  return (
                    <li key={pr.id} className={built ? 'text-emerald-300' : 'text-slate-300'}>
                      {built ? '🏆' : '🛠️'} {pr.shortTitle} {built ? '(Completed!)' : '(Available in Workshop)'}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <button type="button" onClick={onRestart} className="btn-gold px-8 py-3 mt-1">
            🔄 Play Module Again
          </button>
        </div>
      </div>
    </div>
  );
}
