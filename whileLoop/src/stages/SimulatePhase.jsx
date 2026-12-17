import React, { useEffect, useState } from 'react';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import {
  Station1WaterTank,
  Station2Countdown,
  Station3RepairShop,
} from '../components/simulations/SimulationStations.jsx';
import { ProjectWorkshop } from '../components/simulations/ProjectWorkshop.jsx';
import { SIMULATION_STATIONS, WORKSHOP_PROJECTS } from '../data/simulationData.js';
import { narrateQuestion, playChime, stopNarration } from '../audio.js';

export function SimulatePhase({
  muted,
  completedStations = {},
  completedProjects = {},
  onCompleteStation,
  onCompleteProject,
  onNext,
}) {
  const [subTab, setSubTab] = useState('stations'); // 'stations' | 'workshop'
  const [stationIdx, setStationIdx] = useState(0);

  const currentStation = SIMULATION_STATIONS[stationIdx];
  const stationsDoneCount = SIMULATION_STATIONS.filter((s) =>
    Boolean(completedStations[s.key])
  ).length;
  const projectsDoneCount = WORKSHOP_PROJECTS.filter((p) =>
    Boolean(completedProjects[p.id])
  ).length;
  const allStationsDone = stationsDoneCount === SIMULATION_STATIONS.length;
  const allDone = allStationsDone && projectsDoneCount === WORKSHOP_PROJECTS.length;

  useEffect(() => {
    if (subTab === 'stations') {
      narrateQuestion(currentStation.key, currentStation.desc, !muted);
    } else {
      stopNarration();
    }
    return () => stopNarration();
  }, [subTab, currentStation.key, currentStation.desc, muted]);

  return (
    <PhaseShell>
      <div className="w-full max-w-6xl glass-card flex flex-col items-center fade-in-up z-20 my-auto gap-4">
        {/* Header */}
        <div className="w-full flex flex-col items-center">
          <div className="phase-band phase-band--simulate" />
          <div className="flex flex-wrap items-center justify-center gap-3">
            <h2 className="text-main-heading flex items-center gap-2.5">
              <span>🧪</span>
              <span>
                {subTab === 'stations'
                  ? 'Simulate · Control Byte'
                  : 'The Mini Project Workshop – Build with While Loops'}
              </span>
            </h2>
          </div>
        </div>

        {/* Sub-Mode Switcher: Stations vs Mini Project Workshop */}
        <div className="w-full flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 bg-[#140933]/90 border border-cyan-400/35 rounded-full p-1">
            <button
              type="button"
              onClick={() => {
                playChime('tick');
                setSubTab('stations');
              }}
              className={`min-h-[40px] px-4 py-1.5 rounded-full font-display text-xs sm:text-sm transition cursor-pointer ${
                subTab === 'stations'
                  ? 'bg-cyan-400 text-slate-950 shadow-md'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              🎛️ Simulation Stations ({stationsDoneCount}/3)
            </button>
            <button
              type="button"
              onClick={() => {
                playChime('tick');
                setSubTab('workshop');
              }}
              className={`min-h-[40px] px-4 py-1.5 rounded-full font-display text-xs sm:text-sm transition cursor-pointer ${
                subTab === 'workshop'
                  ? 'bg-amber-400 text-slate-950 shadow-md'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              🛠️ Mini Project Workshop ({projectsDoneCount}/3)
            </button>
          </div>

          <button
            type="button"
            onClick={onNext}
            className={allDone ? 'btn-gold text-sm px-6' : 'btn-secondary text-sm px-5'}
          >
            <span>{allDone ? 'Enter Practice Worlds 🎮' : 'Go to Practice Worlds 🎮'}</span>
            <span>→</span>
          </button>
        </div>

        {subTab === 'stations' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 w-full items-stretch">
            {/* Left Sidebar: 3 Stations */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
                {SIMULATION_STATIONS.map((st, idx) => {
                  const active = idx === stationIdx;
                  const done = Boolean(completedStations[st.key]);
                  return (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => {
                        playChime('tick');
                        setStationIdx(idx);
                      }}
                      className={`p-3.5 rounded-2xl border-2 flex items-center justify-between text-left transition cursor-pointer ${
                        active
                          ? 'border-cyan-400 bg-[#222d5d] text-white shadow-[0_0_20px_rgba(56,189,248,0.35)]'
                          : 'border-purple-400/35 bg-[#180c3b]/90 text-slate-200 hover:border-cyan-400/60'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl shrink-0 ${
                            active ? 'bg-cyan-500/30 text-cyan-300' : 'bg-white/10'
                          }`}
                        >
                          {st.icon}
                        </div>
                        <div className="min-w-0">
                          <p className="font-display text-sm sm:text-base leading-tight">
                            {st.shortTitle}
                          </p>
                          <p className="text-xs font-extrabold text-slate-300 mt-0.5">
                            {st.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className="text-lg shrink-0 ml-2">{done ? '✅' : '🎛️'}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setSubTab('workshop')}
                className={`w-full min-h-[48px] font-display text-sm sm:text-base py-2.5 px-5 rounded-full transition flex items-center justify-center gap-2 cursor-pointer ${
                  allStationsDone
                    ? 'btn-gold shadow-[0_0_24px_rgba(250,204,21,0.55)]'
                    : 'bg-amber-400/20 border-2 border-amber-400/50 text-amber-200 hover:bg-amber-400/30'
                }`}
              >
                <span>Open Mini Project Workshop 🛠️</span>
                <span>→</span>
              </button>
            </div>

            {/* Right Workspace */}
            <div className="lg:col-span-8 bg-[#180c3b]/95 border-2 border-purple-400/35 rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3 text-left">
                <div>
                  <h3 className="text-card-heading text-cyan-300 flex items-center gap-2">
                    <span>{currentStation.icon}</span>
                    <span>{currentStation.title}</span>
                  </h3>
                  <p className="text-xs sm:text-sm font-bold text-slate-200 mt-1">
                    {currentStation.desc}
                  </p>
                </div>
                <QuestionReplayButton
                  muted={muted}
                  onReplay={() => narrateQuestion(currentStation.key, currentStation.desc, true)}
                />
              </div>

              {stationIdx === 0 && (
                <Station1WaterTank
                  isCompleted={Boolean(completedStations.tank)}
                  onComplete={() => onCompleteStation('tank')}
                />
              )}
              {stationIdx === 1 && (
                <Station2Countdown
                  isCompleted={Boolean(completedStations.countdown)}
                  onComplete={() => onCompleteStation('countdown')}
                />
              )}
              {stationIdx === 2 && (
                <Station3RepairShop
                  isCompleted={Boolean(completedStations.repair)}
                  onComplete={() => onCompleteStation('repair')}
                />
              )}
            </div>
          </div>
        ) : (
          <ProjectWorkshop
            completedProjects={completedProjects}
            onCompleteProject={onCompleteProject}
          />
        )}
      </div>
    </PhaseShell>
  );
}
