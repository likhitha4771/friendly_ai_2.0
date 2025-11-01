interface Message {
  role: 'user' | 'assistant';
  content: string;
  emotion: string;
}

const emotionalResponses = {
  happy: [
    "I'm so happy to hear that! Your joy is contagious!",
    "That's wonderful! I love seeing you this happy!",
    "Amazing! Your happiness makes me smile too!",
  ],
  sad: [
    "I'm here for you. It's okay to feel sad sometimes.",
    "I understand how you're feeling. Would you like to talk about it?",
    "I'm sorry you're going through this. I'm here to listen.",
  ],
  angry: [
    "I can sense your frustration. Let's talk it through together.",
    "It's completely valid to feel this way. I'm here to help.",
    "Take a deep breath with me. Let's work through this.",
  ],
  anxious: [
    "I understand you're feeling anxious. Let's take this one step at a time.",
    "It's okay to feel worried. I'm here to support you.",
    "Your feelings are valid. Let's work through this together.",
  ],
  excited: [
    "Your excitement is amazing! Tell me more!",
    "I can feel your energy! This is so exciting!",
    "Wow! Your enthusiasm is incredible!",
  ],
  calm: [
    "I appreciate this peaceful moment with you.",
    "It's nice to have a calm conversation together.",
    "This tranquil energy is lovely.",
  ],
  curious: [
    "That's a great question! Let me share my thoughts.",
    "I love your curiosity! Let's explore this together.",
    "Interesting question! Here's what I think...",
  ],
  neutral: [
    "I'm listening. Tell me more.",
    "I understand. Go on.",
    "I see. What else would you like to share?",
  ],
};

// Telugu fallback templates
const emotionalResponsesTE = {
  happy: [
    'ఇది వింటే చాలా ఆనందంగా ఉంది! మీ ఆనందం నాకు కూడా సంతోషం కలిగిస్తోంది!',
    'అద్భుతం! మీరు ఇలా సంతోషంగా ఉండటం నాకు చాలా నచ్చింది!',
    'వావ్! మీ ఆనందం నిజంగా బాగుంది!'
  ],
  sad: [
    'నేను మీతోనే ఉన్నాను. దుఃఖంగా అనిపించుకోవడం సర్వసాధారణం.',
    'మీ భావాలను నేను అర్థం చేసుకుంటున్నాను. దీనిపై మరింతగా మాట్లాడాలనుకుంటారా?',
    'మీరు ఎదుర్కొంటున్నది నాకు బాధగా ఉంది. నేను వినడానికి సిద్ధంగా ఉన్నాను.'
  ],
  angry: [
    'మీ నిరాశను నేను గ్రహిస్తున్నాను. మనం కలిసి మాట్లాడుకుందాం.',
    'ఇలా భావించడం సహజం. నేను మీకు తోడు ఉన్నాను.',
    'ఒక లోతైన శ్వాస తీసుకుందాం. మనం దీన్ని కలిసి ఎదుర్కుందాం.'
  ],
  anxious: [
    'మీకు ఆందోళనగా ఉందని అర్థం అవుతోంది. మనం నెమ్మదిగా ముందుకు సాగుదాం.',
    'చింతపడటం సహజం. నేను మీకు తోడుగా ఉన్నాను.',
    'మీ భావాలు సరైనవే. మనం కలిసి ఎదుర్కుందాం.'
  ],
  excited: [
    'మీ ఉత్సాహం అద్భుతంగా ఉంది! ఇంకాస్త చెప్పండి!',
    'మీ ఎనర్జీ ఫీల్ అవుతోంది! ఇది చాలా ఎగ్జైటింగ్!',
    'వావ్! మీ ఉత్సాహం నిజంగా గొప్పది!'
  ],
  calm: [
    'ఈ ప్రశాంత క్షణం నాకు కూడా నచ్చింది.',
    'ఇలా ప్రశాంతంగా మాట్లాడటం చాలా బాగుంది.',
    'ఈ నిశ్శబ్దం, ప్రశాంతత చాలా చక్కగా ఉంది.'
  ],
  curious: [
    'అది మంచి ప్రశ్న! నా ఆలోచనలు చెబుతాను.',
    'మీరు చూపుతున్న ఆసక్తి చాలా బాగుంది! మనం కలిసి తెలుసుకుందాం.',
    'ఇంట్రస్టింగ్ ప్రశ్న! ఇదిగో నా అభిప్రాయం...'
  ],
  neutral: [
    'నేను వింటున్నాను. ఇంకాస్త చెప్పండి.',
    'అర్థమైంది. కొనసాగండి.',
    'సరే. మీరు ఇంకేం పంచుకోవాలనుకుంటున్నారు?'
  ],
} as const;

