import {
  WONDER_DISCOVERIES as WHILE_WONDER,
  STORY_SLIDES as WHILE_SLIDES,
  THEORY_LESSONS as WHILE_LESSONS,
  REFLECT_RECAP_QUESTIONS as WHILE_RECAP,
  REFLECT_CODE_CHALLENGE as WHILE_CHALLENGE,
} from '../whileLoop/src/data/storyData.js';
import {
  SIMULATION_STATIONS as WHILE_STATIONS,
  WORKSHOP_PROJECTS as WHILE_PROJECTS,
} from '../whileLoop/src/data/simulationData.js';
import { PRACTICE_WORLDS as WHILE_WORLDS } from '../whileLoop/src/data/practiceData.js';
import { CORE_FEEDBACK_MESSAGES as WHILE_FEEDBACK } from '../whileLoop/src/data/feedbackData.js';

import {
  WONDER_DISCOVERIES as FOR_WONDER,
  STORY_SLIDES as FOR_SLIDES,
  THEORY_LESSONS as FOR_LESSONS,
  REFLECT_RECAP_QUESTIONS as FOR_RECAP,
  REFLECT_CODE_CHALLENGE as FOR_CHALLENGE,
} from '../forLoop/src/data/storyData.js';
import {
  SIMULATION_STATIONS as FOR_STATIONS,
  WORKSHOP_PROJECTS as FOR_PROJECTS,
} from '../forLoop/src/data/simulationData.js';
import { PRACTICE_WORLDS as FOR_WORLDS } from '../forLoop/src/data/practiceData.js';
import { CORE_FEEDBACK_MESSAGES as FOR_FEEDBACK } from '../forLoop/src/data/feedbackData.js';

