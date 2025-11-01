const latinLike = /[A-Za-z]/;
const devanagari = /[\u0900-\u097F]/;
const arabic = /[\u0600-\u06FF]/;
const cyrillic = /[\u0400-\u04FF]/;
const han = /[\u4E00-\u9FFF]/;
const hangul = /[\uAC00-\uD7AF]/;
const tamil = /[\u0B80-\u0BFF]/;
const telugu = /[\u0C00-\u0C7F]/;
const malayalam = /[\u0D00-\u0D7F]/;
const kannada = /[\u0C80-\u0CFF]/;

export const detectLanguageCode = (text: string): string => {
  const t = text || "";
  if (tamil.test(t)) return "ta-IN";
  if (telugu.test(t)) return "te-IN";
  if (malayalam.test(t)) return "ml-IN";
  if (kannada.test(t)) return "kn-IN";
  if (devanagari.test(t)) return "hi-IN";
  if (arabic.test(t)) return "ar-SA";
  if (cyrillic.test(t)) return "ru-RU";
  if (han.test(t)) return "zh-CN";
  if (hangul.test(t)) return "ko-KR";
  if (/\b(hola|gracias|por favor|buen[oa]s)\b/i.test(t)) return "es-ES";
  if (/\b(bonjour|merci|s'il vous plaît)\b/i.test(t)) return "fr-FR";
  if (/\b(guten tag|danke|bitte)\b/i.test(t)) return "de-DE";
  if (/\b(namaste|dhanyavad|shukriya)\b/i.test(t)) return "hi-IN";
  if (/\b(vanakkam|nandri)\b/i.test(t)) return "ta-IN";
  if (/\b(namaskaram|dhanyavadhamulu)\b/i.test(t)) return "te-IN";
  if (/\b(namaskaram|nanni)\b/i.test(t)) return "ml-IN";
  if (latinLike.test(t)) return "en-US";
  return "en-US";
};

export const normalizeTTSLang = (lang: string) => {
  if (!lang) return "en";
  return lang.split("-")[0];
};
