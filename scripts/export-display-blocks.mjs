import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'vite';

const OUT_DIR = join(process.cwd(), 'scripts', '.tts-scripts');
mkdirSync(OUT_DIR, { recursive: true });

// Exact mirror of normalizeForSpeech from scripts/export-tts-scripts.mjs
function normalizeForSpeech(raw) {
  let s = String(raw ?? '');

  // Strip stray separators and normalize whitespace
  s = s.replace(/\r?\n+/g, '. ');
  s = s.replace(/[•·]/g, ', ');
  s = s.replace(/\s*→\s*/g, ', then ');
  s = s.replace(/\s*↔\s*/g, ' and ');
  s = s.replace(/\s*>\s*/g, ', then ');
  s = s.replace(/\s*\/\s*(?=[\p{L}])/gu, ' or ');
  s = s.replace(/—/g, ', ');
  s = s.replace(/–/g, ' to ');

  // Fix specific common technical acronyms & hardware names
  s = s.replace(/\bSQ-5\b/g, 'SQ five');
  s = s.replace(/\bSQ-6\b/g, 'SQ six');
  s = s.replace(/\bSQ-7\b/g, 'SQ seven');
  s = s.replace(/\bSQ-Drive\b/g, 'SQ Drive');
  s = s.replace(/\bSQ-MixPad\b/g, 'SQ MixPad');
  s = s.replace(/\bSQ4You\b/g, 'SQ for You');
  s = s.replace(/\bSLink\b/g, 'S-Link');
  s = s.replace(/\bM-SQ-SLINK\b/gi, 'M S-Q S-Link');
  s = s.replace(/\bDX168s?\b/g, (m) => (m.endsWith('s') ? 'D X 168s' : 'D X 168'));
  s = s.replace(/\bAR2412\b/g, 'A R 24 12');
  s = s.replace(/\bAB168\b/g, 'A B 168');
  s = s.replace(/\bGX4816\b/g, 'G X 48 16');
  s = s.replace(/\bME-1\b/g, 'M E one');
  s = s.replace(/\bME-500\b/g, 'M E 500');
  s = s.replace(/\bX32\b/g, 'X 32');
  s = s.replace(/\bM32\b/g, 'M 32');
  s = s.replace(/\bQu-24\b/g, 'Qu 24');
  s = s.replace(/\bQu-32\b/g, 'Qu 32');
  s = s.replace(/\bUSB-B\b/g, 'USB B');
  s = s.replace(/\bUSB-A\b/g, 'USB A');
  s = s.replace(/\bI or O\b/g, 'I O');
  s = s.replace(/\bI\/O\b/g, 'I O');
  s = s.replace(/\bA or B\b/g, 'A and B');
  s = s.replace(/\bL or R\b/g, 'L R');
  s = s.replace(/\bLR\b/g, 'L R');
  s = s.replace(/\bHPFs?\b/g, (m) => (m.endsWith('s') ? 'high-pass filters' : 'high-pass filter'));
  s = s.replace(/\bLPFs?\b/g, (m) => (m.endsWith('s') ? 'low-pass filters' : 'low-pass filter'));
  s = s.replace(/\bPEQs?\b/g, 'parametric EQ');
  s = s.replace(/\bGEQs?\b/g, 'graphic EQ');
  s = s.replace(/\bIEMs\b/g, 'in-ear monitors');
  s = s.replace(/\bIEM\b/g, 'in-ear monitor');
  s = s.replace(/\bPAFL\b/g, 'P A F L');
  s = s.replace(/\bAMM\b/g, 'A M M');
  s = s.replace(/\bIDCAs\b/g, 'I D C As');
  s = s.replace(/\bIDCA\b/g, 'I D C A');
  s = s.replace(/\bDCAs\b/g, 'D C As');
  s = s.replace(/\bDCA\b/g, 'D C A');
  s = s.replace(/\bFoH\b/g, 'front of house');
  s = s.replace(/\bFOH\b/g, 'front of house');
  s = s.replace(/\bBGVs\b/g, 'background vocals');
  s = s.replace(/\bBGV\b/g, 'background vocal');
  s = s.replace(/\bXLR\b/g, 'X L R');
  s = s.replace(/\bTRS\b/g, 'T R S');
  s = s.replace(/\bLUFS\b/g, 'luffs');
  s = s.replace(/\bdBFS\b/g, 'dB full scale');
  s = s.replace(/\bdBTP\b/g, 'dB true peak');
  s = s.replace(/\bdB\/oct\b/g, 'dB per octave');
  s = s.replace(/\bdBu\b/g, 'dB u');
  s = s.replace(/\bdBV\b/g, 'dB v');
  s = s.replace(/\bdBA\b/g, 'dB A');
  s = s.replace(/\bdBC\b/g, 'dB C');
  s = s.replace(/\bRTC\b/g, 'real-time clock');
  s = s.replace(/\bSRC\b/g, 'sample rate conversion');
  s = s.replace(/\bVSC\b/g, 'Virtual Soundcheck');
  s = s.replace(/\bOBS\b/g, 'O B S');
  s = s.replace(/\bDAW\b/g, 'D A W');
  s = s.replace(/\bRTA\b/g, 'R T A');
  s = s.replace(/\bSPL\b/g, 'S P L');
  s = s.replace(/\bGBF\b/g, 'gain before feedback');
  s = s.replace(/\bNOM\b/g, 'number of open microphones');
  s = s.replace(/\bWDM\b/g, 'W D M');
  s = s.replace(/\bXCVI\b/g, 'X C V I');
  s = s.replace(/\bFPGA\b/g, 'F P G A');
  s = s.replace(/\bCat6a?\b/gi, (m) => (m.toLowerCase().endsWith('a') ? 'cat 6 A' : 'cat 6'));
  s = s.replace(/\bMG\s*(\d)\b/g, 'Mute Group $1');
  s = s.replace(/\bSK\s*(\d)\b/g, 'SoftKey $1');
  s = s.replace(/\b[Cc]h\.?\s*(\d+)\b/g, 'channel $1');
  s = s.replace(/\bGR\b/g, 'gain reduction');

  // Units and symbols
  s = s.replace(/\+48\s*V\b/g, 'plus 48 volts');
  s = s.replace(/[-−]∞|\B-inf\b/g, 'minus infinity');
  s = s.replace(/±/g, 'plus or minus ');
  s = s.replace(/≥/g, 'at least ');
  s = s.replace(/≤/g, 'at most ');
  s = s.replace(/Ø/g, 'polarity invert ');
  s = s.replace(/µPa/g, 'micropascals');
  s = s.replace(/kΩ/g, 'kilo-ohms');
  s = s.replace(/MΩ/g, 'megohms');
  s = s.replace(/Ω/g, ' ohms');
  s = s.replace(/(\d+)\s*×\s*(\d+)/g, '$1 by $2');
  s = s.replace(/(\d+)\s*kHz\b/gi, '$1 kilohertz');
  s = s.replace(/(\d+)\s*Hz\b/gi, '$1 hertz');
  s = s.replace(/(\d+)\s*ms\b/gi, '$1 milliseconds');
  s = s.replace(/~(?=\d)/g, 'about ');
  s = s.replace(/\be\.g\.,?\s*/gi, 'for example, ');
  s = s.replace(/\bi\.e\.,?\s*/gi, 'that is, ');
  s = s.replace(/\bvs\.\s*/gi, 'versus ');
  s = s.replace(/\bw\/\s*/gi, 'with ');
  s = s.replace(/\bSec\b/g, 'second');

  s = s.replace(/\s+([,.;:!?])/g, '$1');
  s = s.replace(/\bPk\b/g, 'Peak');
  s = s.replace(/\bSEL\b/g, 'Select');
  s = s.replace(/\bSel\b/g, 'Select');
  s = s.replace(/\s*\.\s*\./g, '.');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function toWords(str) {
  return String(str ?? '')
    .replace(/['’‘]/g, '')
    .toLowerCase()
    .match(/[a-z0-9]+/g) || [];
}

function normalizeToken(raw, prevRaw, nextRaw) {
  let speech = normalizeForSpeech(raw);

  // Handle cross-token patterns from normalizeForSpeech when split on whitespace
  if (/^[Cc]h\.?$/.test(raw) && nextRaw && /^\d/.test(nextRaw)) {
    speech = 'channel';
  } else if (/^MG$/.test(raw) && nextRaw && /^\d\b/.test(nextRaw)) {
    speech = 'Mute Group';
  } else if (/^SK$/.test(raw) && nextRaw && /^\d\b/.test(nextRaw)) {
    speech = 'SoftKey';
  } else if (raw === '+48' && nextRaw && /^V\b/.test(nextRaw)) {
    speech = 'plus 48';
  } else if (/^V\b/.test(raw) && prevRaw === '+48') {
    speech = 'volts';
  } else if (/^×$/.test(raw) && prevRaw && /\d$/.test(prevRaw) && nextRaw && /^\d/.test(nextRaw)) {
    speech = 'by';
  } else if (/^kHz[.,;:!?)]*$/i.test(raw) && prevRaw && /\d$/.test(prevRaw)) {
    speech = 'kilohertz';
  } else if (/^Hz[.,;:!?)]*$/i.test(raw) && prevRaw && /\d$/.test(prevRaw)) {
    speech = 'hertz';
  } else if (/^ms[.,;:!?)]*$/i.test(raw) && prevRaw && /\d$/.test(prevRaw)) {
    speech = 'milliseconds';
  } else if (raw === '/' && nextRaw && /^\p{L}/u.test(nextRaw)) {
    speech = 'or';
  } else if (/^A$/.test(raw) && nextRaw === '/' && prevRaw !== undefined) {
    speech = 'A';
  }

  return toWords(speech);
}

