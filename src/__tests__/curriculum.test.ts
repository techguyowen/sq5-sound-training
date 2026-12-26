import { describe, expect, it } from 'vitest';
import {
  GLOSSARY_ENTRIES,
  MENTOR_HUDDLE_CARDS,
  SITUATIONAL_FLASHCARDS,
  TRANSLATOR_ENTRIES,
} from '../data/boothTools';
import { FUNDAMENTALS_LESSONS } from '../data/fundamentalsLessons';
import { MIXING_STATION_LESSONS } from '../data/mixingStationLessons';
import { SIMULATOR_MISSIONS } from '../data/missions';
import { CRISIS_SCENARIOS } from '../data/scenarios';
import { SQ5_LESSONS } from '../data/sq5Lessons';
import type {
  DiagramKind,
  GlossaryCategory,
  InlineVisualKind,
  Lesson,
  LessonAudioDemoId,
  LessonLevel,
  SimulatorGuideTarget,
  TrackId,
} from '../types/domain';

const VALID_LEVELS: ReadonlySet<LessonLevel> = new Set([
  'Absolute Basics',
  'Foundations',
  'Core Operator',
  'Technical Deep Dive',
]);

const VALID_DIAGRAM_KINDS: ReadonlySet<DiagramKind> = new Set([
  'signal-flow',
  'eq-bands',
  'sq5-eq-screen',
  'compressor',
  'sq5-panels',
  'cables-plugs',
  'sends-on-faders',
  'audio-ear-lab',
  'polar-patterns',
  'troubleshooting-tree',
  'slink-topology',
  'bus-dca-map',
  'scene-protection',
  'amm-gain-sharing',
  'db-meter-ruler',
  'time-alignment',
  'soundcheck-timeline',
  'broadcast-chain',
  'vsc-switch',
  'layer-strip-map',
  'workflow-speed',
  'fx-rack-budget',
  'channel-strip-anatomy',
  'panic-reset-flow',
  'power-commission-flow',
  'platform-translator-map',
  'sermon-media-handoff',
  'gain-stage-ladder',
  'ms-tablet-layout',
  'ms-layer-editor',
  'ms-dca-idca-map',
  'ms-channel-view',
  'ms-sq5-connect',
]);

const VALID_INLINE_VISUALS: ReadonlySet<InlineVisualKind> = new Set([
  'talkback-routing',
  'aux-fed-subs',
  'broadcast-loudness',
  'sq-drive-vs-usbb',
]);

const VALID_AUDIO_DEMOS: ReadonlySet<LessonAudioDemoId> = new Set([
  'hpf-rumble',
  'vocal-mud',
  'compression-even',
  'gate-chopping',
  'polarity-cancel',
  'feedback-notch',
  'reverb-predelay',
  'clipping-headroom',
  'ground-hum',
  'de-esser-sibilance',
]);

const VALID_GUIDE_TARGETS: ReadonlySet<SimulatorGuideTarget> = new Set([
  'mix-lr',
  'mix-aux1',
  'mix-aux2',
  'mix-aux3',
  'mix-fx1',
  'layer-bar',
  'screen-tabs',
  'channel-strip',
  'strip-gain',
  'strip-pad',
  'strip-48v',
  'strip-polarity',
  'strip-hpf',
  'strip-comp',
  'strip-peq',
  'fader-mute',
  'fader-sel',
  'fader-pafl',
  'fader-slider',
  'io-inputs',
  'io-outputs',
  'routing-panel',
  'setup-amm',
  'setup-bus',
  'setup-usb',
  'scenes-safes',
  'scenes-list',
  'fx-panel',
  'meters-panel',
  'softkeys',
  'aux-master',
]);

const VALID_MISSION_IDS = new Set(SIMULATOR_MISSIONS.map((m) => m.id));

