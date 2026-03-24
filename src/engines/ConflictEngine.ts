import type { AIProvider } from './AIProvider';
import type { ArchetypeId, TraitVector, PersuasionProfile, DriftStatus, Message } from './types';

export interface ConflictPerspective {
  readonly archetypeId: ArchetypeId;
  readonly response: string;
}

export interface DebatePerspective extends ConflictPerspective {
  readonly critique: string;
}

interface GenerationContext {
  readonly traitVector: TraitVector;
  readonly persuasionProfile: PersuasionProfile;
  readonly driftSignal: DriftStatus;
  readonly conversationHistory: Message[];
}

export async function generatePerspectives(
  provider: AIProvider,
  archetypeIds: ArchetypeId[],
  userInput: string,
  context: GenerationContext
): Promise<ConflictPerspective[]> {
  const responses = await Promise.all(
    archetypeIds.map((archetypeId) =>
      provider.generateResponse({
        archetype: archetypeId,
        userInput,
        traitVector: context.traitVector,
        persuasionProfile: context.persuasionProfile,
        driftSignal: context.driftSignal,
        conversationHistory: context.conversationHistory,
      })
    )
  );

  return archetypeIds.map((archetypeId, index) => ({
    archetypeId,
    response: responses[index],
  }));
}

export async function generateDebate(
  provider: AIProvider,
  perspectives: ConflictPerspective[],
  _userInput: string,
  context: GenerationContext
): Promise<DebatePerspective[]> {
  const critiques = await Promise.all(
    perspectives.map((perspective, index) => {
      const nextIndex = (index + 1) % perspectives.length;
      const targetPerspective = perspectives[nextIndex];
      const critiqueInput = `Respond to this perspective from ${targetPerspective.archetypeId}: "${targetPerspective.response}". Challenge their reasoning.`;

      return provider.generateResponse({
        archetype: perspective.archetypeId,
        userInput: critiqueInput,
        traitVector: context.traitVector,
        persuasionProfile: context.persuasionProfile,
        driftSignal: context.driftSignal,
        conversationHistory: context.conversationHistory,
      });
    })
  );

  return perspectives.map((perspective, index) => ({
    archetypeId: perspective.archetypeId,
    response: perspective.response,
    critique: critiques[index],
  }));
}
