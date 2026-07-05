import { t } from './i18n';

export const buildMemoryDigest = (memories, lang = 'en') => {
  const strings = t[lang];
  return memories
    .map((memory, index) => {
      const date = new Date(memory.created_at).toLocaleDateString(strings.dateLocale);
      const text = memory.content?.trim() || strings.captionFallback;
      const photo = memory.image_url ? strings.photoLabel : strings.noPhotoLabel;
      return `${index + 1}. ${date} | ${photo} | ${text}`;
    })
    .join('\n');
};

export const buildSummaryPrompt = (memories, lang = 'en') => {
  const strings = t[lang];
  return strings.aiPromptIntro(memories.length) + buildMemoryDigest(memories, lang);
};