function validateLessonSet(lessons: Lesson[], expectedTrack: TrackId) {
  expect(lessons.length).toBeGreaterThan(0);

  const lessonIds = new Set<string>();
  const questionIds = new Set<string>();

  lessons.forEach((lesson, index) => {
    expect(lesson.id.trim().length).toBeGreaterThan(0);
    expect(lessonIds.has(lesson.id)).toBe(false);
    lessonIds.add(lesson.id);

    expect(lesson.track).toBe(expectedTrack);
    expect(lesson.order).toBe(index + 1);
    expect(VALID_LEVELS.has(lesson.level)).toBe(true);
    expect(lesson.title.trim().length).toBeGreaterThan(0);
    expect(lesson.subtitle.trim().length).toBeGreaterThan(0);
    expect(lesson.estimatedMinutes).toBeGreaterThan(0);
    expect(lesson.tags.length).toBeGreaterThan(0);

    expect(lesson.learningObjectives.length).toBeGreaterThan(0);
    for (const objective of lesson.learningObjectives) {
      expect(objective.trim().length).toBeGreaterThan(0);
    }

    if (lesson.relatedMissionId !== undefined) {
      expect(VALID_MISSION_IDS.has(lesson.relatedMissionId)).toBe(true);
    }

    expect(lesson.sections.length).toBeGreaterThan(0);
    for (const section of lesson.sections) {
      expect(section.heading.trim().length).toBeGreaterThan(0);
      expect(section.body.trim().length).toBeGreaterThan(0);
      if (section.inlineVisual !== undefined) {
        expect(VALID_INLINE_VISUALS.has(section.inlineVisual)).toBe(true);
      }
      if (section.audioDemo !== undefined) {
        expect(VALID_AUDIO_DEMOS.has(section.audioDemo)).toBe(true);
      }
    }

    expect(lesson.diagram).toBeDefined();
    expect(VALID_DIAGRAM_KINDS.has(lesson.diagram!)).toBe(true);
    expect(lesson.diagramTip).toBeDefined();
    expect(lesson.diagramTip!.trim().length).toBeGreaterThan(0);

    expect(lesson.quiz.length).toBeGreaterThan(0);
    for (const q of lesson.quiz) {
      expect(q.id.trim().length).toBeGreaterThan(0);
      expect(questionIds.has(q.id)).toBe(false);
      questionIds.add(q.id);

      expect(q.prompt.trim().length).toBeGreaterThan(0);
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(Number.isInteger(q.correctIndex)).toBe(true);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
      expect(q.explanation.trim().length).toBeGreaterThan(0);
    }
  });
}

function assertBalancedCorrectIndices(lessons: Lesson[]) {
  const counts = [0, 0, 0, 0];
  let totalQuestions = 0;

  for (const lesson of lessons) {
    for (const q of lesson.quiz) {
      counts[q.correctIndex] += 1;
      totalQuestions += 1;
    }
  }

  expect(totalQuestions).toBeGreaterThan(0);
  for (let i = 0; i < 4; i += 1) {
    expect(counts[i]).toBeGreaterThan(0);
    expect(counts[i] / totalQuestions).toBeGreaterThanOrEqual(0.2);
  }
}

const TRIMMED = new Set<string>([
  'ms-tablet-tour',
  'ms-edit-layers',
  'ms-dcas-idcas-mutes',
  'ms-channel-view',
  'ms-connect-rescue',
]);
const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