export function formatSpeechText(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/\bfor\s+(\w+)\s+in\s+range\(([^)]+)\)/g, 'for $1 in range $2')
    .replace(/\bin\s+range\(/g, 'in range ')
    .replace(/<=/g, ' is less than or equal to ')
    .replace(/>=/g, ' is greater than or equal to ')
    .replace(/!=/g, ' is not equal to ')
    .replace(/==/g, ' equals ')
    .replace(/\+=/g, ' increases by ')
    .replace(/-=/g, ' decreases by ')
    .replace(/</g, ' is less than ')
    .replace(/>/g, ' is greater than ')
    .replace(/=/g, ' becomes ')
    .replace(/print\(/g, 'print ')
    .replace(/[()[\]]/g, ' ')
    .replace(/:/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function buildModuleInventory({
  moduleId,
  introText,
  wonderList,
  storySlides,
  theoryLessons,
  stations,
  projects,
  worlds,
  feedbackMap,
  recapList,
  challenge,
}) {
  const uniqueItems = [];
  const aliases = []; // { phase, contentId, publicPath, ttsText }
  const speechToPath = new Map();

  const registerAudio = (phase, contentId, fileName, rawText, style = 'statement') => {
    const clean = String(rawText || '').trim();
    const ttsText = formatSpeechText(clean);
    if (!clean || !ttsText) return;

    if (speechToPath.has(ttsText)) {
      aliases.push({
        moduleId,
        phase,
        contentId,
        publicPath: speechToPath.get(ttsText),
        ttsText,
      });
      return;
    }

    const publicPath = `/audio/${moduleId}/${phase}/${fileName}`;
    speechToPath.set(ttsText, publicPath);
    const entry = {
      moduleId,
      phase,
      contentId,
      fileName,
      publicPath,
      text: clean,
      ttsText,
      style,
    };
    uniqueItems.push(entry);
    aliases.push({ moduleId, phase, contentId, publicPath, ttsText });
  };

  // A. Intro
  registerAudio('intro', 'intro_mission', 'instruction_01.mp3', introText, 'encouragement');

  // B. Wonder
  wonderList.forEach((w, idx) => {
    const num = pad2(idx + 1);
    registerAudio('wonder', `${w.id}_intro`, `instruction_${num}.mp3`, w.mayaIntro, 'encouragement');
    registerAudio('wonder', `${w.id}_reveal`, `explanation_${num}.mp3`, w.reveal, 'celebration');
  });

  // C. Story + Guide
  storySlides.forEach((s, idx) => {
    const num = pad2(idx + 1);
    registerAudio('story', `slide_${s.id}_body`, `story_scene_${num}.mp3`, s.body, 'statement');
    registerAudio('story', `slide_${s.id}_bubble`, `story_dialogue_${num}.mp3`, s.bubble, 'encouragement');
  });

  theoryLessons.forEach((l, idx) => {
    const num = pad2(idx + 1);
    const mainText = [l.title, l.summary || l.definition, l.explanation].filter(Boolean).join('. ');
    registerAudio('story', `${l.id}_main`, `explanation_${num}.mp3`, mainText, 'explanation');
    if (l.quickCheck) {
      registerAudio('story', `${l.id}_check_q`, `question_lesson_${num}.mp3`, l.quickCheck.question, 'question');
      (l.quickCheck.options || []).forEach((opt, optIdx) => {
        const letter = String.fromCharCode(97 + optIdx);
        registerAudio('story', `${l.id}_check_opt_${letter}`, `option_lesson_${num}_${letter}.mp3`, opt, 'statement');
      });
      if (l.quickCheck.feedback) {
        registerAudio('story', `${l.id}_check_fb`, `feedback_lesson_${num}.mp3`, l.quickCheck.feedback, 'correct');
      }
    }
  });

  // D. Simulate + Mini Projects
  stations.forEach((st, idx) => {
    const num = pad2(idx + 1);
    registerAudio(
      'simulate',
      `station_${st.key}`,
      `instruction_station_${num}.mp3`,
      st.desc || st.subtitle || st.title,
      'instruction'
    );
  });

  projects.forEach((pr, idx) => {
    const num = pad2(idx + 1);
    registerAudio(
      'simulate',
      `project_${pr.id}`,
      `instruction_project_${num}.mp3`,
      pr.problemIntro || pr.problem || pr.title,
      'instruction'
    );
  });

  // E. Practice Questions, Options, Answers, Explanations, Hints & Reusable Feedback
  worlds.forEach((w) => {
    w.questions.forEach((q) => {
      registerAudio('practice', `${q.id}_prompt`, `question_${q.id}.mp3`, q.prompt, 'question');
      (q.options || []).forEach((opt, optIdx) => {
        const letter = String.fromCharCode(97 + optIdx);
        registerAudio('practice', `${q.id}_opt_${letter}`, `option_${q.id}_${letter}.mp3`, opt, 'statement');
      });
      if (q.explanation) {
        registerAudio('practice', `${q.id}_explanation`, `explanation_${q.id}.mp3`, q.explanation, 'explanation');
      }
      if (Array.isArray(q.hints)) {
        q.hints.forEach((hint, hIdx) => {
          registerAudio('practice', `${q.id}_hint_${hIdx + 1}`, `hint_${q.id}_${hIdx + 1}.mp3`, hint, 'hint');
        });
      }
    });
  });

  Object.entries(feedbackMap).forEach(([key, msg]) => {
    const style = key.includes('wrong') || key.includes('timeout') || key.includes('hearts')
      ? 'wrong'
      : key.includes('completion') || key.includes('achievement') || key.includes('done')
        ? 'celebration'
        : 'correct';
    registerAudio('practice', `feedback_${key}`, `feedback_${key}.mp3`, msg, style);
  });

  // F. Reflect Recap, Options + Final Challenge
  recapList.forEach((rq) => {
    registerAudio('reflect', `${rq.id}_prompt`, `question_${rq.id}.mp3`, rq.question, 'question');
    (rq.options || []).forEach((opt, optIdx) => {
      const letter = String.fromCharCode(97 + optIdx);
      registerAudio('reflect', `${rq.id}_opt_${letter}`, `option_${rq.id}_${letter}.mp3`, opt, 'statement');
    });
    if (rq.explanation) {
      registerAudio('reflect', `${rq.id}_explanation`, `explanation_${rq.id}.mp3`, rq.explanation, 'explanation');
    }
  });

  registerAudio('reflect', 'final_challenge_prompt', 'question_final_challenge.mp3', challenge.prompt, 'question');
  if (challenge.explanation) {
    registerAudio(
      'reflect',
      'final_challenge_explanation',
      'explanation_final_challenge.mp3',
      challenge.explanation,
      'explanation'
    );
  }

  return { uniqueItems, aliases };
}

export function buildAudioPlan() {
  const whileRes = buildModuleInventory({
    moduleId: 'while-loop',
    introText: 'Help me collect cupcakes! Keep going until the basket is full!',
    wonderList: WHILE_WONDER,
    storySlides: WHILE_SLIDES,
    theoryLessons: WHILE_LESSONS,
    stations: WHILE_STATIONS,
    projects: WHILE_PROJECTS,
    worlds: WHILE_WORLDS,
    feedbackMap: WHILE_FEEDBACK,
    recapList: WHILE_RECAP,
    challenge: WHILE_CHALLENGE,
  });

  const forRes = buildModuleInventory({
    moduleId: 'for-loop',
    introText: 'Help me collect all 5 cupcakes, one turn at a time!',
    wonderList: FOR_WONDER,
    storySlides: FOR_SLIDES,
    theoryLessons: FOR_LESSONS,
    stations: FOR_STATIONS,
    projects: FOR_PROJECTS,
    worlds: FOR_WORLDS,
    feedbackMap: FOR_FEEDBACK,
    recapList: FOR_RECAP,
    challenge: FOR_CHALLENGE,
  });

  return {
    uniqueItems: [...whileRes.uniqueItems, ...forRes.uniqueItems],
    aliases: [...whileRes.aliases, ...forRes.aliases],
  };
}

export function buildCompleteAudioInventory() {
  return buildAudioPlan().uniqueItems;
}

if (process.argv[1] && process.argv[1].endsWith('audioInventory.mjs')) {
  const plan = buildAudioPlan();
  const byModule = {
    'while-loop': plan.uniqueItems.filter((i) => i.moduleId === 'while-loop').length,
    'for-loop': plan.uniqueItems.filter((i) => i.moduleId === 'for-loop').length,
  };
  const totalChars = plan.uniqueItems.reduce((sum, i) => sum + i.ttsText.length, 0);
  console.log('Audio Inventory Summary:', {
    uniqueFilesToGenerate: plan.uniqueItems.length,
    totalManifestMappings: plan.aliases.length,
    byModule,
    totalChars,
  });
}
