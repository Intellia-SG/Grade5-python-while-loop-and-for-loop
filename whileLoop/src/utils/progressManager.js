import {
  REFLECT_CODE_CHALLENGE,
  REFLECT_RECAP_QUESTIONS,
  STORY_SLIDES,
  THEORY_LESSONS,
  WONDER_DISCOVERIES,
} from '../data/storyData.js';
import { SIMULATION_STATIONS, WORKSHOP_PROJECTS } from '../data/simulationData.js';

export const PROGRESS_STORAGE_KEY = 'loop_lab_grade5_while_v1';

export function calculateWorldStars(correctCount, totalCount = 5) {
  const ratio = totalCount > 0 ? correctCount / totalCount : 0;
  if (ratio >= 0.8) return 3;
  if (ratio >= 0.6) return 2;
  if (ratio >= 0.4) return 1;
  return 0;
}

export function isWorldUnlocked(worldResults, worldIndex) {
  if (worldIndex === 0) return true;
  const prev = worldResults[worldIndex - 1];
  return prev != null && prev > 0;
}

export function areAllWorldsCompleted(worldResults) {
  return (
    Array.isArray(worldResults) &&
    worldResults.length === 10 &&
    worldResults.every((r) => r != null && r > 0)
  );
}

export function countCompletedKeys(obj = {}) {
  return Object.values(obj).filter(Boolean).length;
}

export const DEFAULT_PROGRESS = () => ({
  phase: 'intro',
  xp: 0,
  bestStreak: 0,
  activeWorld: 0,
  wonder: {
    started: false,
    discoveries: {},
  },
  story: {
    started: false,
    viewedSlides: [],
    reachedEnd: false,
    completedLessons: [],
  },
  simulate: {
    started: false,
    completedStations: {},
    completedProjects: {},
  },
  practice: {
    started: false,
    worldResults: Array(10).fill(null),
  },
  reflect: {
    started: false,
    recapAnswers: {},
    codeChallengeAnswer: null,
    confidence: null,
    submitted: false,
  },
});

export function normalizeProgress(raw) {
  const base = DEFAULT_PROGRESS();
  if (!raw || typeof raw !== 'object') return base;

  const validPhases = new Set([
    'intro',
    'wonder',
    'story',
    'simulate',
    'practice-worlds',
    'practice-quiz',
    'reflect',
  ]);

  const rawPhase = validPhases.has(raw.phase) ? raw.phase : 'intro';
  const normalizedPhase = rawPhase === 'practice-quiz' ? 'practice-worlds' : rawPhase;

  const rawWorlds = Array.isArray(raw.practice?.worldResults)
    ? raw.practice.worldResults.slice(0, 10)
    : [];
  while (rawWorlds.length < 10) rawWorlds.push(null);

  const viewedSlides = Array.isArray(raw.story?.viewedSlides)
    ? [
        ...new Set(
          raw.story.viewedSlides.filter(
            (n) => Number.isInteger(n) && n >= 0 && n < STORY_SLIDES.length
          )
        ),
      ]
    : [];

  const completedLessons = Array.isArray(raw.story?.completedLessons)
    ? [
        ...new Set(
          raw.story.completedLessons.filter((id) =>
            THEORY_LESSONS.some((l) => l.id === id)
          )
        ),
      ]
    : [];

  return {
    phase: normalizedPhase,
    xp: typeof raw.xp === 'number' && raw.xp >= 0 ? raw.xp : 0,
    bestStreak: typeof raw.bestStreak === 'number' && raw.bestStreak >= 0 ? raw.bestStreak : 0,
    activeWorld:
      typeof raw.activeWorld === 'number' && raw.activeWorld >= 0 && raw.activeWorld < 10
        ? raw.activeWorld
        : 0,
    wonder: {
      started: Boolean(raw.wonder?.started),
      discoveries:
        raw.wonder?.discoveries && typeof raw.wonder.discoveries === 'object'
          ? { ...raw.wonder.discoveries }
          : {},
    },
    story: {
      started: Boolean(raw.story?.started) || viewedSlides.length > 0 || completedLessons.length > 0,
      viewedSlides,
      reachedEnd: Boolean(raw.story?.reachedEnd),
      completedLessons,
    },
    simulate: {
      started: Boolean(raw.simulate?.started),
      completedStations:
        raw.simulate?.completedStations && typeof raw.simulate.completedStations === 'object'
          ? { ...raw.simulate.completedStations }
          : {},
      completedProjects:
        raw.simulate?.completedProjects && typeof raw.simulate.completedProjects === 'object'
          ? { ...raw.simulate.completedProjects }
          : {},
    },
    practice: {
      started: Boolean(raw.practice?.started) || rawWorlds.some((r) => r != null),
      worldResults: rawWorlds,
    },
    reflect: {
      started: Boolean(raw.reflect?.started),
      recapAnswers:
        raw.reflect?.recapAnswers && typeof raw.reflect.recapAnswers === 'object'
          ? { ...raw.reflect.recapAnswers }
          : {},
      codeChallengeAnswer:
        typeof raw.reflect?.codeChallengeAnswer === 'number'
          ? raw.reflect.codeChallengeAnswer
          : null,
      confidence: typeof raw.reflect?.confidence === 'string' ? raw.reflect.confidence : null,
      submitted: Boolean(raw.reflect?.submitted),
    },
  };
}

