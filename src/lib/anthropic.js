import { t } from './i18n';
import { buildSummaryPrompt } from './memoryDigest';

const anthropicApiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
const anthropicModel = import.meta.env.VITE_ANTHROPIC_MODEL || 'claude-3-5-haiku-20241022';

export async function summarizeMemoriesWithAnthropic(memories, lang = 'en') {
  if (!anthropicApiKey) {
    throw new Error('Missing VITE_ANTHROPIC_API_KEY — cannot generate full moon review.');
  }

  const strings = t[lang];

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': anthropicApiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: anthropicModel,
      max_tokens: 800,
      temperature: 0.7,
      system: strings.aiSystem,
      messages: [
        {
          role: 'user',
          content: buildSummaryPrompt(memories, lang),
        },
      ],
    }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Anthropic API request failed: ${response.status} ${message}`);
  }

  const data = await response.json();
  return data.content?.map((part) => part.text).filter(Boolean).join('\n\n') || '';
}
