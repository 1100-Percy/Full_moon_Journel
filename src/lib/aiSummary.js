import { summarizeMemoriesWithAnthropic } from './anthropic';
import { summarizeMemoriesWithDeepSeek } from './deepseek';

const aiProvider = (import.meta.env.VITE_AI_PROVIDER || 'anthropic').toLowerCase();

export async function summarizeMemories(memories, lang = 'en') {
  if (aiProvider === 'deepseek') {
    return summarizeMemoriesWithDeepSeek(memories, lang);
  }

  if (aiProvider === 'anthropic') {
    return summarizeMemoriesWithAnthropic(memories, lang);
  }

  throw new Error(`Unknown AI provider: ${aiProvider}`);
}