export function loadProgress() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return DEFAULT_PROGRESS();
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS();
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return DEFAULT_PROGRESS();
  }
}

export function saveProgress(progress) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function clearProgress() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Computes genuine 3-state section statuses: 'not_started' | 'in_progress' | 'completed'.
 * Never marks a section completed solely from navigation or initial mount.
 */
export function getSectionStatuses(progress) {
  const p = progress || DEFAULT_PROGRESS();

  // 1. Wonder: completed only when ALL 5 discoveries are genuinely uncovered
  const wonderDone = WONDER_DISCOVERIES.filter((d) => Boolean(p.wonder.discoveries[d.id])).length;
  const wonderStatus =
    wonderDone === WONDER_DISCOVERIES.length
      ? 'completed'
      : p.wonder.started || wonderDone > 0
        ? 'in_progress'
        : 'not_started';

  // 2. Story (+ Field Guide): completed when all 8 story slides viewed, reachedEnd, and all 9 theory lessons explored
  const slidesDone = p.story.viewedSlides.length;
  const lessonsDone = p.story.completedLessons.length;
  const storyStatus =
    slidesDone === STORY_SLIDES.length &&
    p.story.reachedEnd &&
    lessonsDone === THEORY_LESSONS.length
      ? 'completed'
      : p.story.started || slidesDone > 0 || lessonsDone > 0
        ? 'in_progress'
        : 'not_started';

  // 3. Simulate (+ Mini Project Workshop): completed when all 3 stations AND all 3 workshop projects are completed
  const stationsDone = SIMULATION_STATIONS.filter((s) =>
    Boolean(p.simulate.completedStations[s.key])
  ).length;
  const projectsDone = WORKSHOP_PROJECTS.filter((pr) =>
    Boolean(p.simulate.completedProjects[pr.id])
  ).length;
  const simulateStatus =
    stationsDone === SIMULATION_STATIONS.length && projectsDone === WORKSHOP_PROJECTS.length
      ? 'completed'
      : p.simulate.started || stationsDone > 0 || projectsDone > 0
        ? 'in_progress'
        : 'not_started';

  // 4. Practice: completed only when all 10 worlds have >= 1 star
  const worldsCompletedCount = p.practice.worldResults.filter((r) => r != null && r > 0).length;
  const practiceStatus = areAllWorldsCompleted(p.practice.worldResults)
    ? 'completed'
    : p.practice.started || worldsCompletedCount > 0 || p.practice.worldResults.some((r) => r != null)
      ? 'in_progress'
      : 'not_started';

  // 5. Reflect: completed only when all 8 recap questions solved, final code challenge solved, confidence chosen, and submitted
  const recapSolved = REFLECT_RECAP_QUESTIONS.filter(
    (q) => p.reflect.recapAnswers[q.id] === q.correctIndex
  ).length;
  const recapAttempted = REFLECT_RECAP_QUESTIONS.filter(
    (q) => p.reflect.recapAnswers[q.id] != null
  ).length;
  const codeSolved = p.reflect.codeChallengeAnswer === REFLECT_CODE_CHALLENGE.correctIndex;
  const reflectComplete =
    Boolean(p.reflect.submitted) &&
    recapSolved === REFLECT_RECAP_QUESTIONS.length &&
    codeSolved &&
    Boolean(p.reflect.confidence);

  const reflectStatus = reflectComplete
    ? 'completed'
    : p.reflect.started ||
        recapAttempted > 0 ||
        p.reflect.codeChallengeAnswer != null ||
        Boolean(p.reflect.confidence)
      ? 'in_progress'
      : 'not_started';

  return {
    wonder: wonderStatus,
    story: storyStatus,
    simulate: simulateStatus,
    practice: practiceStatus,
    reflect: reflectStatus,
  };
}

export function hasAnyProgress(progress) {
  const statuses = getSectionStatuses(progress);
  return Object.values(statuses).some((s) => s !== 'not_started') || (progress?.xp || 0) > 0;
}
