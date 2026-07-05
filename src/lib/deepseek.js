import { t } from './i18n';
import { buildSummaryPrompt } from './memoryDigest';

const deepseekApiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
const deepseekModel = import.meta.env.VITE_DEEPSEEK_MODEL || 'deepseek-v4-flash';

export async function summarizeMemoriesWithDeepSeek(memories, lang = 'en') {
  if (!deepseekApiKey) {
    throw new Error('Missing VITE_DEEPSEEK_API_KEY — cannot generate full moon review.');
  }

  const strings = t[lang];

  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${deepseekApiKey}`,
    },
    body: JSON.stringify({
      model: deepseekModel,
      messages: [
        {
          role: 'system',
          content: strings.aiSystem,
        },
        {
          role: 'user',
          content: buildSummaryPrompt(memories, lang),
        },
      ],
      temperature: 0.7,
      max_tokens: 1200,
      thinking: { type: 'disabled' },
      stream: false,
    }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`DeepSeek API request failed: ${response.status} ${message}`);
  }

  const data = await response.json();
  const message = data.choices?.[0]?.message;
  return (message?.content || message?.reasoning_content || '').trim();
}
