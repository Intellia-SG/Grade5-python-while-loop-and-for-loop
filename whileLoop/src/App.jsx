import React, { useCallback, useEffect, useState } from 'react';
import {
  narrateAchievement,
  narrateCompletion,
  setMuted,
  stopNarration,
} from './audio.js';
import { CORE_FEEDBACK_MESSAGES } from './data/feedbackData.js';
import { TopNav } from './components/TopNav.jsx';
import { IntroModal } from './stages/IntroPhase.jsx';
import { WonderPhase } from './stages/WonderPhase.jsx';
import { StoryPhase } from './stages/StoryPhase.jsx';
import { SimulatePhase } from './stages/SimulatePhase.jsx';
import { PracticeQuiz, PracticeWorldSelect } from './stages/PracticePhase.jsx';
import { CelebrationScreen, ReflectPhase } from './stages/ReflectPhase.jsx';
import {
  DEFAULT_PROGRESS,
  clearProgress,
  getSectionStatuses,
  hasAnyProgress,
  loadProgress,
  saveProgress,
} from './utils/progressManager.js';

export function App({
  embedded = false,
  initialPhase = 'intro',
  externalMuted,
  onExternalToggleMute,
  onPhaseChange,
} = {}) {
  const [progress, setProgress] = useState(() => {
    const base = loadProgress();
    const next = { ...base, phase: initialPhase };
    if (initialPhase === 'wonder' && !base.wonder.started) {
      next.wonder = { ...base.wonder, started: true };
    }
    return next;
  });
  const [localMuted, setLocalMutedState] = useState(false);
  const [storySlideInfo, setStorySlideInfo] = useState(null);

  const muted = externalMuted !== undefined ? externalMuted : localMuted;

  useEffect(() => {
    setMuted(muted);
  }, [muted]);

  useEffect(() => () => stopNarration(true), []);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const { phase, xp, bestStreak, activeWorld } = progress;

  useEffect(() => {
    if (onPhaseChange) onPhaseChange(phase);
  }, [phase, onPhaseChange]);
  const worldResults = progress.practice.worldResults;
  const done = Boolean(progress.reflect.submitted);
  const sectionStatuses = getSectionStatuses(progress);
  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);
  const anyProgress = hasAnyProgress(progress);

  const handleSlideChange = useCallback((infoOrCurrent, maybeTotal) => {
    if (infoOrCurrent == null) {
      setStorySlideInfo(null);
    } else if (typeof infoOrCurrent === 'number') {
      setStorySlideInfo({ current: infoOrCurrent, total: maybeTotal });
    }
  }, []);

  const toggleMute = useCallback(() => {
    if (onExternalToggleMute) {
      onExternalToggleMute();
    } else {
      const next = !localMuted;
      setMuted(next);
      setLocalMutedState(next);
    }
  }, [localMuted, onExternalToggleMute]);

  const resetProgress = useCallback(() => {
    stopNarration(true);
    clearProgress();
    setStorySlideInfo(null);
    setProgress(DEFAULT_PROGRESS());
  }, []);

  const goPhase = useCallback((key) => {
    stopNarration();
    if (key !== 'story') setStorySlideInfo(null);
    setProgress((prev) => {
      const targetPhase = key === 'practice' ? 'practice-worlds' : key;
      const next = { ...prev, phase: targetPhase };
      if (key === 'wonder' && !prev.wonder.started) {
        next.wonder = { ...prev.wonder, started: true };
      } else if (key === 'story' && !prev.story.started) {
        next.story = { ...prev.story, started: true };
      } else if (key === 'simulate' && !prev.simulate.started) {
        next.simulate = { ...prev.simulate, started: true };
      } else if ((key === 'practice' || key === 'practice-worlds') && !prev.practice.started) {
        next.practice = { ...prev.practice, started: true };
      } else if (key === 'reflect') {
        next.reflect = { ...prev.reflect, started: true };
      }
      return next;
    });
  }, []);

  const handleWonderDiscover = useCallback((discoveryId) => {
    setProgress((prev) => {
      if (prev.wonder.discoveries[discoveryId]) return prev;
      return {
        ...prev,
        xp: prev.xp + 15,
        wonder: {
          ...prev.wonder,
          started: true,
          discoveries: { ...prev.wonder.discoveries, [discoveryId]: true },
        },
      };
    });
  }, []);

  const handleViewStorySlide = useCallback((slideIndex) => {
    setProgress((prev) => {
      const alreadyViewed = prev.story.viewedSlides.includes(slideIndex);
      if (alreadyViewed && prev.story.started) return prev;
      return {
        ...prev,
        story: {
          ...prev.story,
          started: true,
          viewedSlides: alreadyViewed
            ? prev.story.viewedSlides
            : [...prev.story.viewedSlides, slideIndex],
        },
      };
    });
  }, []);

  const handleMarkLessonDone = useCallback((lessonId) => {
    setProgress((prev) => {
      const exists = prev.story.completedLessons.includes(lessonId);
      if (exists) return prev;
      return {
        ...prev,
        xp: prev.xp + 10,
        story: {
          ...prev.story,
          started: true,
          completedLessons: [...prev.story.completedLessons, lessonId],
        },
      };
    });
  }, []);

  const handleCompleteStory = useCallback(() => {
    setStorySlideInfo(null);
    setProgress((prev) => ({
      ...prev,
      phase: 'simulate',
      story: {
        ...prev.story,
        started: true,
        reachedEnd: true,
      },
      simulate: {
        ...prev.simulate,
        started: true,
      },
    }));
  }, []);

  const handleCompleteStation = useCallback((stationKey) => {
    setProgress((prev) => {
      if (prev.simulate.completedStations[stationKey]) return prev;
      return {
        ...prev,
        xp: prev.xp + 20,
        simulate: {
          ...prev.simulate,
          started: true,
          completedStations: {
            ...prev.simulate.completedStations,
            [stationKey]: true,
          },
        },
      };
    });
  }, []);

  const handleCompleteProject = useCallback((projectId) => {
    setProgress((prev) => {
      if (prev.simulate.completedProjects[projectId]) return prev;
      return {
        ...prev,
        xp: prev.xp + 30,
        simulate: {
          ...prev.simulate,
          started: true,
          completedProjects: {
            ...prev.simulate.completedProjects,
            [projectId]: true,
          },
        },
      };
    });
  }, []);

  const finishQuiz = useCallback(
    (idx, starsEarned) => {
      if (starsEarned != null) {
        setProgress((prev) => {
          const nextWorlds = [...prev.practice.worldResults];
          nextWorlds[idx] = Math.max(nextWorlds[idx] || 0, starsEarned);
          return {
            ...prev,
            phase: 'practice-worlds',
            bestStreak: Math.max(prev.bestStreak, starsEarned),
            practice: {
              ...prev.practice,
              started: true,
              worldResults: nextWorlds,
            },
          };
        });
        if (starsEarned > 0 && !muted) {
          if (idx === 9) {
            narrateAchievement(CORE_FEEDBACK_MESSAGES.achievement_boss_victory, true);
          } else {
            narrateCompletion(CORE_FEEDBACK_MESSAGES.completion_world_completed, true);
          }
        }
      } else {
        setProgress((prev) => ({
          ...prev,
          phase: 'practice-worlds',
        }));
      }
    },
    [muted]
  );

  const handleUpdateReflect = useCallback((updater) => {
    setProgress((prev) => ({
      ...prev,
      reflect: typeof updater === 'function' ? updater(prev.reflect) : { ...prev.reflect, ...updater },
    }));
  }, []);

  return (
    <div className="app-container min-h-screen w-full">
      {phase !== 'intro' && (
        <TopNav
          phase={phase === 'practice-quiz' || phase === 'practice-worlds' ? 'practice' : phase}
          sectionStatuses={sectionStatuses}
          muted={muted}
          onToggleMute={toggleMute}
          onHome={() => {
            stopNarration();
            setStorySlideInfo(null);
            setProgress((prev) => ({ ...prev, phase: 'intro' }));
          }}
          onGoPhase={goPhase}
          slideInfo={phase === 'story' ? storySlideInfo : null}
          embedded={embedded}
        />
      )}

      <main
        className={`flex-1 flex flex-col relative w-full ${
          phase !== 'intro'
            ? embedded
              ? 'pt-2 pb-4'
              : storySlideInfo
                ? 'pt-24 sm:pt-24 pb-4'
                : 'pt-16 sm:pt-20 pb-4'
            : ''
        }`}
      >
        {phase === 'intro' && (
          <IntroModal
            hasSavedProgress={anyProgress}
            onBegin={() => goPhase('wonder')}
            onReset={resetProgress}
          />
        )}

        {phase === 'wonder' && (
          <WonderPhase
            muted={muted}
            discoveries={progress.wonder.discoveries}
            onDiscover={handleWonderDiscover}
            onNext={() => goPhase('story')}
          />
        )}

        {phase === 'story' && (
          <StoryPhase
            muted={muted}
            viewedSlides={progress.story.viewedSlides}
            completedLessons={progress.story.completedLessons}
            onViewSlide={handleViewStorySlide}
            onMarkLessonDone={handleMarkLessonDone}
            onSlideChange={handleSlideChange}
            onDone={handleCompleteStory}
          />
        )}

        {phase === 'simulate' && (
          <SimulatePhase
            muted={muted}
            completedStations={progress.simulate.completedStations}
            completedProjects={progress.simulate.completedProjects}
            onCompleteStation={handleCompleteStation}
            onCompleteProject={handleCompleteProject}
            onNext={() => goPhase('practice-worlds')}
          />
        )}

        {phase === 'practice-worlds' && (
          <PracticeWorldSelect
            worldResults={worldResults}
            onPlay={(i) =>
              setProgress((prev) => ({
                ...prev,
                activeWorld: i,
                phase: 'practice-quiz',
                practice: { ...prev.practice, started: true },
              }))
            }
            onGoReflect={() => goPhase('reflect')}
          />
        )}

        {phase === 'practice-quiz' && (
          <PracticeQuiz
            worldIndex={activeWorld}
            muted={muted}
            addXp={(n) => setProgress((prev) => ({ ...prev, xp: prev.xp + n }))}
            onFinish={finishQuiz}
          />
        )}

        {phase === 'reflect' && !done && (
          <ReflectPhase
            xp={xp}
            stars={totalStars}
            bestStreak={bestStreak}
            worldResults={worldResults}
            completedProjects={progress.simulate.completedProjects}
            reflectState={progress.reflect}
            onUpdateReflect={handleUpdateReflect}
            muted={muted}
            onComplete={(conf) =>
              setProgress((prev) => ({
                ...prev,
                reflect: {
                  ...prev.reflect,
                  started: true,
                  confidence: conf,
                  submitted: true,
                },
              }))
            }
          />
        )}

        {phase === 'reflect' && done && (
          <CelebrationScreen
            xp={xp}
            stars={totalStars}
            bestStreak={bestStreak}
            completedProjects={progress.simulate.completedProjects}
            confidence={progress.reflect.confidence}
            onRestart={resetProgress}
          />
        )}
      </main>
    </div>
  );
}
