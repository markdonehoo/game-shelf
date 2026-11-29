import scenariosJson from './data/scenarios.json';
import type {
  CrossroadsNode,
  HistoryNote,
  HistoryScenario,
  ScenarioRun,
  ScenarioRunSnapshot,
} from './types';

export const ALL_SCENARIOS: readonly HistoryScenario[] =
  scenariosJson as unknown as HistoryScenario[];

export function getScenarioById(id: string): HistoryScenario | undefined {
  return ALL_SCENARIOS.find((s) => s.id === id);
}

function mergeUnique(base: readonly string[], additions?: readonly string[]): string[] {
  if (!additions || additions.length === 0) return [...base];
  const next = [...base];
  for (const item of additions) {
    if (!next.includes(item)) next.push(item);
  }
  return next;
}

function mergeUniqueNotes(
  base: readonly HistoryNote[],
  addition?: HistoryNote
): HistoryNote[] {
  if (!addition) return [...base];
  if (base.some((n) => n.title === addition.title)) return [...base];
  return [...base, addition];
}

export function createFreshScenarioRun(scenario: HistoryScenario): ScenarioRun {
  const startNode = scenario.nodes[scenario.startNodeId];
  return {
    scenarioId: scenario.id,
    nodeId: startNode.id,
    peopleMet: mergeUnique([], startNode.journal?.people),
    placesVisited: mergeUnique([], startNode.journal?.places),
    unlockedNotes: mergeUniqueNotes([], startNode.historyNote),
    stepCount: 1,
    history: [],
  };
}

export function getScenarioNode(
  scenario: HistoryScenario,
  nodeId: string
): CrossroadsNode {
  return scenario.nodes[nodeId] ?? scenario.nodes[scenario.startNodeId];
}

export function advanceScenarioRun(
  scenario: HistoryScenario,
  run: ScenarioRun,
  nextNodeId: string
): { nextRun: ScenarioRun; unlockedEndingId: string | null } {
  const snapshot: ScenarioRunSnapshot = {
    nodeId: run.nodeId,
    peopleMet: [...run.peopleMet],
    placesVisited: [...run.placesVisited],
    unlockedNotes: [...run.unlockedNotes],
    stepCount: run.stepCount,
  };

  const nextNode = getScenarioNode(scenario, nextNodeId);
  const nextRun: ScenarioRun = {
    scenarioId: scenario.id,
    nodeId: nextNode.id,
    peopleMet: mergeUnique(run.peopleMet, nextNode.journal?.people),
    placesVisited: mergeUnique(run.placesVisited, nextNode.journal?.places),
    unlockedNotes: mergeUniqueNotes(run.unlockedNotes, nextNode.historyNote),
    stepCount: run.stepCount + 1,
    history: [...run.history, snapshot],
  };

  return {
    nextRun,
    unlockedEndingId: nextNode.endingId ?? null,
  };
}

export function stepBackScenarioRun(run: ScenarioRun): ScenarioRun {
  if (run.history.length === 0) return run;
  const previous = run.history[run.history.length - 1];
  return {
    scenarioId: run.scenarioId,
    ...previous,
    history: run.history.slice(0, -1),
  };
}
