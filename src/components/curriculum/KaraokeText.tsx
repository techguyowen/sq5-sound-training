import { memo, useMemo, type MouseEvent, type ReactNode } from 'react';
import type { Lesson } from '../../types/domain';

export interface LessonTimingData {
  lessonId: string;
  version: 1;
  durationSec: number;
  blocks: Record<string, [number, number][]>;
}

export interface FlatWordRef {
  blockId: string;
  wordIndex: number;
  startSec: number;
  endSec: number;
}

export interface ActiveWord {
  blockId: string;
  wordIndex: number;
  startSec: number;
  endSec: number;
}

export type TextSegment =
  | {
      kind: 'word';
      wordIndex: number;
      start: number;
      end: number;
      text: string;
    }
  | {
      kind: 'whitespace';
      start: number;
      end: number;
      text: string;
    };

export interface WordContextMenuPayload {
  startSec: number;
  word: string;
  blockText: string;
}

export interface KaraokeGlossaryTerm {
  id: string;
  term: string;
}

interface GlossaryRange<T extends KaraokeGlossaryTerm> {
  start: number;
  end: number;
  def: T;
}

export interface KaraokeTextProps<T extends KaraokeGlossaryTerm = KaraokeGlossaryTerm> {
  text: string;
  wordTimings?: readonly [number, number][];
  activeWordIndex: number | null;
  onWordContextMenu?: (e: MouseEvent<HTMLElement>, payload: WordContextMenuPayload) => void;
  glossaryRegex?: RegExp;
  matchRuleForToken?: (token: string) => T | null;
  seenGlossary?: ReadonlySet<string>;
  onOpenTerm?: (e: MouseEvent<HTMLButtonElement>, def: T) => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function parseLessonTimingData(value: unknown): LessonTimingData | null {
  if (!isRecord(value)) return null;
  const { lessonId, version, durationSec, blocks } = value;
  if (typeof lessonId !== 'string' || lessonId.trim().length === 0) return null;
  if (version !== 1) return null;
  if (typeof durationSec !== 'number' || !Number.isFinite(durationSec) || durationSec < 0) {
    return null;
  }
  if (!isRecord(blocks)) return null;

  const parsedBlocks: Record<string, [number, number][]> = {};
  for (const [blockId, rawEntries] of Object.entries(blocks)) {
    if (!Array.isArray(rawEntries)) return null;
    const tuples: [number, number][] = [];
    for (const pair of rawEntries) {
      if (!Array.isArray(pair) || pair.length !== 2) return null;
      const startSec: unknown = pair[0];
      const endSec: unknown = pair[1];
      if (
        typeof startSec !== 'number' ||
        typeof endSec !== 'number' ||
        !Number.isFinite(startSec) ||
        !Number.isFinite(endSec) ||
        startSec < 0 ||
        endSec < startSec
      ) {
        return null;
      }
      tuples.push([startSec, endSec]);
    }
    parsedBlocks[blockId] = tuples;
  }

  return {
    lessonId,
    version: 1,
    durationSec,
    blocks: parsedBlocks,
  };
}

export function buildNarrationBlockOrder(lesson: Lesson): string[] {
  const order: string[] = ['title', 'subtitle'];
  if (lesson.summaryCard) {
    order.push('summary-title');
    lesson.summaryCard.points.forEach((_, idx) => {
      order.push(`summary-pt-${idx}`);
    });
  }
  lesson.sections.forEach((section, sIdx) => {
    order.push(`s${sIdx}-heading`, `s${sIdx}-body`);
    if (section.bulletPoints) {
      section.bulletPoints.forEach((_, bIdx) => {
        order.push(`s${sIdx}-bp-${bIdx}`);
      });
    }
    if (section.steps) {
      section.steps.forEach((_, stepIdx) => {
        order.push(`s${sIdx}-step-${stepIdx}-title`, `s${sIdx}-step-${stepIdx}-detail`);
      });
    }
    if (section.sq5Tip) {
      order.push(`s${sIdx}-sq5Tip`);
    }
    if (section.sundayNote) {
      order.push(`s${sIdx}-sundayNote`);
    }
    if (section.commonMistake) {
      order.push(`s${sIdx}-commonMistake`);
    }
  });
  return order;
}

export function flattenLessonTimings(
  timings: LessonTimingData,
  blockOrder: readonly string[],
): FlatWordRef[] {
  const flat: FlatWordRef[] = [];
  for (const blockId of blockOrder) {
    if (!Object.hasOwn(timings.blocks, blockId)) continue;
    const entries = timings.blocks[blockId];
    for (let wordIndex = 0; wordIndex < entries.length; wordIndex++) {
      const [startSec, endSec] = entries[wordIndex];
      flat.push({ blockId, wordIndex, startSec, endSec });
    }
  }
  return flat;
}

const PRE_ROLL_SEC = 0.1;
const BREATH_TAIL_SEC = 0.15;
const MAX_BRIDGE_GAP_SEC = 0.8;

export function findActiveWord(
  flatWords: readonly FlatWordRef[],
  currentTime: number,
): ActiveWord | null {
  if (flatWords.length === 0 || !Number.isFinite(currentTime)) return null;

  const first = flatWords[0];
  if (currentTime < first.startSec - PRE_ROLL_SEC) return null;
  if (currentTime < first.startSec) {
    return {
      blockId: first.blockId,
      wordIndex: first.wordIndex,
      startSec: first.startSec,
      endSec: first.endSec,
    };
  }

  let lo = 0;
  let hi = flatWords.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (flatWords[mid].startSec <= currentTime) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }

