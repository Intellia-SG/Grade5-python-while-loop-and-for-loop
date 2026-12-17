/**
 * Offline ElevenLabs Individual MP3 Generator for Grade 5 Python Modules
 * Reads ELEVENLABS_API_KEY from .env (never logs/exposes it).
 * Optional ELEVENLABS_VOICE_ID defaults to configured voice Xb7hH8MSUJpSbSDYk0k2.
 * Optional ELEVENLABS_MODEL_ID defaults to eleven_multilingual_v2 (not required in .env).
 *
 * Usage:
 *   node scripts/generate-audio.mjs
 *   node scripts/generate-audio.mjs --limit 5
 *   node scripts/generate-audio.mjs --module while-loop
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { buildCompleteAudioInventory } from './audioInventory.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT_DIR, '.env'), override: true });

const API_KEY = (process.env.ELEVENLABS_API_KEY || '').trim();
const RAW_VOICE = (process.env.ELEVENLABS_VOICE_ID || '').trim();
const RAW_MODEL = (process.env.ELEVENLABS_MODEL_ID || '').trim();

const VOICE_ID =
  RAW_VOICE && RAW_VOICE !== 'YOUR_ELEVENLABS_VOICE_ID' ? RAW_VOICE : 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID =
  RAW_MODEL && RAW_MODEL !== 'YOUR_ELEVENLABS_MODEL_ID' ? RAW_MODEL : 'eleven_multilingual_v2';

const STYLE_SETTINGS = {
  celebration: { stability: 0.25, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  encouragement: { stability: 0.30, similarity_boost: 0.60, style: 0.45, use_speaker_boost: true },
  correct: { stability: 0.30, similarity_boost: 0.60, style: 0.45, use_speaker_boost: true },
  wrong: { stability: 0.35, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  hint: { stability: 0.38, similarity_boost: 0.65, style: 0.25, use_speaker_boost: true },
  explanation: { stability: 0.35, similarity_boost: 0.65, style: 0.30, use_speaker_boost: true },
  question: { stability: 0.32, similarity_boost: 0.65, style: 0.35, use_speaker_boost: true },
  statement: { stability: 0.35, similarity_boost: 0.65, style: 0.30, use_speaker_boost: true },
  instruction: { stability: 0.35, similarity_boost: 0.65, style: 0.30, use_speaker_boost: true },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function isValidMp3File(filePath) {
  try {
    if (!fs.existsSync(filePath)) return false;
    const stat = fs.statSync(filePath);
    if (stat.size < 512) return false;
    const fd = fs.openSync(filePath, 'r');
    const hdr = Buffer.alloc(3);
    fs.readSync(fd, hdr, 0, 3, 0);
    fs.closeSync(fd);
    const isId3 = hdr[0] === 0x49 && hdr[1] === 0x44 && hdr[2] === 0x33;
    const isMpegSync = hdr[0] === 0xff && (hdr[1] & 0xe0) === 0xe0;
    return isId3 || isMpegSync;
  } catch {
    return false;
  }
}

function parseArgs(argv) {
  const opts = { limit: Infinity, moduleFilter: null, concurrency: 2 };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--limit' && argv[i + 1]) {
      opts.limit = Number(argv[i + 1]) || Infinity;
      i += 1;
    } else if (argv[i] === '--module' && argv[i + 1]) {
      opts.moduleFilter = argv[i + 1];
      i += 1;
    }
  }
  return opts;
}

async function synthesizeWithRetry(item, maxRetries = 4) {
  const voiceSettings = STYLE_SETTINGS[item.style] || STYLE_SETTINGS.statement;
  let lastErr = null;

  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const res = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(VOICE_ID)}?output_format=mp3_44100_128`,
        {
          method: 'POST',
          headers: {
            'xi-api-key': API_KEY,
            'Content-Type': 'application/json',
            Accept: 'audio/mpeg',
          },
          body: JSON.stringify({
            text: item.ttsText || item.text,
            model_id: MODEL_ID,
            voice_settings: voiceSettings,
          }),
          signal: controller.signal,
        }
      );
      clearTimeout(timeoutId);

      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 512) throw new Error('Empty audio payload received');
        return { ok: true, buffer: buf };
      }

      const bodyText = await res.text();
      if ([401, 402, 403].includes(res.status) || bodyText.includes('quota_exceeded')) {
        return {
          ok: false,
          fatal: true,
          status: res.status,
          error: `HTTP ${res.status}: ${bodyText.slice(0, 220)}`,
        };
      }

      lastErr = `HTTP ${res.status}: ${bodyText.slice(0, 200)}`;
      if (attempt < maxRetries) {
        await sleep(1200 * attempt);
      }
    } catch (err) {
      clearTimeout(timeoutId);
      lastErr = err?.name === 'AbortError' ? 'Request timeout (30s)' : String(err?.message || err);
      if (attempt < maxRetries) {
        await sleep(1200 * attempt);
      }
    }
  }

  return { ok: false, fatal: false, error: lastErr || 'Unknown TTS failure' };
}

async function main() {
  const { limit, moduleFilter, concurrency } = parseArgs(process.argv.slice(2));

  if (!API_KEY || API_KEY === 'YOUR_ELEVENLABS_API_KEY') {
    console.error('Missing ELEVENLABS_API_KEY in Grade 5/.env.');
    process.exit(1);
  }

  let inventory = buildCompleteAudioInventory();
  if (moduleFilter) {
    inventory = inventory.filter((item) => item.moduleId === moduleFilter);
  }

  const report = {
    generatedAt: new Date().toISOString(),
    voiceId: VOICE_ID,
    modelId: MODEL_ID,
    totalInventory: inventory.length,
    skippedValid: 0,
    succeeded: [],
    failed: [],
    abortedReason: null,
  };

  const pending = [];
  for (const item of inventory) {
    const outPath = path.join(ROOT_DIR, 'public', item.publicPath.replace(/^\//, ''));
    if (isValidMp3File(outPath)) {
      report.skippedValid += 1;
    } else if (pending.length < limit) {
      pending.push({ item, outPath });
    }
  }

  console.log(
    `Starting ElevenLabs TTS: ${pending.length} pending (${report.skippedValid} already valid), voice=${VOICE_ID}, model=${MODEL_ID}`
  );

  let cursor = 0;
  let aborted = false;

  async function worker() {
    while (!aborted) {
      const idx = cursor;
      cursor += 1;
      if (idx >= pending.length) break;

      const { item, outPath } = pending[idx];
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      const res = await synthesizeWithRetry(item);

      if (res.ok) {
        fs.writeFileSync(outPath, res.buffer);
        if (isValidMp3File(outPath)) {
          report.succeeded.push({
            moduleId: item.moduleId,
            phase: item.phase,
            contentId: item.contentId,
            publicPath: item.publicPath,
            bytes: res.buffer.length,
          });
          if (report.succeeded.length % 25 === 0 || report.succeeded.length === pending.length) {
            console.log(
              `[Progress ${report.succeeded.length}/${pending.length}] ${item.publicPath} (${res.buffer.length} bytes)`
            );
          }
        } else {
          fs.rmSync(outPath, { force: true });
          report.failed.push({ contentId: item.contentId, publicPath: item.publicPath, error: 'Invalid MP3 bytes' });
        }
      } else {
        report.failed.push({ contentId: item.contentId, publicPath: item.publicPath, error: res.error });
        console.error(`[FAIL] ${item.publicPath} -> ${res.error}`);
        if (res.fatal) {
          aborted = true;
          report.abortedReason = res.error;
          break;
        }
      }

      await sleep(160);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, Math.max(pending.length, 1)) }, () =>
    worker()
  );
  await Promise.all(workers);

  const reportPath = path.join(__dirname, 'audio-generation-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');

  console.log('Generation summary:', {
    totalInventory: report.totalInventory,
    skippedValid: report.skippedValid,
    generated: report.succeeded.length,
    failed: report.failed.length,
    abortedReason: report.abortedReason,
  });

  if (report.abortedReason) {
    process.exitCode = 2;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