function makeBlock(id, text, prefixSpeech) {
  const str = String(text ?? '');
  const rawTokens = str.match(/\S+/g) || [];
  if (rawTokens.length === 0) return null;

  const tokens = rawTokens.map((raw, idx) => ({
    raw,
    matchTokens: normalizeToken(raw, rawTokens[idx - 1], rawTokens[idx + 1]),
  }));

  const block = { id, text: str, tokens };
  if (prefixSpeech !== undefined) {
    block.prefixSpeech = prefixSpeech;
  }
  return block;
}

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

const { SQ5_LESSONS } = await server.ssrLoadModule('/src/data/sq5Lessons.ts');
const { MIXING_STATION_LESSONS } = await server.ssrLoadModule('/src/data/mixingStationLessons.ts');
const { FUNDAMENTALS_LESSONS } = await server.ssrLoadModule('/src/data/fundamentalsLessons.ts');
await server.close();

const allLessons = [...SQ5_LESSONS, ...MIXING_STATION_LESSONS, ...FUNDAMENTALS_LESSONS];
const payload = allLessons.map((lesson) => {
  const blocks = [];
  const push = (id, text, prefixSpeech) => {
    const b = makeBlock(id, text, prefixSpeech);
    if (b) blocks.push(b);
  };

  push('title', lesson.title);
  push('subtitle', lesson.subtitle);
  if (lesson.summaryCard) {
    push('summary-title', lesson.summaryCard.title);
    lesson.summaryCard.points.forEach((pt, i) => {
      push(`summary-pt-${i}`, pt);
    });
  }

  lesson.sections.forEach((section, sIdx) => {
    push(`s${sIdx}-heading`, section.heading);
    push(`s${sIdx}-body`, section.body);
    if (section.bulletPoints?.length) {
      section.bulletPoints.forEach((bp, bIdx) => {
        push(`s${sIdx}-bp-${bIdx}`, bp);
      });
    }
    if (section.steps?.length) {
      section.steps.forEach((step, stepIdx) => {
        push(`s${sIdx}-step-${stepIdx}-title`, step.title, `Step ${stepIdx + 1}`);
        push(`s${sIdx}-step-${stepIdx}-detail`, step.detail);
      });
    }
    if (section.sq5Tip) {
      push(`s${sIdx}-sq5Tip`, section.sq5Tip, 'SQ five tip');
    }
    if (section.sundayNote) {
      push(`s${sIdx}-sundayNote`, section.sundayNote, 'Sunday note');
    }
    if (section.commonMistake) {
      push(`s${sIdx}-commonMistake`, section.commonMistake, 'Common mistake to avoid');
    }
  });

  return {
    id: lesson.id,
    track: lesson.track,
    order: lesson.order,
    title: lesson.title,
    blocks,
  };
});

const outPath = join(OUT_DIR, 'display-blocks.json');
writeFileSync(outPath, JSON.stringify(payload, null, 2));

const totalBlocks = payload.reduce((sum, l) => sum + l.blocks.length, 0);
const totalTokens = payload.reduce(
  (sum, l) => sum + l.blocks.reduce((s, b) => s + b.tokens.length, 0),
  0,
);
console.log(
  `Exported ${payload.length} lessons (${totalBlocks} blocks, ${totalTokens} display tokens) to ${outPath}`,
);