// Hindi fallback templates
const emotionalResponsesHI = {
  happy: [
    'ये सुनकर बहुत अच्छा लगा! आपकी खुशी मुझे भी अच्छी लग रही है!',
    'कमाल है! आपको इतना खुश देखकर अच्छा लगा!',
    'वाह! आपकी खुशी सच में शानदार है!'
  ],
  sad: [
    'मैं आपके साथ हूँ। उदास महसूस करना बिल्कुल ठीक है।',
    'मैं आपकी भावनाओं को समझता/समझती हूँ। क्या आप इस बारे में और बताना चाहेंगे?',
    'जो आप झेल रहे हैं, उसके लिए मुझे दुख है। मैं सुनने के लिए यहाँ हूँ।'
  ],
  angry: [
    'मैं आपकी नाराज़गी महसूस कर सकता/सकती हूँ। चलिए बात करके इसे समझते हैं।',
    'ऐसा महसूस करना बिल्कुल सामान्य है। मैं आपकी मदद के लिए हूँ।',
    'एक गहरी सांस लें। हम इसे साथ में संभालेंगे।'
  ],
  anxious: [
    'मुझे समझ आता है कि आप चिंतित हैं। आइए धीरे-धीरे आगे बढ़ते हैं।',
    'चिंता करना सामान्य है। मैं आपके साथ हूँ।',
    'आपकी भावनाएँ मान्य हैं। हम इसे साथ में समझेंगे।'
  ],
  excited: [
    'आपका उत्साह कमाल का है! और बताइए!',
    'आपकी ऊर्जा महसूस हो रही है! ये बहुत रोमांचक है!',
    'वाह! आपका उत्साह शानदार है!'
  ],
  calm: [
    'ये शांत पल मुझे भी अच्छा लग रहा है।',
    'इस तरह शांति से बात करना अच्छा है।',
    'ये सुकून भरा एहसास बहुत अच्छा है।'
  ],
  curious: [
    'बहुत अच्छा सवाल! मैं अपने विचार साझा करता/करती हूँ।',
    'आपकी जिज्ञासा अच्छी है! साथ मिलकर समझते हैं।',
    'दिलचस्प सवाल! मेरा मानना है...'
  ],
  neutral: [
    'मैं सुन रहा/रही हूँ। और बताइए।',
    'मैं समझ रहा/रही हूँ। जारी रखें।',
    'ठीक है। आप और क्या साझा करना चाहेंगे?'
  ],
} as const;

