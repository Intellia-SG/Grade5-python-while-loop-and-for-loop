import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAudioPlan } from './audioInventory.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function buildNestedManifest(aliases) {
  const manifest = {
    whileLoop: { intro: {}, wonder: {}, story: {}, simulate: {}, practice: {}, reflect: {} },
    forLoop: { intro: {}, wonder: {}, story: {}, simulate: {}, practice: {}, reflect: {} },
  };
  for (const item of aliases) {
    const modKey = item.moduleId === 'while-loop' ? 'whileLoop' : 'forLoop';
    manifest[modKey][item.phase][item.contentId] = item.publicPath;
  }
  return manifest;
}

function buildTextMap(aliases) {
  const map = {};
  for (const item of aliases) {
    if (!map[item.ttsText]) {
      map[item.ttsText] = item.publicPath;
    }
  }
  return map;
}

const { aliases } = buildAudioPlan();
const whileAliases = aliases.filter((i) => i.moduleId === 'while-loop');
const forAliases = aliases.filter((i) => i.moduleId === 'for-loop');

const centralContent = `/**
 * Auto-generated central audio manifest mapping content IDs to individual MP3 files.
 * Generated from scripts/audioInventory.mjs — do not hardcode paths in UI components.
 */
export const audioManifest = ${JSON.stringify(buildNestedManifest(aliases), null, 2)};

export const AUDIO_BY_SPEECH = ${JSON.stringify(buildTextMap(aliases), null, 2)};
`;

fs.mkdirSync(path.join(ROOT_DIR, 'src', 'data'), { recursive: true });
fs.writeFileSync(path.join(ROOT_DIR, 'src', 'data', 'audioManifest.js'), centralContent, 'utf8');

const whileContent = `/**
 * Auto-generated audio manifest for Grade 5 While Loop.
 */
export const whileAudioManifest = ${JSON.stringify(buildNestedManifest(whileAliases).whileLoop, null, 2)};

export const WHILE_AUDIO_BY_SPEECH = ${JSON.stringify(buildTextMap(whileAliases), null, 2)};
`;
fs.writeFileSync(
  path.join(ROOT_DIR, 'whileLoop', 'src', 'data', 'audioManifest.js'),
  whileContent,
  'utf8'
);

const forContent = `/**
 * Auto-generated audio manifest for Grade 5 For Loop.
 */
export const forAudioManifest = ${JSON.stringify(buildNestedManifest(forAliases).forLoop, null, 2)};

export const FOR_AUDIO_BY_SPEECH = ${JSON.stringify(buildTextMap(forAliases), null, 2)};
`;
fs.writeFileSync(
  path.join(ROOT_DIR, 'forLoop', 'src', 'data', 'audioManifest.js'),
  forContent,
  'utf8'
);

console.log('Generated audio manifests:', {
  totalAliases: aliases.length,
  whileMappings: whileAliases.length,
  forMappings: forAliases.length,
});
