import { describe, expect, it } from 'vitest';
import {
  buildNarrationBlockOrder,
  findActiveWord,
  flattenLessonTimings,
  parseLessonTimingData,
  tokenizeTextWithOffsets,
  type FlatWordRef,
  type LessonTimingData,
} from '../components/curriculum/KaraokeText';
import type { Lesson } from '../types/domain';

function makeSampleLesson(overrides: Partial<Lesson> = {}): Lesson {
  return {
    id: 'sq5-sample',
    track: 'sq5',
    order: 1,
    level: 'Absolute Basics',
    title: 'Sample Lesson Title',
    subtitle: 'Short subtitle here.',
    estimatedMinutes: 5,
    tags: ['sample'],
    summaryCard: {
      title: 'Key Takeaways',
      points: ['Point one', 'Point two'],
    },
    learningObjectives: ['Understand basics'],
    sections: [
      {
        heading: 'First Section',
        body: 'Body paragraph line one.\nBody line two.',
        bulletPoints: ['Bullet A', 'Bullet B'],
        steps: [
          { title: 'Step One', detail: 'Turn on console.' },
          { title: 'Step Two', detail: 'Check meters.' },
        ],
        sq5Tip: 'Hold SEL to inspect.',
        sundayNote: 'Mute before swap.',
        commonMistake: 'Leaving 48V on.',
      },
      {
        heading: 'Minimal Section',
        body: 'Just a body paragraph.',
      },
    ],
    quiz: [],
    ...overrides,
  };
}

describe('parseLessonTimingData', () => {
  it('parses valid timing data including empty blocks and zero-length tuples', () => {
    const raw: LessonTimingData = {
      lessonId: 'sq5-sample',
      version: 1,
      durationSec: 12.5,
      blocks: {
        title: [
          [0, 0.45],
          [0.45, 0.9],
        ],
        subtitle: [[1.2, 1.2]],
        empty: [],
      },
    };
    expect(parseLessonTimingData(raw)).toEqual(raw);

    const zeroDuration = {
      lessonId: 'sq5-empty',
      version: 1,
      durationSec: 0,
      blocks: {},
    };
    expect(parseLessonTimingData(zeroDuration)).toEqual(zeroDuration);
  });

  it('rejects non-objects, wrong versions, and invalid lessonId or durationSec', () => {
    expect(parseLessonTimingData(null)).toBeNull();
    expect(parseLessonTimingData([])).toBeNull();
    expect(parseLessonTimingData('bad')).toBeNull();
    expect(
      parseLessonTimingData({ lessonId: 'a', version: 2, durationSec: 1, blocks: {} }),
    ).toBeNull();
    expect(
      parseLessonTimingData({ lessonId: '   ', version: 1, durationSec: 1, blocks: {} }),
    ).toBeNull();
    expect(
      parseLessonTimingData({ lessonId: 'a', version: 1, durationSec: -0.1, blocks: {} }),
    ).toBeNull();
    expect(
      parseLessonTimingData({ lessonId: 'a', version: 1, durationSec: Number.NaN, blocks: {} }),
    ).toBeNull();
    expect(
      parseLessonTimingData({
        lessonId: 'a',
        version: 1,
        durationSec: Number.POSITIVE_INFINITY,
        blocks: {},
      }),
    ).toBeNull();
    expect(
      parseLessonTimingData({ lessonId: 'a', version: 1, durationSec: 1, blocks: [] }),
    ).toBeNull();
  });

  it('rejects malformed block entries or invalid timestamp tuples', () => {
    const base = { lessonId: 'a', version: 1, durationSec: 10 };
    expect(parseLessonTimingData({ ...base, blocks: { title: 'not-array' } })).toBeNull();
    expect(parseLessonTimingData({ ...base, blocks: { title: [[0]] } })).toBeNull();
    expect(parseLessonTimingData({ ...base, blocks: { title: [[0, 1, 2]] } })).toBeNull();
    expect(parseLessonTimingData({ ...base, blocks: { title: [[-0.5, 1]] } })).toBeNull();
    expect(parseLessonTimingData({ ...base, blocks: { title: [[2, 1]] } })).toBeNull();
    expect(parseLessonTimingData({ ...base, blocks: { title: [['0', 1]] } })).toBeNull();
    expect(parseLessonTimingData({ ...base, blocks: { title: [[0, Number.NaN]] } })).toBeNull();
    expect(
      parseLessonTimingData({ ...base, blocks: { title: [[0, Number.POSITIVE_INFINITY]] } }),
    ).toBeNull();
  });
});

describe('tokenizeTextWithOffsets', () => {
  it('reconstructs raw text exactly including newlines, tabs, and punctuation', () => {
    const text = '  Hello,\n\nworld!\t+48V   (PAFL)  ';
    const segments = tokenizeTextWithOffsets(text);

    expect(segments.map((s) => s.text).join('')).toBe(text);
    const words = segments.filter((s) => s.kind === 'word');
    expect(words.map((w) => [w.wordIndex, w.text, w.start, w.end])).toEqual([
      [0, 'Hello,', 2, 8],
      [1, 'world!', 10, 16],
      [2, '+48V', 17, 21],
      [3, '(PAFL)', 24, 30],
    ]);
    for (const seg of segments) {
      expect(text.slice(seg.start, seg.end)).toBe(seg.text);
    }
  });

  it('handles empty and whitespace-only strings', () => {
    expect(tokenizeTextWithOffsets('')).toEqual([]);
    expect(tokenizeTextWithOffsets(' \n\t ')).toEqual([
      { kind: 'whitespace', start: 0, end: 4, text: ' \n\t ' },
    ]);
  });
});