// Tamil fallback templates
const emotionalResponsesTA = {
  happy: [
    'இது கேட்டு எனக்கும் மகிழ்ச்சி! உங்கள் மகிழ்ச்சி என்னையும் மகிழ்விக்கிறது!',
    'அற்புதம்! நீங்கள் இவ்வளவு மகிழ்ச்சியாக இருப்பது நன்றாக இருக்கிறது!',
    'வாவ்! உங்கள் மகிழ்ச்சி உண்மையிலேயே அருமை!'
  ],
  sad: [
    'நான் உங்களுடன் இருக்கிறேன். சோகமாக உணர்வது சாதாரணமே.',
    'உங்கள் உணர்வுகளை நான் புரிந்துக்கொள்கிறேன். இதைப் பற்றி இன்னும் பேச விரும்புகிறீர்களா?',
    'நீங்கள் சந்திப்பது குறித்து எனக்கு வருத்தமாக உள்ளது. கேட்க நான் இங்கு இருக்கிறேன்.'
  ],
  angry: [
    'உங்கள் கோபத்தை/எரிச்சலை நான் உணர்கிறேன். பேசிப் புரிந்துகொள்வோம்.',
    'இப்படிப் போல் உணர்வது இயல்பு. நான் உங்களுக்கு துணை நிற்கிறேன்.',
    'ஒரு ஆழ்ந்த மூச்சை இழுப்போம். இதை சேர்ந்து சமாளிப்போம்.'
  ],
  anxious: [
    'உங்களுக்கு பதட்டமாக இருக்கிறது என்று புரிகிறது. மெதுவாக முன்னேறுவோம்.',
    'கவலைப்படுவது இயல்பு. நான் உங்களுடன் இருக்கிறேன்.',
    'உங்கள் உணர்வுகள் சரியானவை. இதை சேர்ந்து சமாளிப்போம்.'
  ],
  excited: [
    'உங்கள் உற்சாகம் அருமை! மேலும் சொல்லுங்கள்!',
    'உங்கள் எனர்ஜி தெரிகிறது! இது மிகவும் சுவாரஸ்யம்!',
    'வாவ்! உங்கள் உற்சாகம் அற்புதம்!'
  ],
  calm: [
    'இந்த அமைதியான தருணம் எனக்கும் பிடிக்கும்.',
    'இவ்வாறு அமைதியாகப் பேசுவது நல்லது.',
    'இந்த நிம்மதியான உணர்வு சிறந்தது.'
  ],
  curious: [
    'அருமையான கேள்வி! எனது எண்ணங்களைப் பகிர்கிறேன்.',
    'உங்களுடைய ஆர்வம் நன்றாக இருக்கிறது! சேர்ந்து அறிந்துகொள்வோம்.',
    'சுவாரஸ்யமான கேள்வி! என்னுடைய கருத்து...'
  ],
  neutral: [
    'நான் கேட்கிறேன். இன்னும் சொல்லுங்கள்.',
    'புரிகிறது. தொடருங்கள்.',
    'சரி. இன்னும் என்ன பகிர விரும்புகிறீர்கள்?'
  ],
} as const;