  const candidate = flatWords[lo];
  if (currentTime <= candidate.endSec) {
    return {
      blockId: candidate.blockId,
      wordIndex: candidate.wordIndex,
      startSec: candidate.startSec,
      endSec: candidate.endSec,
    };
  }

  const next = flatWords[lo + 1];
  const shouldBridge = next !== undefined && next.startSec - candidate.endSec < MAX_BRIDGE_GAP_SEC;
  if (shouldBridge || currentTime <= candidate.endSec + BREATH_TAIL_SEC) {
    return {
      blockId: candidate.blockId,
      wordIndex: candidate.wordIndex,
      startSec: candidate.startSec,
      endSec: candidate.endSec,
    };
  }

  return null;
}

export function tokenizeTextWithOffsets(text: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const re = /\S+/g;
  let lastIndex = 0;
  let wordIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        kind: 'whitespace',
        start: lastIndex,
        end: match.index,
        text: text.slice(lastIndex, match.index),
      });
    }
    const tokenText = match[0];
    const end = match.index + tokenText.length;
    segments.push({
      kind: 'word',
      wordIndex,
      start: match.index,
      end,
      text: tokenText,
    });
    wordIndex += 1;
    lastIndex = end;
  }
  if (lastIndex < text.length) {
    segments.push({
      kind: 'whitespace',
      start: lastIndex,
      end: text.length,
      text: text.slice(lastIndex),
    });
  }
  return segments;
}

function hasValidTiming(timing: readonly [number, number] | undefined): timing is [number, number] {
  return (
    timing !== undefined &&
    Number.isFinite(timing[0]) &&
    Number.isFinite(timing[1]) &&
    timing[0] >= 0 &&
    timing[1] >= timing[0]
  );
}

