// LLM Provider Router
// Selects between OpenAI (real LLM) and deterministic mock based on environment config
// Falls back to mock if no API key is configured — ensures the demo always works

import { LLMProvider, LLMResponse } from './provider';
import { handleMessage as mockHandleMessage } from './orchestrator';
import { OpenAIProvider } from './openai-provider';

export type { LLMResponse } from './provider';

class MockProvider implements LLMProvider {
  async handleMessage(sessionId: string, userMessage: string): Promise<LLMResponse> {
    return mockHandleMessage(sessionId, userMessage);
  }
}

let cachedProvider: LLMProvider | null = null;

/**
 * Get the configured LLM provider.
 * - LLM_PROVIDER=openai + valid OPENAI_API_KEY → OpenAI function-calling
 * - LLM_PROVIDER=mock or no API key → deterministic mock (always works)
 */
export function getProvider(): LLMProvider {
  if (cachedProvider) return cachedProvider;

  const providerType = process.env.LLM_PROVIDER || 'mock';
  const apiKey = process.env.OPENAI_API_KEY;

  if (providerType === 'openai' && apiKey && apiKey.trim().length > 0) {
    console.log('[LLM] Using OpenAI provider with function calling');
    cachedProvider = new OpenAIProvider();
  } else {
    if (providerType === 'openai' && (!apiKey || apiKey.trim().length === 0)) {
      console.warn('[LLM] LLM_PROVIDER=openai but no OPENAI_API_KEY set — falling back to mock');
    }
    console.log('[LLM] Using deterministic mock provider');
    cachedProvider = new MockProvider();
  }

  return cachedProvider;
}
