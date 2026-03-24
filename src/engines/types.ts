// Core trait vector used for scoring and archetype matching
export interface TraitVector {
  readonly risk: number;
  readonly control: number;
  readonly emotion: number;
  readonly speed: number;
  readonly structure: number;
}

// All valid archetype identifiers
export type ArchetypeId =
  | 'silent-strategist'
  | 'chaos-architect'
  | 'emotional-operator'
  | 'precision-builder'
  | 'risk-engine'
  | 'control-architect';

// Full archetype definition including metadata and reference vector
export interface Archetype {
  readonly id: ArchetypeId;
  readonly name: string;
  readonly emoji: string;
  readonly color: string;
  readonly lightTint: string;
  readonly coreBelief: string;
  readonly strength: string;
  readonly blindSpot: string;
  readonly fear: string;
  readonly contradiction: string;
  readonly tone: string;
  readonly referenceVector: TraitVector;
}

// Tracks the user's current test/quiz state
export interface TestState {
  readonly traitWeights: TraitVector;
  readonly answeredIds: readonly string[];
  readonly currentPhase: 'broad' | 'narrowing' | 'confirmation';
  readonly questionIndex: number;
}

// Describes how a user is best persuaded
export interface PersuasionProfile {
  readonly logic: number;
  readonly emotion: number;
  readonly authority: number;
  readonly challenge: number;
  readonly lossAversion: number;
}

// Tracks whether the user's archetype is shifting
export interface DriftStatus {
  readonly driftScore: number;
  readonly status: 'stable' | 'hybrid' | 'shift';
  readonly emergingArchetype: ArchetypeId | null;
}

// A single message in a conversation
export interface Message {
  readonly id: string;
  readonly role: 'user' | 'archetype';
  readonly content: string;
  readonly archetypeId?: ArchetypeId;
  readonly timestamp: number;
}

// Full persisted user profile
export interface StoredUserProfile {
  readonly primaryArchetype: ArchetypeId;
  readonly secondaryInfluence: ArchetypeId | null;
  readonly traitVector: TraitVector;
  readonly persuasionProfile: PersuasionProfile;
  readonly driftScore: number;
  readonly driftStatus: 'stable' | 'hybrid' | 'shift';
  readonly emergingArchetype: ArchetypeId | null;
  readonly originalTraitVector: TraitVector;
  readonly conversationHistory: readonly Message[];
  readonly lastScenario: string | null;
  readonly sessionCount: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

// Configuration passed to the AI provider for response generation
export interface AIProviderConfig {
  readonly archetype: ArchetypeId;
  readonly userInput: string;
  readonly traitVector: TraitVector;
  readonly persuasionProfile: PersuasionProfile;
  readonly driftSignal: DriftStatus;
  readonly conversationHistory: readonly Message[];
}

// A single quiz question with branching answer weights
export interface Question {
  readonly id: string;
  readonly scenario: string;
  readonly tags: readonly (keyof TraitVector)[];
  readonly answers: readonly {
    readonly text: string;
    readonly weights: Partial<TraitVector>;
  }[];
}