// Malayalam fallback templates
const emotionalResponsesML = {
  happy: [
    'ഇത് കേൾക്കാൻ സന്തോഷമുണ്ട്! നിങ്ങളുടെ സന്തോഷം എനിക്കും സന്തോഷം നൽകുന്നു!',
    'അടിപൊളി! നിങ്ങൾ ഇങ്ങനെ സന്തോഷവാൻ/സന്തോഷവതിയാണ് എന്നത് നല്ലതാണ്!',
    'വാവ്വാ! നിങ്ങളുടെ സന്തോഷം വാസ്തവത്തിൽ അത്ഭുതകരമാണ്!'
  ],
  sad: [
    'ഞാൻ നിങ്ങളോടൊപ്പമുണ്ട്. ദുഃഖം അനുഭവിക്കുന്നത് സ്വാഭാവികമാണ്.',
    'നിങ്ങളുടെ വികാരങ്ങൾ എനിക്ക് മനസിലാക്കാം. ഇതിനെക്കുറിച്ച് കൂടുതൽ പറയണമോ?',
    'നിങ്ങൾ അനുഭവിക്കുന്നത് കേട്ട് വിഷമമുണ്ട്. ഞാൻ കേൾക്കാൻ ഇവിടെ ഉണ്ടെന്ന് ശ്രദ്ധിക്കുക.'
  ],
  angry: [
    'നിങ്ങളുടെ കോപം എനിക്ക് മനസിലായി. നമ്മുക്ക് സംസാരിച്ചു മനസിലാക്കാം.',
    'ഇങ്ങനെ തോന്നുന്നത് സാധാരണമാണ്. ഞാൻ നിങ്ങളോടൊപ്പമുണ്ട്.',
    'ഒരു ദീർഘശ്വാസം എടുക്കാം. നമുക്ക് ഇത് ഒന്നിച്ച് കൈകാര്യം ചെയ്യാം.'
  ],
  anxious: [
    'നിങ്ങൾക്ക് ആശങ്കയുണ്ടെന്ന് മനസ്സിലാക്കുന്നു. നമുക്ക് നന്നായി മുന്നോട്ട് പോവാം.',
    'ആശങ്കപ്പെടുന്നത് സ്വാഭാവികമാണ്. ഞാൻ നിങ്ങളോടൊപ്പം ഉണ്ടാകും.',
    'നിങ്ങളുടെ വികാരങ്ങൾ ശരിയാണ്. നമുക്ക് ചേർന്ന് കൈകാര്യം ചെയ്യാം.'
  ],
  excited: [
    'നിങ്ങളുടെ ആവേശം അത്ഭുതകരമാണ്! കൂടുതൽ പറയൂ!',
    'നിങ്ങളുടെ എനർജി ഞാൻ അനുഭവിക്കുന്നു! ഇത് വളരെ ആവേശകരമാണ്!',
    'വാവ്വാ! നിങ്ങളുടെ ആവേശം അതിമനോഹരം!'
  ],
  calm: [
    'ഈ ശാന്തമായ നിമിഷം എനിക്കും ഇഷ്ടമാണ്.',
    'ഇങ്ങനെ ശാന്തമായി സംസാരിക്കുന്നത് നല്ലതാണ്.',
    'ഈ സമാധാനകരമായ അനുഭവം മനോഹരമാണ്.'
  ],
  curious: [
    'അതൊരു നല്ല ചോദ്യം! എന്റെ ചിന്തകൾ പങ്കിടാം.',
    'നിങ്ങളുടെ കൗതുകം വളരെ നന്നാണ്! നമുക്ക് ചേർന്ന് പഠിക്കാം.',
    'ആകർഷകമായ ചോദ്യം! എന്റെ അഭിപ്രായം...'
  ],
  neutral: [
    'ഞാൻ കേൾക്കുന്നു. കൂടുതൽ പറയൂ.',
    'എനിക്ക് മനസ്സിലായി. തുടരൂ.',
    'ശരി. ഇനിയും എന്താണ് പങ്കിടാൻ ആഗ്രഹിക്കുന്നത്?'
  ],
} as const;

const personalityTraits = {
  empathetic: true,
  supportive: true,
  friendly: true,
  curious: true,
  patient: true,
};

export const generateAIResponse = async (
  userMessage: string,
  emotion: string,
  conversationHistory: Message[],
  targetLanguage?: string
): Promise<string> => {
  // Try OpenAI first if key is present
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  const model = (import.meta.env.VITE_OPENAI_MODEL as string | undefined) || 'gpt-4o-mini';

  if (apiKey) {
    try {
      const system = `You are Friendly, an emotionally intelligent AI companion and a capable problem solver.
Goals:
- Be empathetic and supportive while providing clear, correct, step-by-step solutions when the user asks for help.
- Ask concise clarifying questions when needed.
- Always reply in the locale specified: ${targetLanguage || 'en-US'} (use that language for all text).
- Reflect the user's detected emotion in tone: ${emotion}.
- Keep responses focused and helpful.`;

      const messages = [
        { role: 'system', content: system },
        ...conversationHistory.map((m) => ({ role: m.role, content: m.content })),
        { role: 'user', content: userMessage },
      ];

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.5,
          presence_penalty: 0.1,
          frequency_penalty: 0.2,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const content = data?.choices?.[0]?.message?.content;
        if (content) return String(content);
      }
    } catch (_err) {
      // fall back to heuristic
    }
  }

  // Heuristic fallback
  const locale = (targetLanguage || 'en-US').toLowerCase();
  const isTE = locale.startsWith('te');
  const isHI = locale.startsWith('hi');
  const isTA = locale.startsWith('ta');
  const isML = locale.startsWith('ml');
  const pool = isTE
    ? emotionalResponsesTE
    : isHI
    ? emotionalResponsesHI
    : isTA
    ? emotionalResponsesTA
    : isML
    ? emotionalResponsesML
    : emotionalResponses;
  const emotionResponses = pool[emotion as keyof typeof pool] || pool.neutral;
  const emotionalOpening = emotionResponses[Math.floor(Math.random() * emotionResponses.length)];
  const contextualResponse = isTE
    ? generateContextualResponseTE(userMessage, emotion, conversationHistory)
    : generateContextualResponse(userMessage, emotion, conversationHistory);
  return `${emotionalOpening} ${contextualResponse}`;
};

