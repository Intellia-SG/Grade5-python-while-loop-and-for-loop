import { formatCodeForSpeech } from './ttsTextFormatter.js';
import { WHILE_AUDIO_BY_SPEECH } from '../data/audioManifest.js';

/* =========================================================================
   GRADE 5 WHILE LOOP — AUDIO & SOUND EFFECTS MANAGER
   - Uses Web Audio API for crisp machine chimes, water drops, star collects,
     gate locks, error buzzes, and victory fanfares (respects mute state).
   - Uses server-side /api/tts endpoint when available, failing softly when
     offline or unconfigured. Never exposes API keys in client bundles.
   ========================================================================= */

export let audioMuted = false;
let currentAudioElement = null;
let currentQueue = 0;
let lastSegments = [];
let isPlayingState = false;
let isPausedState = false;
let pendingAutoplaySegments = null;
let unlockListenerAttached = false;
const dynamicAudioCache = new Map();
const staticAvailabilityCache = new Map();
const listeners = new Set();
let ttsEndpointAvailable = true;
let audioCtx = null;

function attachAutoplayUnlock() {
  if (unlockListenerAttached || typeof window === 'undefined') return;
  unlockListenerAttached = true;
  const unlock = () => {
    unlockListenerAttached = false;
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
    if (!audioMuted && pendingAutoplaySegments && pendingAutoplaySegments.length > 0) {
      const segs = pendingAutoplaySegments;
      pendingAutoplaySegments = null;
      narrate(segs, true);
    }
  };
  window.addEventListener('pointerdown', unlock, { capture: true, once: true });
  window.addEventListener('keydown', unlock, { capture: true, once: true });
}

function notifyListeners() {
  for (const cb of listeners) {
    try {
      cb({ playing: isPlayingState, paused: isPausedState, muted: audioMuted });
    } catch {
      // ignore listener errors
    }
  }
}

export function subscribeAudioState(cb) {
  listeners.add(cb);
  cb({ playing: isPlayingState, paused: isPausedState, muted: audioMuted });
  return () => listeners.delete(cb);
}

export function setMuted(m) {
  audioMuted = Boolean(m);
  if (audioMuted) stopNarration(true);
  notifyListeners();
}

export function playToneSequence(
  notes,
  { waveType = 'sine', volume = 0.07, stepDelay = 0.075, sustain = 0.17, ignoreMute = false } = {}
) {
  if ((!ignoreMute && audioMuted) || typeof window === 'undefined' || !notes?.length) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const now = audioCtx.currentTime;
    notes.forEach((freq, idx) => {
      const start = now + idx * stepDelay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = waveType;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + sustain);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + sustain + 0.02);
    });
  } catch {
    // ignore Web Audio issues
  }
}

export function playChime(type = 'correct') {
  const presets = {
    win: { notes: [523.25, 659.25, 783.99, 1046.5], waveType: 'sine', volume: 0.08 },
    correct: { notes: [523.25, 659.25, 783.99], waveType: 'sine', volume: 0.07 },
    star: { notes: [659.25, 880], waveType: 'sine', volume: 0.06, sustain: 0.14 },
    water: { notes: [392, 523.25], waveType: 'sine', volume: 0.06, sustain: 0.15 },
    gateOpen: { notes: [440, 587.33, 783.99], waveType: 'triangle', volume: 0.06 },
    gateClose: { notes: [523.25, 392, 329.63], waveType: 'triangle', volume: 0.06 },
    tick: { notes: [587.33], waveType: 'sine', volume: 0.045, sustain: 0.09 },
    step: { notes: [440, 554.37], waveType: 'sine', volume: 0.055, sustain: 0.12 },
    dice: { notes: [330, 440, 523.25, 659.25], waveType: 'triangle', volume: 0.05, stepDelay: 0.045, sustain: 0.1 },
    glitch: { notes: [293.66, 261.63, 220], waveType: 'sawtooth', volume: 0.035, sustain: 0.14 },
    wrong: { notes: [311.13, 261.63], waveType: 'triangle', volume: 0.06 },
  };
  const cfg = presets[type] || presets.correct;
  playToneSequence(cfg.notes, cfg);
}

async function resolveStaticAudioUrl(spokenText, explicitFile) {
  const candidate = explicitFile || WHILE_AUDIO_BY_SPEECH[spokenText] || null;
  if (!candidate) return null;
  if (staticAvailabilityCache.has(candidate)) {
    return staticAvailabilityCache.get(candidate) ? candidate : null;
  }
  try {
    const check = await fetch(candidate, { method: 'HEAD' });
    const ct = (check.headers.get('content-type') || '').toLowerCase();
    const ok = check.ok && (ct.includes('audio') || ct.includes('mpeg') || ct.includes('octet-stream'));
    staticAvailabilityCache.set(candidate, ok);
    return ok ? candidate : null;
  } catch {
    staticAvailabilityCache.set(candidate, false);
    return null;
  }
}

