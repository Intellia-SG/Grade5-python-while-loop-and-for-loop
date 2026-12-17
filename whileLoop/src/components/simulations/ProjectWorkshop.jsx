import React, { useState } from 'react';
import { playChime } from '../../audio.js';
import { WORKSHOP_PROJECTS } from '../../data/simulationData.js';

function DiceFace({ value }) {
  const pipMap = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };
  const active = pipMap[value] || [4];
  return (
    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500 p-3 grid grid-cols-3 grid-rows-3 gap-1.5 shadow-[0_0_24px_rgba(250,204,21,0.45)] border-2 border-white">
      {Array.from({ length: 9 }).map((_, idx) => (
        <span
          key={idx}
          className={`w-3.5 h-3.5 rounded-full m-auto ${
            active.includes(idx) ? 'bg-[#110632]' : 'bg-transparent'
          }`}
        />
      ))}
    </div>
  );
}

/* =========================================================================
   PROJECT 1: DIGITAL DICE
   ========================================================================= */
function DigitalDiceApp({ isCompleted, onComplete }) {
  const [choice, setChoice] = useState('yes');
  const [currentRoll, setCurrentRoll] = useState(null);
  const [history, setHistory] = useState([]);
  const [rolling, setRolling] = useState(false);

  const handleRoll = () => {
    if (choice !== 'yes') return;
    setRolling(true);
    playChime('dice');
    setTimeout(() => {
      const val = Math.floor(Math.random() * 6) + 1;
      setCurrentRoll(val);
      setHistory((prev) => [...prev, val]);
      setRolling(false);
    }, 220);
  };

  const handleStop = () => {
    playChime('gateClose');
    setChoice('no');
    if (history.length >= 5) onComplete();
  };

  const handleRestart = () => {
    setChoice('yes');
    setCurrentRoll(null);
    setHistory([]);
  };

  const rolledFive = history.length >= 5;
  const stoppedWithNo = choice === 'no';

  return (
    <div className="flex flex-col gap-3">
      <div className="bg-[#11072d] border border-cyan-400/40 rounded-2xl p-4 flex flex-col items-center gap-3">
        <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className={choice === 'yes' ? 'text-emerald-300' : 'text-rose-300'}>
            choice = &quot;{choice}&quot; → while choice == &quot;yes&quot;: {choice === 'yes' ? 'True' : 'False'}
          </span>
          <span className="text-amber-300 font-bold">Total Rolls: {history.length}</span>
        </div>

        <div className={`transition-transform duration-200 ${rolling ? 'rotate-12 scale-110' : ''}`}>
          <DiceFace value={currentRoll || 1} />
        </div>

        <p className="font-display text-lg text-white">
          {choice === 'no'
            ? 'Game over! Loop stopped because choice is "no".'
            : currentRoll == null
              ? 'Press Roll Dice to run your first loop!'
              : `You rolled: ${currentRoll}`}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {choice === 'yes' ? (
            <>
              <button
                type="button"
                disabled={rolling}
                onClick={handleRoll}
                className="btn-gold text-sm px-5 py-2"
              >
                🎲 {history.length === 0 ? 'Roll Dice' : 'Roll Again ("yes")'}
              </button>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={handleStop}
                  className="btn-secondary text-sm px-5 py-2"
                >
                  🛑 Stop (&quot;no&quot;)
                </button>
              )}
            </>
          ) : (
            <button type="button" onClick={handleRestart} className="btn-gold text-sm px-5 py-2">
              🔄 Play Again
            </button>
          )}
        </div>

        <div className="w-full bg-[#09041c] border border-white/10 rounded-xl p-2.5 text-left">
          <span className="text-[11px] font-mono text-slate-400 block mb-1">Roll History:</span>
          <div className="flex flex-wrap gap-1.5 min-h-[26px]">
            {history.length ? (
              history.map((r, i) => (
                <span
                  key={i}
                  className="px-2.5 py-0.5 rounded-lg bg-purple-900/70 border border-purple-400/40 font-mono text-xs text-amber-200"
                >
                  #{i + 1}: {r}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-500 font-mono">No rolls yet...</span>
            )}
          </div>
        </div>
      </div>

      <div className="bg-[#160a38] border border-purple-400/35 rounded-2xl p-3 text-left text-xs font-extrabold flex flex-col gap-1">
        <span className="text-amber-300">Workshop Challenge Goals:</span>
        <span className={rolledFive ? 'text-emerald-300' : 'text-slate-300'}>
          {rolledFive ? '✓' : '○'} Roll at least 5 times ({Math.min(history.length, 5)}/5)
        </span>
        <span className={stoppedWithNo ? 'text-emerald-300' : 'text-slate-300'}>
          {stoppedWithNo ? '✓' : '○'} Stop the while loop by choosing &quot;no&quot;
        </span>
      </div>
    </div>
  );
}

