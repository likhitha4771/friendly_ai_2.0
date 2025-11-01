import { useState, useEffect } from 'react';
import { Sparkles, Heart } from 'lucide-react';

interface AICharacterProps {
  emotion: string;
  isListening: boolean;
  isSpeaking: boolean;
}

export const AICharacter = ({ emotion, isListening, isSpeaking }: AICharacterProps) => {
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 3000 + Math.random() * 2000);

    return () => clearInterval(blinkInterval);
  }, []);

  const getEmotionColor = () => {
    switch (emotion) {
      case 'happy':
        return 'from-yellow-300 to-pink-300';
      case 'excited':
        return 'from-orange-300 to-red-300';
      case 'calm':
        return 'from-blue-300 to-cyan-300';
      case 'sad':
        return 'from-gray-300 to-blue-300';
      case 'curious':
        return 'from-purple-300 to-pink-300';
      default:
        return 'from-pink-300 to-purple-300';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="relative">
        <div
          className={`absolute inset-0 bg-gradient-to-br ${getEmotionColor()} rounded-full blur-2xl opacity-50 animate-pulse`}
        />

        <div className="relative w-64 h-64 bg-gradient-to-br from-pink-200 via-purple-200 to-blue-200 rounded-full flex items-center justify-center shadow-2xl">
          <div className="relative w-full h-full flex flex-col items-center justify-center">
            <div className="flex gap-8 mb-4">
              <div
                className={`w-6 h-${blink ? '1' : '6'} bg-gray-800 rounded-full transition-all duration-100`}
              />
              <div
                className={`w-6 h-${blink ? '1' : '6'} bg-gray-800 rounded-full transition-all duration-100`}
              />
            </div>

            {emotion === 'happy' && (
              <div className="w-16 h-8 border-4 border-gray-800 rounded-b-full border-t-0" />
            )}
            {emotion === 'sad' && (
              <div className="w-16 h-8 border-4 border-gray-800 rounded-t-full border-b-0 rotate-180" />
            )}
            {emotion === 'excited' && (
              <div className="w-20 h-10 border-4 border-gray-800 rounded-b-full border-t-0" />
            )}
            {emotion === 'curious' && (
              <div className="w-12 h-3 bg-gray-800 rounded-full" />
            )}
            {emotion === 'calm' && (
              <div className="w-14 h-2 bg-gray-800 rounded-full" />
            )}
            {emotion === 'neutral' && (
              <div className="w-12 h-2 bg-gray-800 rounded-full" />
            )}

            {isSpeaking && (
              <div className="absolute bottom-8 flex gap-1">
                <div className="w-1 h-4 bg-pink-500 rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
                <div className="w-1 h-6 bg-pink-500 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                <div className="w-1 h-5 bg-pink-500 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
              </div>
            )}
          </div>

          {isListening && (
            <div className="absolute -top-4 -right-4">
              <div className="relative">
                <div className="absolute inset-0 bg-red-400 rounded-full animate-ping opacity-75" />
                <div className="relative bg-red-500 rounded-full p-3">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
                </div>
              </div>
            </div>
          )}

          <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-2 shadow-lg">
            <Heart className="w-6 h-6 text-pink-500 animate-pulse" />
          </div>

          <div className="absolute -top-2 -left-2 bg-white rounded-full p-2 shadow-lg">
            <Sparkles className="w-6 h-6 text-purple-500" />
          </div>
        </div>
      </div>

      <div className="mt-6 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-1">Friendly</h2>
        <p className="text-gray-600 text-sm capitalize">Feeling {emotion}</p>
      </div>
    </div>
  );
};
