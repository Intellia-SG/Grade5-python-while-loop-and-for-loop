import React, { useEffect, useRef, useState } from 'react';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { FeedbackModal } from '../components/shared/FeedbackModal.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import { PRACTICE_WORLDS } from '../data/practiceData.js';
import { CORE_FEEDBACK_MESSAGES } from '../data/feedbackData.js';
import {
  areAllWorldsCompleted,
  calculateWorldStars,
  isWorldUnlocked,
} from '../utils/progressManager.js';
import {
  narrate,
  narrateEncouragement,
  narrateFeedback,
  narrateHint,
  narrateQuestion,
  playChime,
  stopNarration,
} from '../audio.js';

/* =========================================================================
   PRACTICE WORLD SELECT (10 PROGRESSIVE LEVELS + BADGES)
   ========================================================================= */
export function PracticeWorldSelect({ worldResults, onPlay, onGoReflect }) {
  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);
  const allWorldsCompleted = areAllWorldsCompleted(worldResults);
  const earnedBadges = PRACTICE_WORLDS.filter((_, idx) => (worldResults[idx] || 0) > 0);

  return (
    <PhaseShell>
      <div className="w-full max-w-5xl glass-card items-center text-center fade-in-up z-20 my-auto gap-4 sm:gap-5">
        <div className="phase-band phase-band--play mb-0" />

        {/* Header Row */}
        <div className="w-full flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-left">
            <span className="text-3xl sm:text-4xl">🎮</span>
            <div>
              <h2 className="text-section-heading text-emerald-200">
                Practice · While Loop Masters
              </h2>
              <p className="text-supporting text-emerald-300 mt-0.5">
                10 Progressive Levels · Score at least 2/5 (1⭐) to unlock the next level!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="bg-[#1a0a39]/90 border-2 border-emerald-400/45 rounded-full px-4 py-1.5 flex items-center gap-2 shadow-lg">
              <span className="text-amber-400 text-lg">⭐</span>
              <span className="font-display text-white text-base">{totalStars} / 30</span>
            </div>

            {allWorldsCompleted && (
              <button type="button" onClick={onGoReflect} className="btn-gold px-5 py-2 animate-bounce">
                Go to Reflect 📝
              </button>
            )}
          </div>
        </div>

        {/* Earned Badges Strip */}
        {earnedBadges.length > 0 && (
          <div className="w-full bg-[#140933]/85 border border-amber-400/35 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-display text-amber-300 mr-1">🏅 Badges Earned:</span>
            {earnedBadges.map((w) => (
              <span
                key={w.id}
                className="px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-300/45 text-xs font-extrabold text-amber-100"
              >
                {w.icon} {w.badgeName}
              </span>
            ))}
          </div>
        )}

        {/* 10 Worlds Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 w-full">
          {PRACTICE_WORLDS.map((w, idx) => {
            const unlocked = isWorldUnlocked(worldResults, idx);
            const stars = worldResults[idx];

            return (
              <button
                key={w.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onPlay(idx)}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-between text-center transition-all duration-300 min-h-[168px] ${
                  unlocked
                    ? 'bg-[#1a0a39]/95 border-emerald-400/50 hover:border-emerald-300 hover:scale-[1.02] cursor-pointer shadow-xl'
                    : 'bg-[#140933]/45 border-white/10 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="w-full flex items-center justify-between text-[12px] font-black text-slate-300">
                  <span className="bg-white/10 px-2.5 py-0.5 rounded-md">{w.range}</span>
                  <span className="text-emerald-300 font-mono">5 Qs</span>
                </div>

                <span className="text-4xl my-2 drop-shadow-md">{unlocked ? w.icon : '🔒'}</span>

                <div className="flex flex-col items-center">
                  <span className="font-display text-white text-[15.5px] leading-tight">
                    {w.name}
                  </span>
                  <span className="text-[12px] font-bold text-cyan-300 mt-0.5">
                    {w.modeLabel}
                  </span>
                </div>

                <div className="mt-2">
                  {unlocked ? (
                    stars != null && stars > 0 ? (
                      <span className="text-amber-400 text-base tracking-widest font-black">
                        {'★'.repeat(stars)}
                        {'☆'.repeat(3 - stars)}
                      </span>
                    ) : (
                      <span className="text-emerald-400 text-sm font-900">Play →</span>
                    )
                  ) : (
                    <span className="text-slate-400 text-[12.5px] font-extrabold">
                      Clear prev level
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </PhaseShell>
  );
}

/* =========================================================================
   CODE BLOCK ARRANGER (SUPPORTS DRAG-AND-DROP + CLICK/TAP CONTROLS)
   ========================================================================= */
function BlockArranger({ blocks, submitted, onSubmitOrder }) {
  const [available, setAvailable] = useState(() => blocks.map((text, id) => ({ id, text })));
  const [placed, setPlaced] = useState([]);
  const [dragItem, setDragItem] = useState(null);

  useEffect(() => {
    setAvailable(blocks.map((text, id) => ({ id, text })));
    setPlaced([]);
    setDragItem(null);
  }, [blocks]);

  const moveToPlaced = (item) => {
    if (submitted) return;
    playChime('tick');
    setAvailable((prev) => prev.filter((x) => x.id !== item.id));
    setPlaced((prev) => [...prev, item]);
  };

  const removeFromPlaced = (item) => {
    if (submitted) return;
    playChime('tick');
    setPlaced((prev) => prev.filter((x) => x.id !== item.id));
    setAvailable((prev) => [...prev, item]);
  };

  const moveUp = (idx) => {
    if (submitted || idx === 0) return;
    playChime('tick');
    setPlaced((prev) => {
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  };

  const moveDown = (idx) => {
    if (submitted || idx === placed.length - 1) return;
    playChime('tick');
    setPlaced((prev) => {
      const next = [...prev];
      [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
      return next;
    });
  };

  const handleDropOnSlot = (targetIdx) => {
    if (submitted || !dragItem) return;
    if (dragItem.from === 'available') {
      const item = dragItem.item;
      setAvailable((prev) => prev.filter((x) => x.id !== item.id));
      setPlaced((prev) => {
        const next = [...prev];
        next.splice(targetIdx, 0, item);
        return next;
      });
    } else if (dragItem.from === 'placed') {
      setPlaced((prev) => {
        const next = [...prev];
        const [moved] = next.splice(dragItem.idx, 1);
        next.splice(targetIdx, 0, moved);
        return next;
      });
    }
    setDragItem(null);
  };

  return (
    <div className="w-full flex flex-col gap-3 text-left">
      {/* Drop / Target Program Zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={() => {
          if (dragItem?.from === 'available') moveToPlaced(dragItem.item);
          setDragItem(null);
        }}
        className="w-full bg-[#09041c] border-2 border-dashed border-cyan-400/55 rounded-2xl p-3.5 min-h-[140px] flex flex-col gap-2"
      >
        <span className="text-[11px] font-mono text-cyan-300 uppercase tracking-wider">
          Your Python Program (Drag or tap blocks into order):
        </span>

        {placed.length === 0 ? (
          <p className="text-xs font-bold text-slate-400 py-6 text-center">
            Tap or drag blocks from below to build your while loop here!
          </p>
        ) : (
          placed.map((item, idx) => (
            <div
              key={item.id}
              draggable={!submitted}
              onDragStart={() => setDragItem({ from: 'placed', item, idx })}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.stopPropagation();
                handleDropOnSlot(idx);
              }}
              className="flex items-center justify-between gap-2 bg-[#1a0a39] border border-purple-400/50 rounded-xl px-3 py-2"
            >
              <pre className="font-mono text-xs sm:text-sm text-amber-200 m-0 whitespace-pre">
                {item.text}
              </pre>
              {!submitted && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label="Move line up"
                    disabled={idx === 0}
                    onClick={() => moveUp(idx)}
                    className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white disabled:opacity-30 cursor-pointer"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label="Move line down"
                    disabled={idx === placed.length - 1}
                    onClick={() => moveDown(idx)}
                    className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white disabled:opacity-30 cursor-pointer"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    aria-label="Remove line"
                    onClick={() => removeFromPlaced(item)}
                    className="w-7 h-7 rounded-lg bg-rose-500/25 hover:bg-rose-500/45 text-xs font-bold text-rose-200 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Available Blocks Tray */}
      {available.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {available.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={submitted}
              draggable={!submitted}
              onDragStart={() => setDragItem({ from: 'available', item })}
              onClick={() => moveToPlaced(item)}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#1d0f49] hover:bg-[#2a1765] border-2 border-purple-400/45 hover:border-amber-300 font-mono text-xs sm:text-sm text-cyan-200 cursor-pointer transition"
            >
              <pre className="m-0 whitespace-pre">{item.text}</pre>
            </button>
          ))}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          disabled={submitted || available.length > 0}
          onClick={() => onSubmitOrder(placed.map((p) => p.text))}
          className="btn-gold px-6 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
        >
          ▶ Run &amp; Check Code
        </button>
      </div>
    </div>
  );
}

/* =========================================================================
   PRACTICE QUIZ RUNNER
   ========================================================================= */
export function PracticeQuiz({ worldIndex, muted, addXp, onFinish }) {
  const world = PRACTICE_WORLDS[worldIndex];
  const questions = world.questions;
  const totalQs = questions.length;
  const isGuided = world.mode === 'guided';
  const isTimed = world.mode === 'timed';
  const isBoss = world.mode === 'boss';
  const xpReward = world.xpPerCorrect || 10;

  const [qIndex, setQIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [popupState, setPopupState] = useState(null);
  const [timeLeft, setTimeLeft] = useState(world.timeLimit || 40);

  const timerRef = useRef(null);
  const countdownRef = useRef(null);
  const advanceCancelledRef = useRef(false);
  const pendingResultRef = useRef(null);

  const qData = questions[qIndex];

  useEffect(() => {
    setSubmitted(false);
    setSelectedIdx(null);
    setHintLevel(0);
    setPopupState(null);
    setTimeLeft(world.timeLimit || 40);
    advanceCancelledRef.current = false;
    pendingResultRef.current = null;

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
      stopNarration();
    };
  }, [qIndex, worldIndex, world.timeLimit]);

  useEffect(() => {
    if (lives > 0 && qData?.prompt && !submitted) {
      narrateQuestion(qData.id, qData.prompt, !muted);
    }
    return () => stopNarration();
  }, [qData.id, qData.prompt, muted, lives, submitted]);

  useEffect(() => {
    if (lives <= 0) {
      narrateEncouragement(CORE_FEEDBACK_MESSAGES.practice_out_of_hearts, !muted);
    }
  }, [lives, muted]);

  useEffect(() => {
    if (!isTimed || submitted || lives <= 0 || popupState) return undefined;
    countdownRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(countdownRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(countdownRef.current);
  }, [isTimed, submitted, lives, popupState, qIndex]);

  useEffect(() => {
    if (isTimed && timeLeft === 0 && !submitted && lives > 0 && !popupState) {
      finalizeAnswer(false, "Time's Up! ");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, isTimed, submitted, lives, popupState]);

  const restartQuiz = () => {
    setQIndex(0);
    setLives(3);
    setStreak(0);
    setCorrectCount(0);
    setSubmitted(false);
    setSelectedIdx(null);
    setHintLevel(0);
    setPopupState(null);
    setTimeLeft(world.timeLimit || 40);
  };

  const advanceAfterFeedback = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    stopNarration();
    setPopupState(null);
    const pending = pendingResultRef.current;
    pendingResultRef.current = null;
    if (!pending) return;
    if (pending.updatedLives > 0) {
      if (qIndex < totalQs - 1) {
        setQIndex((i) => i + 1);
      } else {
        onFinish(worldIndex, calculateWorldStars(pending.updatedCorrectCount, totalQs));
      }
    }
  };

  const finalizeAnswer = async (isCorrect, prefix = '') => {
    setSubmitted(true);
    advanceCancelledRef.current = false;
    let updatedLives = lives;
    let updatedCorrectCount = correctCount;
    let feedbackMsg = '';

    if (isCorrect) {
      updatedCorrectCount = correctCount + 1;
      const nextStreak = streak + 1;
      setCorrectCount(updatedCorrectCount);
      setStreak(nextStreak);
      addXp(xpReward);
      feedbackMsg = isBoss
        ? CORE_FEEDBACK_MESSAGES.practice_boss_hit
        : nextStreak === 3
          ? CORE_FEEDBACK_MESSAGES.practice_streak_3
          : CORE_FEEDBACK_MESSAGES.practice_correct;
      setPopupState({
        type: 'correct',
        title: isBoss ? 'Boss Hit! ⚔️' : 'Awesome! 🎉',
        text: qData.explanation,
        feedbackMsg,
        hints: qData.hints,
      });
    } else {
      updatedLives = lives - 1;
      setLives(updatedLives);
      setStreak(0);
      feedbackMsg = prefix
        ? CORE_FEEDBACK_MESSAGES.practice_timeout
        : CORE_FEEDBACK_MESSAGES.practice_wrong;
      setPopupState({
        type: 'incorrect',
        title: prefix ? "Time's Up!" : "Good try! Let's trace it!",
        text: qData.explanation,
        feedbackMsg,
        hints: qData.hints,
      });
    }

    pendingResultRef.current = { updatedLives, updatedCorrectCount };

    const finishedAudio = await narrateFeedback({
      feedbackText: feedbackMsg,
      explanationText: isCorrect ? qData.explanation : null,
      category: isCorrect ? 'correct' : 'wrong',
      autoplay: !muted,
    });

    if (advanceCancelledRef.current) return;
    timerRef.current = setTimeout(() => {
      if (!advanceCancelledRef.current) {
        advanceAfterFeedback();
      }
    }, finishedAudio ? 900 : 2100);
  };

  const handleOptionClick = (idx) => {
    if (submitted || lives <= 0 || popupState) return;
    setSelectedIdx(idx);
    finalizeAnswer(idx === qData.correctIndex);
  };

  const handleCheckOrder = (order) => {
    if (submitted || lives <= 0 || popupState) return;
    const isOk =
      order.length === qData.correctOrder.length &&
      order.every((line, i) => line === qData.correctOrder[i]);
    finalizeAnswer(isOk);
  };

  const isGameOver = lives <= 0;
  const progressPercent = Math.round(((qIndex + 1) / totalQs) * 100);
  const bossHpRemaining = Math.max(0, totalQs - correctCount);
  const hintsList = qData.hints || [];
  const canUseCardHints = (isGuided || lives < 3) && hintsList.length > 0;

  const handleProgressiveHint = () => {
    advanceCancelledRef.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);
    if (hintsList.length === 0) return;

    if (hintLevel < hintsList.length) {
      const nextLevel = hintLevel + 1;
      setHintLevel(nextLevel);
      if (!muted) narrateHint(hintsList[nextLevel - 1], true);
    } else if (!muted) {
      narrateHint(hintsList[hintLevel - 1], true);
    }
  };

  const displayCode = qData.codeLines || qData.codePrefix || null;

  return (
    <PhaseShell>
      {!isGameOver && (
        <FeedbackModal
          popupState={popupState}
          muted={muted}
          hintLevel={hintLevel}
          onReplay={() => {
            advanceCancelledRef.current = true;
            if (timerRef.current) clearTimeout(timerRef.current);
            if (!popupState) return;
            narrateFeedback({
              feedbackText: popupState.feedbackMsg,
              explanationText: popupState.type === 'correct' ? qData.explanation : null,
              category: popupState.type === 'correct' ? 'correct' : 'wrong',
              autoplay: true,
            });
          }}
          onUnlockOrReplayHint={handleProgressiveHint}
          onContinue={advanceAfterFeedback}
        />
      )}

      <div className="w-full max-w-4xl flex flex-col items-center text-center fade-in-up z-20 my-auto gap-3">
        <div className="w-full flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={() => onFinish(worldIndex, null)}
            className="btn-secondary min-h-[40px] px-4 py-1.5 text-sm"
          >
            ← Levels
          </button>
          <span className="bg-[#1a0a39]/90 border border-cyan-400/45 text-cyan-300 font-display text-sm px-4 py-1.5 rounded-full">
            {world.modeLabel}
          </span>
        </div>

        <div className="w-full bg-[#1b0e43]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-md flex flex-col items-center relative gap-3.5">
          <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 font-display text-base sm:text-xl px-6 py-1.5 rounded-full shadow-[0_0_24px_rgba(52,211,153,0.45)] flex items-center gap-2">
            <span>{world.icon}</span>
            <span>{world.name}</span>
          </div>

          {/* Stats Bar */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2 px-1 sm:px-6">
            <div className="bg-[#11072d] border border-purple-400/35 rounded-full px-4 py-1.5 flex items-center gap-1.5 shadow-inner">
              <span className="text-amber-400 text-base">⭐</span>
              <span className="font-display text-white text-sm sm:text-base">
                {correctCount * xpReward} XP
              </span>
            </div>

            <div className="flex items-center gap-1.5" aria-label={`${lives} of 3 hearts remaining`}>
              {[1, 2, 3].map((h) => (
                <span key={h} className="text-xl sm:text-2xl">
                  {h <= lives ? '❤️' : '🖤'}
                </span>
              ))}
            </div>

            {isTimed ? (
              <div
                className={`border rounded-full px-4 py-1.5 flex items-center gap-1.5 font-display text-sm sm:text-base ${
                  timeLeft <= 8
                    ? 'bg-rose-950 border-rose-400 text-rose-200 animate-pulse'
                    : 'bg-[#11072d] border-cyan-400/45 text-cyan-300'
                }`}
              >
                <span>⏱️</span>
                <span>{timeLeft}s</span>
              </div>
            ) : (
              <div className="bg-[#11072d] border border-purple-400/35 rounded-full px-4 py-1.5 flex items-center gap-1.5 shadow-inner">
                <span className="text-amber-400 text-base">🔥</span>
                <span className="font-display text-amber-300 text-sm sm:text-base">{streak}x</span>
              </div>
            )}
          </div>

          {/* Progress / Boss HP */}
          <div className="w-full">
            <div className="w-full flex items-center justify-between text-supporting text-sm font-800 text-slate-300 px-1 mb-1.5">
              <span>
                {isBoss ? `👑 Boss Shield: ${bossHpRemaining}/${totalQs}` : `Challenge ${qIndex + 1} of ${totalQs}`}
              </span>
              <span>{progressPercent}%</span>
            </div>
            <div className="w-full h-2.5 bg-purple-950/85 rounded-full overflow-hidden border border-purple-400/25">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isBoss
                    ? 'bg-gradient-to-r from-amber-400 to-rose-500'
                    : 'bg-cyan-400'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {isGameOver ? (
            <div className="w-full flex flex-col items-center justify-center gap-4 py-6 fade-in-up">
              <span className="text-6xl">🤖</span>
              <h3 className="text-section-heading text-amber-300">Good Try, Explorer!</h3>
              <p className="text-body text-slate-200 max-w-lg text-center">
                Byte says: &ldquo;Recharging loop thrusters! Let&apos;s tackle {world.name} again!&rdquo;
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button type="button" onClick={restartQuiz} className="btn-gold px-6 py-2.5">
                  🔁 Try Level Again
                </button>
                <button type="button" onClick={() => onFinish(worldIndex, 0)} className="btn-secondary px-6 py-2.5">
                  🚪 Back to Levels
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-4 mt-2">
              <div className="w-full bg-[#11072d] border-2 border-purple-400/35 rounded-3xl p-5 sm:p-6 pt-7 flex flex-col items-center relative shadow-inner">
                <div className="bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-display text-[13px] px-5 py-1 rounded-full shadow-[0_0_18px_rgba(250,204,21,0.55)] absolute -top-3.5 tracking-wide">
                  ✦ {qData.tag}
                </div>

                {displayCode && (
                  <pre className="w-full max-w-md bg-[#09041c] border border-cyan-400/40 rounded-2xl p-3.5 text-left font-mono text-xs sm:text-sm text-cyan-200 mb-3 overflow-x-auto leading-relaxed">
                    {displayCode.join('\n')}
                  </pre>
                )}

                <p className="text-question text-white max-w-3xl text-center mt-1">
                  {qData.prompt}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
                  <QuestionReplayButton
                    muted={muted}
                    onReplay={() => narrateQuestion(qData.id, qData.prompt, true)}
                  />
                  {canUseCardHints && (
                    <button
                      type="button"
                      onClick={handleProgressiveHint}
                      className="min-h-[38px] bg-purple-900/75 hover:bg-purple-800 border border-purple-400/50 text-purple-100 font-display text-sm px-4 py-1.5 rounded-full cursor-pointer transition"
                    >
                      💡{' '}
                      {hintLevel === 0
                        ? isGuided
                          ? 'Show Clue'
                          : 'Unlock Clue'
                        : hintLevel < hintsList.length
                          ? `Next Clue (${hintLevel + 1}/${hintsList.length})`
                          : `Replay Clue (${hintLevel}/${hintsList.length})`}
                    </button>
                  )}
                </div>

                {canUseCardHints && hintLevel > 0 && (
                  <div className="mt-3 flex flex-col gap-2 w-full max-w-xl">
                    {hintsList.slice(0, hintLevel).map((hText, hIdx) => (
                      <div
                        key={hIdx}
                        className="text-[14px] text-amber-200 font-bold bg-amber-950/70 border border-amber-400/45 px-3.5 py-2 rounded-xl text-left"
                      >
                        💡 Clue {hIdx + 1}: {hText}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {qData.format === 'arrange_blocks' ? (
                <BlockArranger
                  blocks={qData.blocks}
                  submitted={submitted}
                  onSubmitOrder={handleCheckOrder}
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                  {qData.options.map((opt, idx) => {
                    let btnStyle =
                      'bg-[#1a0a39]/95 border-2 border-purple-400/35 text-white hover:border-cyan-400 hover:bg-[#261254]';
                    if (submitted) {
                      if (idx === qData.correctIndex) {
                        btnStyle =
                          'bg-emerald-600 text-white border-2 border-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.6)]';
                      } else if (idx === selectedIdx) {
                        btnStyle = 'bg-amber-700 text-white border-2 border-amber-300 animate-shake';
                      } else {
                        btnStyle = 'bg-[#140933]/40 border-2 border-white/10 text-slate-400 opacity-45';
                      }
                    }

                    return (
                      <div key={idx} className="flex items-stretch gap-1.5 w-full">
                        <button
                          type="button"
                          disabled={submitted}
                          onClick={() => handleOptionClick(idx)}
                          className={`flex-1 min-h-[54px] py-3 px-4 rounded-2xl font-display text-[15px] sm:text-[17px] transition-all duration-200 cursor-pointer text-center shadow-lg ${btnStyle}`}
                        >
                          {opt}
                        </button>
                        <QuestionReplayButton
                          compact
                          muted={muted}
                          label=""
                          ariaLabel={`Listen to option ${idx + 1}: ${opt}`}
                          onReplay={() => narrate({ text: opt, style: 'statement' }, true)}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </PhaseShell>
  );
}