/* =========================================================================
   PROJECT 2: SIMPLE BILLING SYSTEM
   ========================================================================= */
function BillingSystemApp({ isCompleted, onComplete }) {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('Notebook');
  const [price, setPrice] = useState('12');
  const [choice, setChoice] = useState('yes');
  const [errorMsg, setErrorMsg] = useState(null);

  const total = items.reduce((sum, it) => sum + it.price, 0);

  const quickPresets = [
    { name: 'Pencil Pack', price: 5 },
    { name: 'Energy Juice', price: 8 },
    { name: 'Robot Sticker', price: 4 },
  ];

  const handleAddItem = (e) => {
    e.preventDefault();
    if (choice !== 'yes') return;
    const parsedPrice = Number(price);
    const cleanName = name.trim() || 'Lab Item';
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg('Enter a price greater than 0.');
      playChime('wrong');
      return;
    }
    setErrorMsg(null);
    playChime('star');
    setItems((prev) => [...prev, { name: cleanName, price: parsedPrice }]);
  };

  const handleFinish = () => {
    playChime('win');
    setChoice('no');
    if (items.length >= 3) onComplete();
  };

  const handleNewBill = () => {
    setItems([]);
    setChoice('yes');
    setErrorMsg(null);
  };

  const threeAdded = items.length >= 3;
  const finishedShopping = choice === 'no';

  return (
    <div className="flex flex-col gap-3">
      <div className="bg-[#11072d] border border-cyan-400/40 rounded-2xl p-4 flex flex-col gap-3 text-left">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className={choice === 'yes' ? 'text-emerald-300' : 'text-rose-300'}>
            choice = &quot;{choice}&quot; → while choice == &quot;yes&quot;: {choice === 'yes' ? 'True' : 'False'}
          </span>
          <span className="text-amber-300 font-bold">
            Products: {items.length} · Total: {total.toFixed(2)}
          </span>
        </div>

        {choice === 'yes' ? (
          <>
            <div className="flex flex-wrap gap-1.5">
              {quickPresets.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setName(p.name);
                    setPrice(String(p.price));
                    setErrorMsg(null);
                  }}
                  className="px-2.5 py-1 rounded-full bg-[#1d0f49] hover:bg-[#2a1765] border border-purple-400/40 text-xs font-bold text-purple-100 cursor-pointer"
                >
                  + {p.name} ({p.price})
                </button>
              ))}
            </div>

            <form onSubmit={handleAddItem} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-5">
                <label className="text-[11px] font-bold text-slate-300 block mb-1" htmlFor="prod-name">
                  Product Name
                </label>
                <input
                  id="prod-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[42px] bg-[#09041c] border border-purple-400/45 rounded-xl px-3 text-sm text-white font-bold"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="text-[11px] font-bold text-slate-300 block mb-1" htmlFor="prod-price">
                  Price
                </label>
                <input
                  id="prod-price"
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full min-h-[42px] bg-[#09041c] border border-purple-400/45 rounded-xl px-3 text-sm text-white font-bold"
                />
              </div>
              <div className="sm:col-span-3 flex items-end">
                <button type="submit" className="btn-gold w-full text-xs sm:text-sm py-2 px-3">
                  + Add Item
                </button>
              </div>
            </form>

            {errorMsg && <p className="text-xs font-bold text-rose-300">{errorMsg}</p>}
          </>
        ) : (
          <div className="bg-emerald-950/60 border border-emerald-400/50 rounded-2xl p-3.5 text-center">
            <p className="font-display text-lg text-emerald-200">
              Final bill: {total.toFixed(2)} ({items.length} products)
            </p>
            <button type="button" onClick={handleNewBill} className="btn-gold text-xs px-5 py-2 mt-2">
              🛒 Start New Bill
            </button>
          </div>
        )}

        {/* Item Receipt List */}
        <div className="bg-[#09041c] border border-white/10 rounded-xl p-3 max-h-36 overflow-y-auto cosmic-scroll">
          {items.length === 0 ? (
            <span className="text-xs font-mono text-slate-500">Cart is empty. Add your first product!</span>
          ) : (
            <ul className="flex flex-col gap-1 text-xs font-mono">
              {items.map((it, idx) => (
                <li key={idx} className="flex justify-between text-cyan-200 border-b border-white/5 pb-1">
                  <span>{idx + 1}. {it.name}</span>
                  <span className="text-amber-300">{it.price.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {choice === 'yes' && items.length > 0 && (
          <button type="button" onClick={handleFinish} className="btn-secondary text-sm self-end">
            🧾 Finish Shopping (&quot;no&quot;)
          </button>
        )}
      </div>

      <div className="bg-[#160a38] border border-purple-400/35 rounded-2xl p-3 text-left text-xs font-extrabold flex flex-col gap-1">
        <span className="text-amber-300">Workshop Challenge Goals:</span>
        <span className={threeAdded ? 'text-emerald-300' : 'text-slate-300'}>
          {threeAdded ? '✓' : '○'} Add at least 3 products ({Math.min(items.length, 3)}/3)
        </span>
        <span className={finishedShopping ? 'text-emerald-300' : 'text-slate-300'}>
          {finishedShopping ? '✓' : '○'} Finish shopping (&quot;no&quot;) to print Final bill
        </span>
      </div>
    </div>
  );
}

/* =========================================================================
   PROJECT 3: INTERACTIVE QUIZ APPLICATION
   ========================================================================= */
const QUIZ_QUESTIONS = [
  { q: 'What is 2 + 3?', a: '5' },
  { q: 'What is 4 + 2?', a: '6' },
  { q: 'What is 5 + 5?', a: '10' },
];

function InteractiveQuizApp({ isCompleted, onComplete }) {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [feedback, setFeedback] = useState(null);

  const isDone = index >= QUIZ_QUESTIONS.length;
  const current = QUIZ_QUESTIONS[index];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isDone || inputVal.trim() === '') return;
    const isRight = inputVal.trim() === current.a;
    if (isRight) {
      playChime('correct');
      setScore((s) => s + 1);
      setFeedback({ ok: true, msg: 'Correct! score += 1 and index += 1' });
    } else {
      playChime('wrong');
      setFeedback({ ok: false, msg: `Try again next time! (Answer was ${current.a}) · index += 1` });
    }
    const nextIdx = index + 1;
    setIndex(nextIdx);
    setInputVal('');
    if (nextIdx >= QUIZ_QUESTIONS.length) {
      onComplete();
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setScore(0);
    setInputVal('');
    setFeedback(null);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="bg-[#11072d] border border-cyan-400/40 rounded-2xl p-4 flex flex-col gap-3 text-left">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className={!isDone ? 'text-emerald-300' : 'text-rose-300'}>
            index = {index} · while index &lt; {QUIZ_QUESTIONS.length}: {!isDone ? 'True' : 'False'}
          </span>
          <span className="text-amber-300 font-bold">score = {score}</span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-purple-950 rounded-full overflow-hidden">
          <div
            className="h-full bg-cyan-400 transition-all duration-300"
            style={{ width: `${(index / QUIZ_QUESTIONS.length) * 100}%` }}
          />
        </div>

        {!isDone ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 bg-[#180c3b] border border-purple-400/35 rounded-2xl p-4">
            <span className="text-xs font-bold text-cyan-300">
              Question {index + 1} of {QUIZ_QUESTIONS.length} (questions[{index}])
            </span>
            <p className="font-display text-xl text-white">{current.q}</p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                aria-label="Your answer"
                placeholder="Type answer..."
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="min-h-[44px] bg-[#09041c] border-2 border-cyan-400/60 rounded-xl px-4 text-white font-display text-base w-44"
              />
              <button
                type="submit"
                disabled={inputVal.trim() === ''}
                className="btn-gold text-sm px-5 py-2 disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Submit Answer →
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-emerald-950/60 border border-emerald-400/50 rounded-2xl p-4 text-center flex flex-col items-center gap-2">
            <span className="text-3xl">🏆</span>
            <p className="font-display text-xl text-white">
              Your score is: {score} / {QUIZ_QUESTIONS.length}
            </p>
            <p className="text-xs font-bold text-emerald-200">
              index reached {index}, so {index} &lt; 3 is False and the loop terminated!
            </p>
            <button type="button" onClick={handleRestart} className="btn-gold text-sm px-5 py-2 mt-1">
              🔄 Restart Quiz
            </button>
          </div>
        )}

        {feedback && (
          <p
            className={`text-xs font-extrabold px-3 py-2 rounded-xl border ${
              feedback.ok
                ? 'bg-emerald-950/60 border-emerald-400/40 text-emerald-200'
                : 'bg-amber-950/60 border-amber-400/40 text-amber-200'
            }`}
          >
            {feedback.msg}
          </p>
        )}
      </div>

      <div className="bg-[#160a38] border border-purple-400/35 rounded-2xl p-3 text-left text-xs font-extrabold flex items-center justify-between">
        <span className={isCompleted || isDone ? 'text-emerald-300' : 'text-slate-300'}>
          {isCompleted || isDone ? '✓ Completed all 3 loop iterations!' : 'Goal: Answer all 3 questions to reach index = 3'}
        </span>
      </div>
    </div>
  );
}

/* =========================================================================
   MAIN WORKSHOP CONTAINER
   ========================================================================= */
export function ProjectWorkshop({ completedProjects = {}, onCompleteProject }) {
  const [projIdx, setProjIdx] = useState(0);
  const project = WORKSHOP_PROJECTS[projIdx];
  const isDone = Boolean(completedProjects[project.id]);

  return (
    <div className="w-full flex flex-col gap-4 fade-in-up">
      {/* Project Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {WORKSHOP_PROJECTS.map((pr, idx) => {
          const active = idx === projIdx;
          const done = Boolean(completedProjects[pr.id]);
          return (
            <button
              key={pr.id}
              type="button"
              onClick={() => {
                playChime('tick');
                setProjIdx(idx);
              }}
              className={`p-3 rounded-2xl border-2 text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                active
                  ? 'border-amber-400 bg-[#261657] text-white shadow-[0_0_20px_rgba(250,204,21,0.28)]'
                  : 'border-purple-400/35 bg-[#180c3b] text-slate-200 hover:border-amber-300'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-2xl shrink-0">{pr.icon}</span>
                <div className="min-w-0">
                  <p className="font-display text-sm sm:text-base leading-tight">{pr.shortTitle}</p>
                  <p className="text-[11.5px] font-bold text-slate-300 truncate">{pr.tagline}</p>
                </div>
              </div>
              <span className="text-base shrink-0">{done ? '✅' : '🛠️'}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Project Workspace */}
      <div className="bg-[#180c3b]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 text-left">
          <div>
            <h3 className="text-card-heading text-amber-300 flex items-center gap-2">
              <span>{project.icon}</span>
              <span>{project.title}</span>
            </h3>
            <p className="text-xs sm:text-sm font-bold text-slate-200 mt-1">{project.problemIntro}</p>
          </div>
          {isDone && (
            <span className="px-3 py-1 rounded-full bg-emerald-900/80 border border-emerald-400/60 text-emerald-200 text-xs font-black shrink-0">
              🏆 {project.rewardTitle}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left: Interactive Browser Simulation */}
          <div className="lg:col-span-6 flex flex-col gap-2">
            <span className="text-[11px] font-mono text-cyan-300 text-left uppercase tracking-wider">
              Interactive App (Simulated in Browser)
            </span>
            {project.id === 'dice' && (
              <DigitalDiceApp
                isCompleted={isDone}
                onComplete={() => onCompleteProject('dice')}
              />
            )}
            {project.id === 'billing' && (
              <BillingSystemApp
                isCompleted={isDone}
                onComplete={() => onCompleteProject('billing')}
              />
            )}
            {project.id === 'quiz' && (
              <InteractiveQuizApp
                isCompleted={isDone}
                onComplete={() => onCompleteProject('quiz')}
              />
            )}
          </div>

          {/* Right: Python Source Code + Loop Highlighting + Explanation */}
          <div className="lg:col-span-6 flex flex-col gap-3 text-left">
            <div className="bg-[#09041c] border border-cyan-400/40 rounded-2xl p-3.5 overflow-x-auto">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono text-cyan-300">Python Code (Loop Highlighted)</span>
              </div>
              {project.pythonCode.map((line, i) => {
                const isLoop = project.loopLineIndices.includes(i);
                return (
                  <div
                    key={i}
                    className={`px-2 py-0.5 rounded font-mono text-xs ${
                      isLoop ? 'bg-amber-400/15 text-amber-100 border-l-2 border-amber-400' : 'text-cyan-200/80'
                    }`}
                  >
                    <pre className="m-0 whitespace-pre">{line || ' '}</pre>
                  </div>
                );
              })}
            </div>

            <div className="bg-[#11072d] border border-purple-400/35 rounded-2xl p-3.5 flex flex-col gap-1.5">
              <span className="font-display text-sm text-purple-200">How the Loop Works:</span>
              {project.stepByStep.map((s, idx) => (
                <p key={idx} className="text-xs font-bold text-slate-200 leading-snug">
                  <span className="text-amber-300 font-black">{idx + 1}. </span>
                  {s}
                </p>
              ))}
              <div className="mt-1 pt-2 border-t border-white/10 text-xs font-extrabold text-emerald-300">
                Expected Result: {project.expectedResult}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
