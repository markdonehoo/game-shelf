import storyJson from './data/story.json';
import type {
  ActiveEstateRun,
  EndingDefinition,
  EstateEndingId,
  EstateFlagKey,
  RunSnapshot,
  StoryChoice,
  StoryDataset,
  StoryNode,
} from './types';

export const ESTATE_STORY: StoryDataset = storyJson as unknown as StoryDataset;

export function createFreshRun(): ActiveEstateRun {
  return {
    nodeId: ESTATE_STORY.startNodeId,
    traits: { wit: 0, charm: 0, curiosity: 0 },
    flags: {},
    journalNotes: [],
    scenesRead: 1,
    history: [],
  };
}

export function getStoryNode(nodeId: string): StoryNode {
  return (
    ESTATE_STORY.nodes[nodeId] ?? ESTATE_STORY.nodes[ESTATE_STORY.startNodeId]
  );
}

export function getEndingById(
  endingId: EstateEndingId
): EndingDefinition | undefined {
  return ESTATE_STORY.endings.find((e) => e.id === endingId);
}

export function getAvailableChoices(
  node: StoryNode,
  flags: Partial<Record<EstateFlagKey, boolean>>
): StoryChoice[] {
  return node.choices.filter(
    (choice) => !choice.requiresFlag || Boolean(flags[choice.requiresFlag])
  );
}

export function applyStoryChoice(
  run: ActiveEstateRun,
  choice: StoryChoice
): { nextRun: ActiveEstateRun; unlockedEndingId: EstateEndingId | null } {
  const snapshot: RunSnapshot = {
    nodeId: run.nodeId,
    traits: { ...run.traits },
    flags: { ...run.flags },
    journalNotes: [...run.journalNotes],
    scenesRead: run.scenesRead,
  };

  const nextTraits = { ...run.traits };
  if (choice.effects?.traits) {
    nextTraits.wit += choice.effects.traits.wit ?? 0;
    nextTraits.charm += choice.effects.traits.charm ?? 0;
    nextTraits.curiosity += choice.effects.traits.curiosity ?? 0;
  }

  const nextFlags = { ...run.flags };
  const nextJournal = [...run.journalNotes];

  if (choice.effects?.flags) {
    for (const [key, val] of Object.entries(choice.effects.flags)) {
      const flagKey = key as EstateFlagKey;
      if (val && !nextFlags[flagKey]) {
        nextFlags[flagKey] = true;
        const meta = ESTATE_STORY.flagsMeta[flagKey];
        if (meta && !nextJournal.includes(meta.memory)) {
          nextJournal.push(meta.memory);
        }
      }
    }
  }

  if (
    choice.effects?.journal &&
    !nextJournal.includes(choice.effects.journal)
  ) {
    nextJournal.push(choice.effects.journal);
  }

  const nextNode = getStoryNode(choice.nextId);
  const nextRun: ActiveEstateRun = {
    nodeId: nextNode.id,
    traits: nextTraits,
    flags: nextFlags,
    journalNotes: nextJournal,
    scenesRead: run.scenesRead + 1,
    history: [...run.history, snapshot],
  };

  return {
    nextRun,
    unlockedEndingId: nextNode.endingId ?? null,
  };
}

export function stepBackRun(run: ActiveEstateRun): ActiveEstateRun {
  if (run.history.length === 0) return run;
  const previous = run.history[run.history.length - 1];
  return {
    ...previous,
    history: run.history.slice(0, -1),
  };
}
