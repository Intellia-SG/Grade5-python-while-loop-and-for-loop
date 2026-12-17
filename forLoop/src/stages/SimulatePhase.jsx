import React, { useEffect, useState } from 'react';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import {
  Station1CupcakeCollector,
  Station2BoxPacker,
  Station3DeliveryCounter,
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
      narrateQuestion(currentStation.key, currentStation.subtitle, !muted);
    } else {
      stopNarration();
    }
    return () => stopNarration();
  }, [subTab, currentStation.key, currentStation.subtitle, muted]);

  return (
    <PhaseShell>
      <div className="w-full max-w-6xl glass-card flex flex-col items-center fade-in-up z-20 my-auto gap-4">
        {/* Header */}
        <div className="w-full flex flex-col items-center">
          <div className="phase-band phase-band--simulate" />
          <h2 className="text-main-heading flex items-center gap-2.5 text-center">
            <span>🧪</span>
            <span>
              {subTab === 'stations'
                ? 'Simulate · Control Byte with For Loops'
                : 'The Mini Project Workshop – Build with For Loops'}
            </span>
          </h2>
        </div>

        {/* Sub-Mode Switcher */}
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
            className="btn-gold text-xs sm:text-sm px-5 py-2"
          >
            {allDone ? 'Practice Games 🎮 →' : 'Go to Practice 🎮 →'}
          </button>
        </div>

        {subTab === 'stations' ? (
          <div className="w-full flex flex-col gap-4">
            {/* Station Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#140933] border border-purple-400/30 rounded-2xl p-2.5">
              <div className="flex flex-wrap gap-2">
                {SIMULATION_STATIONS.map((st, idx) => {
                  const done = Boolean(completedStations[st.key]);
                  const active = idx === stationIdx;
                  return (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => {
                        playChime('tick');
                        setStationIdx(idx);
                      }}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-xl font-display text-xs sm:text-sm border transition cursor-pointer ${
                        active
                          ? 'bg-cyan-400 text-slate-950 border-white shadow-md'
                          : done
                            ? 'bg-emerald-950/70 text-emerald-200 border-emerald-400/50'
                            : 'bg-[#1b0e43] text-slate-200 border-purple-400/35 hover:border-cyan-300'
                      }`}
                    >
                      {done ? '✓ ' : ''}
                      {st.title}
                    </button>
                  );
                })}
              </div>

              <QuestionReplayButton
                muted={muted}
                label="Listen"
                onReplay={() =>
                  narrateQuestion(currentStation.key, currentStation.subtitle, true)
                }
              />
            </div>

            <div className="w-full text-left">
              {stationIdx === 0 && (
                <Station1CupcakeCollector
                  isCompleted={Boolean(completedStations.cupcake_collector)}
                  onComplete={() => onCompleteStation?.('cupcake_collector')}
                />
              )}
              {stationIdx === 1 && (
                <Station2BoxPacker
                  isCompleted={Boolean(completedStations.box_packer)}
                  onComplete={() => onCompleteStation?.('box_packer')}
                />
              )}
              {stationIdx === 2 && (
                <Station3DeliveryCounter
                  isCompleted={Boolean(completedStations.delivery_counter)}
                  onComplete={() => onCompleteStation?.('delivery_counter')}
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