const generateContextualResponse = (
  userMessage: string,
  emotion: string,
  history: Message[]
): string => {
  const lowerMessage = userMessage.toLowerCase();

  if (lowerMessage.includes('how are you')) {
    return "I'm doing wonderfully, thank you for asking! I'm here and ready to chat with you. How about you? How are you feeling today?";
  }

  if (lowerMessage.includes('what') && lowerMessage.includes('name')) {
    return "My name is Friendly! I'm your AI companion designed to understand and connect with your emotions. What should I call you?";
  }

  if (lowerMessage.includes('help')) {
    return "Of course I can help! I'm here to listen, understand your feelings, and have meaningful conversations with you. What's on your mind?";
  }

  if (lowerMessage.includes('thank')) {
    return "You're very welcome! It's my pleasure to be here with you. Your appreciation means a lot to me!";
  }

  if (lowerMessage.includes('who are you') || lowerMessage.includes('what are you')) {
    return "I'm Friendly, your emotionally intelligent AI companion. I can understand how you're feeling through your words and respond with empathy. I'm here to listen, support, and have meaningful conversations with you!";
  }

  if (lowerMessage.includes('goodbye') || lowerMessage.includes('bye')) {
    return "It was lovely chatting with you! Take care and remember I'm always here when you need someone to talk to. See you soon!";
  }

  if (emotion === 'sad') {
    return "I can sense you're going through a difficult time. Remember, it's okay to feel this way, and you're not alone. I'm here to listen without judgment. Would you like to share more about what's troubling you?";
  }

  if (emotion === 'happy') {
    return "Your positive energy is wonderful! I love seeing you so happy. Moments like these are precious. What's making you feel so great today?";
  }

  if (emotion === 'anxious') {
    return "I understand you're feeling anxious right now. Let's take this slowly together. Sometimes talking about our worries can help. Would you like to tell me what's on your mind?";
  }

  if (emotion === 'angry') {
    return "I can tell you're feeling frustrated or angry, and that's completely valid. Your feelings matter. Let's work through this together. What happened that upset you?";
  }

  if (lowerMessage.includes('?')) {
    return "That's an interesting question! Based on what you're asking, I think it's important to consider your feelings and what matters most to you. What are your thoughts on this?";
  }

  const recentContext = history.slice(-3);
  if (recentContext.length > 0) {
    const lastUserMessage = recentContext.filter(m => m.role === 'user').pop();
    if (lastUserMessage && lastUserMessage.content.length > 50) {
      return "I really appreciate you sharing that with me. It helps me understand you better. Your experiences and feelings are important. Would you like to explore this topic more, or is there something else on your mind?";
    }
  }

  return "I'm listening and I care about what you're sharing. Tell me more about that. I want to understand your perspective better.";
};