describe('Curriculum data integrity', () => {
  it('validates all SQ5_LESSONS', () => {
    validateLessonSet(SQ5_LESSONS, 'sq5');
  });

  it('validates all MIXING_STATION_LESSONS', () => {
    validateLessonSet(MIXING_STATION_LESSONS, 'mixing-station');
  });

  it('validates all FUNDAMENTALS_LESSONS', () => {
    validateLessonSet(FUNDAMENTALS_LESSONS, 'fundamentals');
  });

  it('keeps trimmed lessons short', () => {
    for (const lesson of [...SQ5_LESSONS, ...MIXING_STATION_LESSONS, ...FUNDAMENTALS_LESSONS]) {
      if (!TRIMMED.has(lesson.id)) continue;
      for (const section of lesson.sections) {
        for (const paragraph of section.body.split(/\n\s*\n/)) {
          expect(wordCount(paragraph)).toBeLessThanOrEqual(50);
        }
      }
    }
  });

  it('opens all tracks with Absolute Basics lessons and validates summaryCard when present', () => {
    for (const lesson of SQ5_LESSONS.slice(0, 4)) {
      expect(lesson.level).toBe('Absolute Basics');
      if (lesson.summaryCard) {
        expect(lesson.summaryCard.title.trim().length).toBeGreaterThan(0);
        expect(lesson.summaryCard.points.length).toBeGreaterThan(0);
      }
    }
    for (const lesson of MIXING_STATION_LESSONS.slice(0, 2)) {
      expect(lesson.level).toBe('Absolute Basics');
      expect(lesson.summaryCard).toBeDefined();
      expect(lesson.summaryCard!.title.trim().length).toBeGreaterThan(0);
      expect(lesson.summaryCard!.points.length).toBeGreaterThan(0);
    }
    for (const lesson of FUNDAMENTALS_LESSONS.slice(0, 4)) {
      expect(lesson.level).toBe('Absolute Basics');
      if (lesson.summaryCard) {
        expect(lesson.summaryCard.title.trim().length).toBeGreaterThan(0);
        expect(lesson.summaryCard.points.length).toBeGreaterThan(0);
      }
    }
  });

  it('has balanced quiz correctIndex distribution (>= 20% for each of 0, 1, 2, 3) across all tracks', () => {
    assertBalancedCorrectIndices(SQ5_LESSONS);
    assertBalancedCorrectIndices(MIXING_STATION_LESSONS);
    assertBalancedCorrectIndices(FUNDAMENTALS_LESSONS);
  });

  it('has globally unique lesson and quiz question IDs and valid relatedMissionIds', () => {
    expect(SIMULATOR_MISSIONS.length).toBeGreaterThan(0);

    const allLessons = [...SQ5_LESSONS, ...MIXING_STATION_LESSONS, ...FUNDAMENTALS_LESSONS];
    expect(allLessons.length).toBeGreaterThan(0);
    const lessonIds = allLessons.map((l) => l.id);
    expect(new Set(lessonIds).size).toBe(lessonIds.length);

    const allQuestionIds = allLessons.flatMap((l) => l.quiz.map((q) => q.id));
    expect(allQuestionIds.length).toBeGreaterThan(0);
    expect(new Set(allQuestionIds).size).toBe(allQuestionIds.length);

    for (const lesson of allLessons) {
      expect(lesson.diagram).toBeDefined();
      expect(VALID_DIAGRAM_KINDS.has(lesson.diagram!)).toBe(true);
      expect(lesson.diagramTip).toBeDefined();
      expect(lesson.diagramTip!.trim().length).toBeGreaterThan(0);
      if (lesson.relatedMissionId !== undefined) {
        expect(VALID_MISSION_IDS.has(lesson.relatedMissionId)).toBe(true);
      }
    }

    const sermonMediaLesson = FUNDAMENTALS_LESSONS.find((l) => l.id === 'fund-zero-sermon-media');
    expect(sermonMediaLesson?.relatedMissionId).toBe('lab-basic-sermon-media');
  });

  it('uses all inlineVisual IDs and audioDemo IDs at least once across the curriculum', () => {
    const allLessons = [...SQ5_LESSONS, ...MIXING_STATION_LESSONS, ...FUNDAMENTALS_LESSONS];
    const usedInlineVisuals = new Set<InlineVisualKind>();
    const usedAudioDemos = new Set<LessonAudioDemoId>();

    for (const lesson of allLessons) {
      for (const section of lesson.sections) {
        if (section.inlineVisual !== undefined) {
          usedInlineVisuals.add(section.inlineVisual);
        }
        if (section.audioDemo !== undefined) {
          usedAudioDemos.add(section.audioDemo);
        }
      }
    }

    for (const visualId of VALID_INLINE_VISUALS) {
      expect(usedInlineVisuals.has(visualId)).toBe(true);
    }
    for (const demoId of VALID_AUDIO_DEMOS) {
      expect(usedAudioDemos.has(demoId)).toBe(true);
    }
  });
});

