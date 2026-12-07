export type RuleCategoryFilter = 'mix' | 'spelling' | 'qualities';

export type RuleKind = 'spelling' | 'qualities';

export interface TaggedNoun {
  word: string;
  color: string;
  altColors?: string[];
  edible: boolean;
  living: boolean;
  liquid: boolean;
  metal: boolean;
  soft: boolean;
  wearable: boolean;
  fitsInPocket: boolean;
  hasWheels: boolean;
  foundInKitchen: boolean;
  foundInNature: boolean;
}

export interface PackingRule {
  id: string;
  title: string;
  /** Shown as one of the 5 choices in the "I Know the Rule!" drawer */
  ruleStatement: string;
  kind: RuleKind;
  /** Gentle category nudge revealed by the Hint button */
  categoryHint: string;
  /** Deeper structural nudge if player asks for multiple hints */
  extraHint: string;
  /** Verified allowed starter/hint examples */
  examples: string[];
  /** Verified disallowed contrast example */
  contrastExample: string;
}

export type EvaluationOutcome =
  | {
      status: 'allowed';
      normalizedWord: string;
      message: string;
    }
  | {
      status: 'rejected';
      normalizedWord: string;
      message: string;
    }
  | {
      status: 'duplicate';
      normalizedWord: string;
      alreadyAllowed: boolean;
      message: string;
    }
  | {
      status: 'unknown' | 'invalid';
      normalizedWord: string;
      message: string;
    };

export interface ActiveTripRound {
  ruleId: string;
  /** Deterministic 5 rule IDs (1 correct + 4 distractors) for Guess the Rule drawer */
  choiceRuleIds: string[];
  eliminatedRuleIds: string[];
  allowedItems: string[];
  rejectedItems: string[];
  hintsUsed: number;
  categoryHintRevealed: boolean;
  extraHintRevealed: boolean;
  solved: boolean;
}

export interface PackingStorageState {
  filter: RuleCategoryFilter;
  solvedRuleIds: string[];
  roundsPlayed: number;
  activeRound: ActiveTripRound;
}
