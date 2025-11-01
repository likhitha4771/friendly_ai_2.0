import { useState, useEffect, useCallback } from 'react';

export const useTextToSpeech = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isEnabled, setIsEnabled] = useState(true);
  const [isSupported, setIsSupported] = useState(false);
  const [preferredLanguage, setPreferredLanguage] = useState<string>('en-US');
  const [voicesReady, setVoicesReady] = useState(false);

  useEffect(() => {
    setIsSupported('speechSynthesis' in window);

    if ('speechSynthesis' in window) {
      const handleStart = () => setIsSpeaking(true);
      const handleEnd = () => setIsSpeaking(false);
      const handleVoices = () => setVoicesReady(window.speechSynthesis.getVoices().length > 0);

      window.speechSynthesis.addEventListener('start', handleStart);
      window.speechSynthesis.addEventListener('end', handleEnd);
      window.speechSynthesis.addEventListener('voiceschanged', handleVoices);
      // trigger initial load
      handleVoices();

      return () => {
        window.speechSynthesis.removeEventListener('start', handleStart);
        window.speechSynthesis.removeEventListener('end', handleEnd);
        window.speechSynthesis.removeEventListener('voiceschanged', handleVoices);
        window.speechSynthesis.cancel();
      };
    }
  }, []);

  const pickVoice = (lang: string | undefined) => {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return undefined;
    const target = (lang || preferredLanguage || 'en-US').toLowerCase();
    // try exact match by lang
    let v = voices.find((voice) => (voice.lang || '').toLowerCase() === target);
    if (v) return v;
    // try startsWith language without region
    const base = target.split('-')[0];
    v = voices.find((voice) => (voice.lang || '').toLowerCase().startsWith(base));
    if (v) return v;
    // try popular voice names
    const namePrefs: string[] = [
      'Google', 'Microsoft', 'Samantha', 'Victoria', 'Zira', 'Jenny', 'Aria', 'Camila', 'Luciana', 'Noora', 'Dariya'
    ];
    v = voices.find((voice) => namePrefs.some((n) => voice.name.includes(n)));
    return v || voices[0];
  };

  const speak = useCallback((text: string, lang?: string) => {
    if (!isSupported || !isEnabled) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.2;
    utterance.volume = 1;
    utterance.lang = lang || preferredLanguage;

    // if voices not ready yet, try to prime them and speak shortly after
    const voice = pickVoice(lang);
    if (voice) utterance.voice = voice;

    if (!voice && !voicesReady) {
      // schedule a retry once voices load
      const id = setTimeout(() => {
        const v2 = pickVoice(lang);
        if (v2) {
          utterance.voice = v2;
        }
        window.speechSynthesis.speak(utterance);
      }, 150);
      return () => clearTimeout(id);
    }

    window.speechSynthesis.speak(utterance);
  }, [isSupported, isEnabled, preferredLanguage, voicesReady]);

  const cancel = useCallback(() => {
    if (isSupported) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [isSupported]);

  const toggleSpeech = useCallback(() => {
    if (isSpeaking) {
      cancel();
    }
    setIsEnabled((prev) => !prev);
  }, [isSpeaking, cancel]);

  return {
    speak,
    cancel,
    isSpeaking,
    isEnabled,
    isSupported,
    toggleSpeech,
    preferredLanguage,
    setPreferredLanguage,
  };
};