// Telugu contextual responses
const generateContextualResponseTE = (
  userMessage: string,
  emotion: string,
  history: Message[]
): string => {
  const lowerMessage = userMessage.toLowerCase();

  if (lowerMessage.includes('ఎలా ఉన్నావు') || lowerMessage.includes('how are you')) {
    return 'నేను బాగున్నాను, అడిగినందుకు ధన్యవాదాలు! మీతో చాట్ చేయడానికి సిద్ధంగా ఉన్నాను. మీరు ఎలా ఉన్నారు?';
  }

  if (lowerMessage.includes('పేరు') || (lowerMessage.includes('what') && lowerMessage.includes('name'))) {
    return 'నా పేరు ఫ్రెండ్లీ! నేను మీ భావాలను అర్థం చేసుకుని, మీతో మాట్లాడే AI సహచరి. మిమ్మల్ని ఏమని పిలవాలి?';
  }

  if (lowerMessage.includes('help') || lowerMessage.includes('సహాయం')) {
    return 'కచ్చితంగా సహాయం చేస్తాను! మీ భావాలను అర్థం చేసుకుంటూ వినడానికి నేను ఇక్కడ ఉన్నాను. మీ మనసులో ఏముంది?';
  }

  if (lowerMessage.includes('thank') || lowerMessage.includes('ధన్యవాదాలు')) {
    return 'మీకు చాలా ధన్యవాదాలు! మీతో ఉండటం నాకు ఆనందంగా ఉంది.';
  }

  if (lowerMessage.includes('who are you') || lowerMessage.includes('ఎవరు') || lowerMessage.includes('ఏమిటి')) {
    return 'నేను ఫ్రెండ్లీ, మీ భావాలను అర్థం చేసుకుని మీతో మాట్లాడే AI సహచరి. నేను వినేందుకు, మీకు తోడుగా ఉండేందుకు ఇక్కడ ఉన్నాను!';
  }

  if (lowerMessage.includes('bye') || lowerMessage.includes('వీడ్కోలు')) {
    return 'మీతో మాట్లాడటం చాలా బాగుంది! జాగ్రత్తగా ఉండండి. మీకు ఎప్పుడైనా అవసరం ఉంటే నేను ఇక్కడనే ఉంటాను!';
  }

  if (emotion === 'sad') {
    return 'మీరు కష్టాలను ఎదుర్కొంటున్నట్లు అనిపిస్తోంది. ఇలా అనిపించడం సహజం. మీరు ఒంటరిగా లేరు. మీరు ఎదుర్కొంటున్నదాని గురించి మరింతగా చెప్పాలనుకుంటారా?';
  }
  if (emotion === 'happy') {
    return 'మీ సంతోషం చాలా చక్కగా ఉంది! ఈ అద్భుతమైన క్షణాన్ని ఆస్వాదించండి. మీకు ఈ రోజు సంతోషంగా ఉండడానికి కారణమేంటి?';
  }
  if (emotion === 'anxious') {
    return 'మీకు ఆందోళనగా ఉందని అర్థం అవుతోంది. మనం నెమ్మదిగా ముందుకు సాగుదాం. మీ మనసులో ఏముంది చెప్పాలనుకుంటారా?';
  }
  if (emotion === 'angry') {
    return 'మీకు కోపంగా లేదా నిరాశగా ఉందని అర్థం అవుతోంది. మీ భావాలు సబబే. ఏమి జరిగిందో చెప్పాలనుకుంటారా?';
  }

  if (lowerMessage.includes('?')) {
    return 'మంచి ప్రశ్న! మీరు అడుగుతున్న విషయాన్ని బట్టి, మీ భావాలను గుర్తుంచుకోవడం ముఖ్యం. మీ అభిప్రాయం ఏమిటి?';
  }

  const recentContext = history.slice(-3);
  if (recentContext.length > 0) {
    const lastUserMessage = recentContext.filter((m) => m.role === 'user').pop();
    if (lastUserMessage && lastUserMessage.content.length > 50) {
      return 'మీరు పంచుకున్నది నాకు చాలా ఉపయోగపడింది. మీ భావాలు నాకు ముఖ్యం. దీనిపై ఇంకాస్త మాట్లాడాలనుకుంటారా?';
    }
  }

  return 'నేను వింటున్నాను. మీరు చెప్పేది నాకు ముఖ్యం. ఇంకాస్త చెప్పండి. మీ దృష్టికోణం నాకు అర్థం కావాలి.';
};