export async function getAudioUrl(text, style = 'statement', explicitFile = null) {
  if (!text) return null;
  const spokenText = formatCodeForSpeech(text);
  const staticUrl = await resolveStaticAudioUrl(spokenText, explicitFile);
  if (staticUrl) return staticUrl;

  const cacheKey = `${style}::${spokenText}`;
  if (dynamicAudioCache.has(cacheKey)) {
    return dynamicAudioCache.get(cacheKey);
  }
  if (!ttsEndpointAvailable) return null;

  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: spokenText, style }),
    });
    if ([401, 402, 403, 404, 429, 500, 503].includes(response.status)) {
      ttsEndpointAvailable = false;
      return null;
    }
    if (!response.ok) return null;
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    dynamicAudioCache.set(cacheKey, objectUrl);
    return objectUrl;
  } catch {
    ttsEndpointAvailable = false;
    return null;
  }
}

export function speakSegment(seg) {
  return new Promise(async (resolve) => {
    if (audioMuted || !seg || !seg.text) return resolve(false);

    const url = await getAudioUrl(seg.ttsText || seg.text, seg.style || 'statement', seg.file || null);
    if (!url || audioMuted) return resolve(false);

    try {
      if (currentAudioElement) {
        currentAudioElement.pause();
        currentAudioElement = null;
      }
      const audio = new Audio(url);
      currentAudioElement = audio;
      isPlayingState = true;
      isPausedState = false;
      notifyListeners();

      audio.onended = () => {
        if (currentAudioElement === audio) currentAudioElement = null;
        isPlayingState = false;
        isPausedState = false;
        notifyListeners();
        resolve(true);
      };
      audio.onerror = () => {
        if (currentAudioElement === audio) currentAudioElement = null;
        isPlayingState = false;
        isPausedState = false;
        notifyListeners();
        resolve(false);
      };
      await audio.play().catch((err) => {
        if (currentAudioElement === audio) currentAudioElement = null;
        isPlayingState = false;
        isPausedState = false;
        notifyListeners();
        resolve(err?.name === 'NotAllowedError' ? 'blocked' : false);
      });
    } catch {
      isPlayingState = false;
      isPausedState = false;
      notifyListeners();
      resolve(false);
    }
  });
}

export async function narrate(segments, autoplay = true) {
  const segList = (Array.isArray(segments) ? segments : [segments]).filter(Boolean);
  lastSegments = segList;
  if (!autoplay || audioMuted || segList.length === 0) return false;

  pendingAutoplaySegments = null;
  stopNarration(false);
  const myQueue = ++currentQueue;

  for (let i = 0; i < segList.length; i++) {
    if (myQueue !== currentQueue || audioMuted) return false;
    const res = await speakSegment(segList[i]);
    if (res === 'blocked' && myQueue === currentQueue && !audioMuted) {
      pendingAutoplaySegments = segList.slice(i);
      attachAutoplayUnlock();
      return false;
    }
  }
  return myQueue === currentQueue && !audioMuted;
}

export function narrateQuestion(idOrText, exactTextFallback, autoplay = true) {
  const text = exactTextFallback || idOrText;
  return narrate({ text, style: 'question' }, autoplay);
}

export function narrateHint(text, autoplay = true) {
  if (!text) return Promise.resolve(false);
  return narrate({ text, style: 'hint' }, autoplay);
}

export function narrateFeedback({ feedbackText, explanationText, category = 'explanation', autoplay = true }) {
  if (category === 'correct') playChime('correct');
  else if (category === 'wrong') playChime('wrong');

  const segs = [];
  if (feedbackText) segs.push({ text: feedbackText, style: category });
  if (explanationText) segs.push({ text: explanationText, style: 'explanation' });
  return narrate(segs, autoplay);
}

export function narrateStorySlide(body, bubble, autoplay = true) {
  const segs = [];
  if (body) segs.push({ text: body, style: 'statement' });
  if (bubble) segs.push({ text: bubble, style: 'encouragement' });
  return narrate(segs, autoplay);
}

export function narrateEncouragement(text, autoplay = true) {
  return narrate({ text, style: 'encouragement' }, autoplay);
}

export function narrateAchievement(text, autoplay = true) {
  playChime('win');
  return narrate({ text, style: 'celebration' }, autoplay);
}

export function narrateCompletion(text, autoplay = true) {
  playChime('win');
  return narrate({ text, style: 'celebration' }, autoplay);
}

export function pauseNarration() {
  if (currentAudioElement && !currentAudioElement.paused) {
    currentAudioElement.pause();
    isPausedState = true;
    notifyListeners();
  }
}

export function resumeNarration() {
  if (currentAudioElement && currentAudioElement.paused) {
    currentAudioElement.play().catch(() => {});
    isPausedState = false;
    notifyListeners();
  }
}

export function replayNarration() {
  if (lastSegments.length > 0 && !audioMuted) {
    narrate(lastSegments, true);
  }
}

export function stopNarration(clearLast = false) {
  currentQueue++;
  pendingAutoplaySegments = null;
  if (currentAudioElement) {
    try {
      currentAudioElement.pause();
      currentAudioElement.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudioElement = null;
  }
  isPlayingState = false;
  isPausedState = false;
  if (clearLast) lastSegments = [];
  notifyListeners();
}
