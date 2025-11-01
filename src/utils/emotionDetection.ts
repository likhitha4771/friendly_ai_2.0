const emotionKeywords = {
  happy: [
    'happy', 'joy', 'excited', 'great', 'wonderful', 'amazing', 'awesome',
    'fantastic', 'love', 'enjoy', 'glad', 'pleased', 'delighted', 'cheerful',
    'yay', 'haha', 'lol', 'smile', 'laugh', 'fun'
  ],
  sad: [
    'sad', 'unhappy', 'depressed', 'down', 'upset', 'hurt', 'crying', 'tears',
    'miserable', 'lonely', 'heartbroken', 'disappointed', 'sorry', 'miss'
  ],
  angry: [
    'angry', 'mad', 'furious', 'annoyed', 'irritated', 'frustrated', 'hate',
    'rage', 'outraged', 'pissed'
  ],
  anxious: [
    'anxious', 'worried', 'nervous', 'stress', 'scared', 'afraid', 'fear',
    'panic', 'concerned', 'uneasy', 'tense'
  ],
  excited: [
    'excited', 'thrilled', 'pumped', 'energetic', 'enthusiastic', 'eager',
    'can\'t wait', 'looking forward', 'hyped'
  ],
  calm: [
    'calm', 'peaceful', 'relaxed', 'serene', 'tranquil', 'content', 'chill',
    'comfortable', 'at ease'
  ],
  curious: [
    'wonder', 'curious', 'interesting', 'how', 'why', 'what', 'tell me',
    'explain', 'question'
  ]
};

// Emoji cues per emotion to improve detection
const emotionEmojis: Record<string, RegExp> = {
  happy: /[😀😃😄😁😆😊🙂😍🤗😺✨🎉🥳👍👏]/u,
  sad: /[😞😔😢😭☹️🙁💔]/u,
  angry: /[😠😡🤬💢]/u,
  anxious: /[😰😱😨😟]/u,
  excited: /[🤩🥳🎊🎉🔥]/u,
  calm: /[😌🧘‍♀️🧘‍♂️🌿]/u,
  curious: /[🤔❓❔]/u,
};

export const detectEmotion = (text: string): string => {
  const lowerText = text.toLowerCase();
  const emotionScores: Record<string, number> = {};

  for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
    let score = 0;
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        score += 1;
      }
    }
    // Emoji bonus
    const emojiRegex = emotionEmojis[emotion as keyof typeof emotionEmojis];
    if (emojiRegex && emojiRegex.test(text)) {
      score += 2;
    }
    emotionScores[emotion] = score;
  }

  const maxScore = Math.max(...Object.values(emotionScores));

  if (maxScore === 0) {
    return 'neutral';
  }

  const detectedEmotion = Object.entries(emotionScores).find(
    ([, score]) => score === maxScore
  )?.[0];

  return detectedEmotion || 'neutral';
};

export const getEmotionIntensity = (text: string): number => {
  const exclamationCount = (text.match(/!/g) || []).length;
  const questionCount = (text.match(/\?/g) || []).length;
  const capsRatio = (text.match(/[A-Z]/g) || []).length / text.length;

  let intensity = 0.5;

  intensity += Math.min(exclamationCount * 0.1, 0.3);
  intensity += Math.min(questionCount * 0.05, 0.1);
  intensity += Math.min(capsRatio * 0.5, 0.2);

  // Emoji presence boosts intensity slightly
  const anyEmoji = /[\p{Emoji_Presentation}\p{Emoji}\uFE0F]/u;
  if (anyEmoji.test(text)) intensity += 0.1;

  return Math.min(intensity, 1.0);
};