function KaraokeTextInner<T extends KaraokeGlossaryTerm>({
  text,
  wordTimings,
  activeWordIndex,
  onWordContextMenu,
  glossaryRegex,
  matchRuleForToken,
  seenGlossary,
  onOpenTerm,
}: KaraokeTextProps<T>): ReactNode {
  const segments = useMemo(() => tokenizeTextWithOffsets(text), [text]);

  const glossaryRanges = useMemo<GlossaryRange<T>[]>(() => {
    if (!glossaryRegex || !matchRuleForToken) return [];
    const seen = new Set(seenGlossary);
    const re = new RegExp(glossaryRegex.source, 'gi');
    const ranges: GlossaryRange<T>[] = [];
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      const token = match[1];
      if (!token) continue;
      const def = matchRuleForToken(token);
      if (!def || seen.has(def.id)) continue;
      seen.add(def.id);
      ranges.push({
        start: match.index,
        end: match.index + token.length,
        def,
      });
    }
    return ranges;
  }, [text, glossaryRegex, matchRuleForToken, seenGlossary]);

  if (!wordTimings && glossaryRanges.length === 0) {
    return text;
  }

  const renderSlice = (
    seg: TextSegment,
    sliceStart: number,
    sliceEnd: number,
    isPrimarySlice: boolean,
    key: string,
  ): ReactNode => {
    const sliceText = text.slice(sliceStart, sliceEnd);
    if (seg.kind === 'whitespace') {
      return sliceText;
    }

    const timing = wordTimings?.[seg.wordIndex];
    if (!hasValidTiming(timing) || !isPrimarySlice) {
      return sliceText;
    }

    const isActive = activeWordIndex === seg.wordIndex;
    const startSec = timing[0];
    return (
      <span
        key={key}
        data-audio-start={startSec}
        data-karaoke-active={isActive ? 'true' : undefined}
        className={
          isActive
            ? 'karaoke-word-active bg-[var(--accent-cyan)]/25 text-[var(--text-primary)] rounded-[3px] ring-1 ring-[var(--accent-cyan)]/45'
            : 'hover:bg-[var(--accent-cyan)]/10 rounded-[2px]'
        }
        onContextMenu={
          onWordContextMenu
            ? (e) => {
                if (e.shiftKey) return;
                e.preventDefault();
                onWordContextMenu(e, {
                  startSec,
                  word: seg.text,
                  blockText: text,
                });
              }
            : undefined
        }
      >
        {sliceText}
      </span>
    );
  };

  const nodes: ReactNode[] = [];
  let rangeIdx = 0;
  let buttonChildren: ReactNode[] | null = null;
  let currentRange: GlossaryRange<T> | null = null;
  const emittedPrimary = new Set<number>();

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    let cursor = seg.start;

    while (cursor < seg.end) {
      if (currentRange === null) {
        while (rangeIdx < glossaryRanges.length && glossaryRanges[rangeIdx].end <= cursor) {
          rangeIdx += 1;
        }
        const nextRange = glossaryRanges[rangeIdx];
        if (nextRange && nextRange.start < seg.end) {
          if (cursor < nextRange.start) {
            nodes.push(renderSlice(seg, cursor, nextRange.start, false, `p-${i}-${cursor}`));
            cursor = nextRange.start;
          }
          currentRange = nextRange;
          buttonChildren = [];
          continue;
        }
        const isPrimary = seg.kind === 'word' && !emittedPrimary.has(seg.wordIndex);
        if (isPrimary) emittedPrimary.add(seg.wordIndex);
        nodes.push(renderSlice(seg, cursor, seg.end, isPrimary, `p-${i}-${cursor}`));
        cursor = seg.end;
      } else {
        const sliceEnd = Math.min(seg.end, currentRange.end);
        const isPrimary = seg.kind === 'word' && !emittedPrimary.has(seg.wordIndex);
        if (isPrimary) emittedPrimary.add(seg.wordIndex);
        buttonChildren!.push(renderSlice(seg, cursor, sliceEnd, isPrimary, `g-${i}-${cursor}`));
        cursor = sliceEnd;
        if (cursor >= currentRange.end) {
          const range = currentRange;
          nodes.push(
            <button
              key={`${range.def.id}-${range.start}`}
              type="button"
              onClick={(e) => onOpenTerm?.(e, range.def)}
              className="inline text-[var(--text-primary)] underline decoration-dotted decoration-[var(--accent-cyan)]/80 underline-offset-4 hover:text-[var(--accent-cyan)] cursor-help transition-colors"
              title={`Click to define ${range.def.term}`}
            >
              {buttonChildren}
            </button>,
          );
          currentRange = null;
          buttonChildren = null;
          rangeIdx += 1;
        }
      }
    }
  }

  return nodes;
}

export const KaraokeText = memo(KaraokeTextInner) as <T extends KaraokeGlossaryTerm>(
  props: KaraokeTextProps<T>,
) => ReactNode;