describe('MENTOR_HUDDLE_CARDS data integrity', () => {
  it('contains huddle and tabletop cards with unique IDs, timed steps, and complete coaching fields', () => {
    expect(MENTOR_HUDDLE_CARDS.length).toBeGreaterThan(0);

    const ids = new Set<string>();
    for (const card of MENTOR_HUDDLE_CARDS) {
      expect(card.id.trim().length).toBeGreaterThan(0);
      expect(ids.has(card.id)).toBe(false);
      ids.add(card.id);

      expect(card.title.trim().length).toBeGreaterThan(0);
      expect(card.durationMinutes).toBeGreaterThan(0);
      expect(['New Volunteer', 'Transitioning Tech', 'Team Tabletop']).toContain(card.audience);
      expect(card.goal.trim().length).toBeGreaterThan(0);

      expect(card.gearNeeded.length).toBeGreaterThan(0);
      for (const item of card.gearNeeded) {
        expect(item.trim().length).toBeGreaterThan(0);
      }

      expect(card.steps.length).toBeGreaterThanOrEqual(4);
      for (const step of card.steps) {
        expect(step.minute.trim().length).toBeGreaterThan(0);
        expect(step.prompt.trim().length).toBeGreaterThan(0);
        expect(step.check.trim().length).toBeGreaterThan(0);
      }

      expect(card.debriefQuestion.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('SITUATIONAL_FLASHCARDS data integrity', () => {
  it('contains unique situational flashcards with complete prompt, answer, and sq5Habit', () => {
    expect(SITUATIONAL_FLASHCARDS.length).toBeGreaterThan(0);
    const ids = new Set<string>();
    for (const card of SITUATIONAL_FLASHCARDS) {
      expect(card.id.trim().length).toBeGreaterThan(0);
      expect(ids.has(card.id)).toBe(false);
      ids.add(card.id);
      expect(card.tag.trim().length).toBeGreaterThan(0);
      expect(card.prompt.trim().length).toBeGreaterThan(0);
      expect(card.answer.trim().length).toBeGreaterThan(0);
      expect(card.sq5Habit.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('SIMULATOR_MISSIONS data integrity', () => {
  it('contains missions with non-empty whyThisLab and steps carrying valid guide metadata', () => {
    expect(SIMULATOR_MISSIONS.length).toBeGreaterThan(0);

    const missionIds = new Set<string>();
    let totalSteps = 0;

    for (const mission of SIMULATOR_MISSIONS) {
      expect(mission.id.trim().length).toBeGreaterThan(0);
      expect(missionIds.has(mission.id)).toBe(false);
      missionIds.add(mission.id);

      expect(mission.title.trim().length).toBeGreaterThan(0);
      expect(mission.brief.trim().length).toBeGreaterThan(0);
      expect(mission.completionNote.trim().length).toBeGreaterThan(0);
      expect(mission.whyThisLab).toBeDefined();
      expect(mission.whyThisLab!.trim().length).toBeGreaterThan(0);

      expect(mission.steps.length).toBeGreaterThan(0);
      const stepIds = new Set<string>();

      for (const step of mission.steps) {
        totalSteps += 1;
        expect(step.id.trim().length).toBeGreaterThan(0);
        expect(stepIds.has(step.id)).toBe(false);
        stepIds.add(step.id);

        expect(step.instruction.trim().length).toBeGreaterThan(0);
        expect(step.hint.trim().length).toBeGreaterThan(0);

        expect(step.guide).toBeDefined();
        expect(VALID_GUIDE_TARGETS.has(step.guide!.target)).toBe(true);
        expect(step.guide!.cueText.trim().length).toBeGreaterThan(0);
        expect(step.guide!.whyText.trim().length).toBeGreaterThan(0);
      }
    }

    expect(totalSteps).toBeGreaterThan(0);
  });
});

describe('GLOSSARY_ENTRIES and TRANSLATOR_ENTRIES data integrity', () => {
  const EXPECTED_CATEGORIES: GlossaryCategory[] = [
    'SQ-5 Buttons & Screen',
    'Audio Basics',
    'Cables & Stage',
    'Mixing & Routing',
  ];

  it('contains glossary entries with unique IDs, non-empty plain-English copy, and all categories', () => {
    expect(GLOSSARY_ENTRIES.length).toBeGreaterThan(0);

    const ids = new Set<string>();
    const seenCategories = new Set<GlossaryCategory>();

    for (const entry of GLOSSARY_ENTRIES) {
      expect(entry.id.trim().length).toBeGreaterThan(0);
      expect(ids.has(entry.id)).toBe(false);
      ids.add(entry.id);

      expect(EXPECTED_CATEGORIES).toContain(entry.category);
      seenCategories.add(entry.category);

      expect(entry.term.trim().length).toBeGreaterThan(0);
      expect(entry.plainEnglish.trim().length).toBeGreaterThan(0);
      expect(entry.sundayExample.trim().length).toBeGreaterThan(0);
    }

    expect(seenCategories.size).toBe(EXPECTED_CATEGORIES.length);
    for (const category of EXPECTED_CATEGORIES) {
      expect(seenCategories.has(category)).toBe(true);
    }
  });

  it('contains translator entries with unique IDs and non-empty fields', () => {
    expect(TRANSLATOR_ENTRIES.length).toBeGreaterThan(0);

    const ids = new Set<string>();
    for (const entry of TRANSLATOR_ENTRIES) {
      expect(entry.id.trim().length).toBeGreaterThan(0);
      expect(ids.has(entry.id)).toBe(false);
      ids.add(entry.id);

      expect(entry.concept.trim().length).toBeGreaterThan(0);
      expect(entry.sq5Term.trim().length).toBeGreaterThan(0);
      expect(entry.siImpactTerm.trim().length).toBeGreaterThan(0);
      expect(entry.x32Term.trim().length).toBeGreaterThan(0);
      expect(entry.quTerm.trim().length).toBeGreaterThan(0);
      expect(entry.analogYamahaTerm.trim().length).toBeGreaterThan(0);
      expect(entry.whyItMatters.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('CRISIS_SCENARIOS graph integrity', () => {
  it('contains scenarios with unique IDs and start-node optimal choices spread across indices 0, 1, and 2', () => {
    expect(CRISIS_SCENARIOS.length).toBeGreaterThan(0);
    const ids = CRISIS_SCENARIOS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);

    const startOptimalIndices = new Set<number>();
    for (const scenario of CRISIS_SCENARIOS) {
      const startChoices = scenario.nodes[scenario.startNodeId]?.choices ?? [];
      const optimalIdx = startChoices.findIndex((c) => c.isOptimal);
      expect(optimalIdx).toBeGreaterThanOrEqual(0);
      startOptimalIndices.add(optimalIdx);
    }

    expect(startOptimalIndices.has(0)).toBe(true);
    expect(startOptimalIndices.has(1)).toBe(true);
    expect(startOptimalIndices.has(2)).toBe(true);
  });

  it.each(CRISIS_SCENARIOS)(
    'scenario "$title" ($id) has valid startNodeId, valid choice targets, reachable outcomes, and no dead-end non-outcome nodes',
    (scenario) => {
      expect(scenario.nodes[scenario.startNodeId]).toBeDefined();

      // Validate every node and every choice reference
      for (const [nodeKey, node] of Object.entries(scenario.nodes)) {
        expect(node.id).toBe(nodeKey);
        expect(node.situation.trim().length).toBeGreaterThan(0);
        expect(node.consoleReadout.length).toBeGreaterThan(0);

        if (node.outcome) {
          expect(node.outcome.summary.trim().length).toBeGreaterThan(0);
          expect(node.outcome.rootCause.trim().length).toBeGreaterThan(0);
          expect(node.outcome.preventionTip.trim().length).toBeGreaterThan(0);
        } else {
          // Non-outcome node must not be a dead end
          expect(node.choices).toBeDefined();
          expect(node.choices!.length).toBeGreaterThan(0);
        }

        if (node.choices) {
          for (const choice of node.choices) {
            expect(choice.id.trim().length).toBeGreaterThan(0);
            expect(choice.label.trim().length).toBeGreaterThan(0);
            expect(choice.feedback.trim().length).toBeGreaterThan(0);
            expect(scenario.nodes[choice.nextNodeId]).toBeDefined();
          }
        }
      }

      // BFS from startNodeId to find all reachable nodes and terminal outcomes
      const visited = new Set<string>();
      const queue: string[] = [scenario.startNodeId];
      const reachableOutcomes: string[] = [];

      while (queue.length > 0) {
        const currentId = queue.shift()!;
        if (visited.has(currentId)) continue;
        visited.add(currentId);

        const node = scenario.nodes[currentId];
        if (node.outcome) {
          reachableOutcomes.push(currentId);
        }
        if (node.choices) {
          for (const choice of node.choices) {
            if (!visited.has(choice.nextNodeId)) {
              queue.push(choice.nextNodeId);
            }
          }
        }
      }

      expect(reachableOutcomes.length).toBeGreaterThan(0);

      // Verify every reachable non-outcome node can reach at least one terminal outcome (no traps/infinite loops)
      const canReachOutcome = (startId: string): boolean => {
        const seen = new Set<string>();
        const stack = [startId];
        while (stack.length > 0) {
          const id = stack.pop()!;
          if (seen.has(id)) continue;
          seen.add(id);
          const n = scenario.nodes[id];
          if (n.outcome) return true;
          for (const c of n.choices ?? []) {
            if (!seen.has(c.nextNodeId)) stack.push(c.nextNodeId);
          }
        }
        return false;
      };

      for (const nodeId of visited) {
        const node = scenario.nodes[nodeId];
        if (!node.outcome) {
          expect(canReachOutcome(nodeId)).toBe(true);
        }
      }

      // Also verify every scenario has at least one reachable Gold and one reachable Needs Review outcome
      const hasGoldOutcome = reachableOutcomes.some(
        (id) => scenario.nodes[id].outcome?.rating === 'Gold',
      );
      const hasNeedsReviewOutcome = reachableOutcomes.some(
        (id) => scenario.nodes[id].outcome?.rating === 'Needs Review',
      );
      expect(hasGoldOutcome).toBe(true);
      expect(hasNeedsReviewOutcome).toBe(true);
    },
  );
});
