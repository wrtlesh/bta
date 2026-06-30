// LLM Provider interface
// Both mock and OpenAI providers implement this contract

import { CardModel } from '@/core/cards/types';

export interface LLMResponse {
  message: string;
  card?: CardModel;
  stage: string;
}

export interface LLMProvider {
  handleMessage(sessionId: string, userMessage: string): Promise<LLMResponse>;
}