describe('buildNarrationBlockOrder and flattenLessonTimings', () => {
  it('emits all 12 block ID types in exact narration order', () => {
    const lesson = makeSampleLesson();
    expect(buildNarrationBlockOrder(lesson)).toEqual([
      'title',
      'subtitle',
      'summary-title',
      'summary-pt-0',
      'summary-pt-1',
      's0-heading',
      's0-body',
      's0-bp-0',
      's0-bp-1',
      's0-step-0-title',
      's0-step-0-detail',
      's0-step-1-title',
      's0-step-1-detail',
      's0-sq5Tip',
      's0-sundayNote',
      's0-commonMistake',
      's1-heading',
      's1-body',
    ]);
  });

  it('omits optional summaryCard and section fields when absent', () => {
    const lesson = makeSampleLesson({
      summaryCard: undefined,
      sections: [{ heading: 'Only', body: 'Text.' }],
    });
    expect(buildNarrationBlockOrder(lesson)).toEqual(['title', 'subtitle', 's0-heading', 's0-body']);
  });

  it('flattens only blocks present in blockOrder preserving narration order', () => {
    const timings: LessonTimingData = {
      lessonId: 'sq5-sample',
      version: 1,
      durationSec: 5,
      blocks: {
        extra: [[9, 10]],
        subtitle: [
          [1.0, 1.4],
          [1.5, 1.9],
        ],
        title: [[0.2, 0.7]],
      },
    };
    const flat = flattenLessonTimings(timings, ['title', 'missing', 'subtitle']);
    expect(flat).toEqual([
      { blockId: 'title', wordIndex: 0, startSec: 0.2, endSec: 0.7 },
      { blockId: 'subtitle', wordIndex: 0, startSec: 1.0, endSec: 1.4 },
      { blockId: 'subtitle', wordIndex: 1, startSec: 1.5, endSec: 1.9 },
    ]);
  });
});

describe('findActiveWord', () => {
  const words: FlatWordRef[] = [
    { blockId: 'title', wordIndex: 0, startSec: 0.5, endSec: 0.9 },
    // Brief breath gap: 1.2 - 0.9 = 0.3s (< 0.8s)
    { blockId: 'title', wordIndex: 1, startSec: 1.2, endSec: 1.6 },
    // Long silence gap: 3.0 - 1.6 = 1.4s (>= 0.8s)
    { blockId: 'subtitle', wordIndex: 0, startSec: 3.0, endSec: 3.4 },
    { blockId: 'subtitle', wordIndex: 1, startSec: 3.4, endSec: 3.9 },
  ];

  it('returns null when flatWords is empty or currentTime is non-finite', () => {
    expect(findActiveWord([], 1.0)).toBeNull();
    expect(findActiveWord(words, Number.NaN)).toBeNull();
    expect(findActiveWord(words, Number.POSITIVE_INFINITY)).toBeNull();
  });

  it('returns null before pre-roll window and highlights first word inside 0.1s pre-roll', () => {
    expect(findActiveWord(words, 0.0)).toBeNull();
    expect(findActiveWord(words, 0.39)).toBeNull();
    expect(findActiveWord(words, 0.4)).toEqual(words[0]);
    expect(findActiveWord(words, 0.49)).toEqual(words[0]);
  });

  it('bridges brief breath gaps (< 0.8s) smoothly until next word starts', () => {
    expect(findActiveWord(words, 0.5)).toEqual(words[0]);
    expect(findActiveWord(words, 0.9)).toEqual(words[0]);
    expect(findActiveWord(words, 1.15)).toEqual(words[0]);
    expect(findActiveWord(words, 1.199)).toEqual(words[0]);
    expect(findActiveWord(words, 1.2)).toEqual(words[1]);
  });

  it('keeps word active for 0.15s tail during long silence gaps (>= 0.8s), then clears', () => {
    expect(findActiveWord(words, 1.6)).toEqual(words[1]);
    expect(findActiveWord(words, 1.74)).toEqual(words[1]);
    expect(findActiveWord(words, 1.76)).toBeNull();
    expect(findActiveWord(words, 2.5)).toBeNull();
    expect(findActiveWord(words, 2.99)).toBeNull();
    expect(findActiveWord(words, 3.0)).toEqual(words[2]);
  });

  it('keeps last word active for 0.15s tail and returns null past end', () => {
    expect(findActiveWord(words, 3.4)).toEqual(words[3]);
    expect(findActiveWord(words, 3.9)).toEqual(words[3]);
    expect(findActiveWord(words, 4.05)).toEqual(words[3]);
    expect(findActiveWord(words, 4.06)).toBeNull();
  });

  it('handles large arrays accurately via binary search', () => {
    const many: FlatWordRef[] = Array.from({ length: 500 }, (_, i) => ({
      blockId: `b-${Math.floor(i / 20)}`,
      wordIndex: i % 20,
      startSec: i * 0.5,
      endSec: i * 0.5 + 0.3,
    }));
    expect(findActiveWord(many, 123.1)).toEqual(many[246]);
    expect(findActiveWord(many, 123.45)).toEqual(many[246]);
    expect(findActiveWord(many, 249.8)).toEqual(many[499]);
    expect(findActiveWord(many, 250.2)).toBeNull();
  });
});
