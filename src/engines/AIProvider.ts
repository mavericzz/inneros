import type { AIProviderConfig } from './types';

export interface AIProvider {
  generateResponse(config: AIProviderConfig): Promise<string>;
}
