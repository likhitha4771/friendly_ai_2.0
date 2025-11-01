import { useState, useEffect, useRef } from 'react';
import { Send, Mic, MicOff, Volume2, VolumeX, Phone, PhoneOff, Video, VideoOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { AICharacter } from './AICharacter';
import { detectEmotion, getEmotionIntensity } from '../utils/emotionDetection';
import { generateAIResponse } from '../utils/aiResponse';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { detectLanguageCode } from '../utils/language';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  emotion: string;
  created_at: string;
}

export const ChatInterface = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [currentEmotion, setCurrentEmotion] = useState('neutral');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [callActive, setCallActive] = useState(false);
  const [videoActive, setVideoActive] = useState(false);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    isSupported: isSpeechSupported,
    setLanguage: setSTTLanguage,
  } = useSpeechRecognition();

  const {
    speak,
    isSpeaking,
    isEnabled: isSpeechEnabled,
    toggleSpeech,
    setPreferredLanguage,
  } = useTextToSpeech();

  const [language, setLanguage] = useState<string>('en-US');
  const [autoDetectLanguage, setAutoDetectLanguage] = useState<boolean>(true);
  const supportedLangs = [
    { code: 'en-US', label: 'English' },
    { code: 'hi-IN', label: 'Hindi' },
    { code: 'ta-IN', label: 'Tamil' },
    { code: 'te-IN', label: 'Telugu' },
    { code: 'ml-IN', label: 'Malayalam' },
  ];

  useEffect(() => {
    if (transcript) {
      setInput(transcript);
      if (autoDetectLanguage) {
        const lang = detectLanguageCode(transcript);
        setLanguage(lang);
        setSTTLanguage(lang);
        setPreferredLanguage(lang);
      }
      if (callActive) {
        // Auto-send when we captured a phrase during a call
        void handleSend();
      }
    }
  }, [transcript, autoDetectLanguage]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (user) {
      initializeConversation();
    }
  }, [user]);

  useEffect(() => {
    if (input) {
      if (autoDetectLanguage) {
        const lang = detectLanguageCode(input);
        setLanguage(lang);
        setSTTLanguage(lang);
        setPreferredLanguage(lang);
      }
    }
  }, [input, autoDetectLanguage]);

  // Auto loop listening in call mode
  useEffect(() => {
    if (!callActive) return;
    if (!isListening && !loading && !isSpeaking) {
      startListening();
    }
  }, [callActive, isListening, loading, isSpeaking, startListening]);

  // Video start/stop helpers
  const startVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        localVideoRef.current.play().catch(() => {});
      }
      setVideoActive(true);
    } catch (e) {
      console.error('Video start error', e);
    }
  };

  const stopVideo = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
    setVideoActive(false);
  };

  useEffect(() => {
    return () => {
      // cleanup on unmount
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
    };
  }, []);

  const initializeConversation = async () => {
    if (!user) return;

    const { data: existingConversations } = await supabase
      .from('conversations')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existingConversations) {
      setConversationId(existingConversations.id);
      loadMessages(existingConversations.id);
    } else {
      const { data: newConversation } = await supabase
        .from('conversations')
        .insert({ user_id: user.id, title: 'New Chat' })
        .select()
        .single();

      if (newConversation) {
        setConversationId(newConversation.id);
      }
    }
  };

  const loadMessages = async (convId: string) => {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', convId)
      .order('created_at', { ascending: true });

    if (data) {
      setMessages(data);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || !user || !conversationId || loading) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);

    const emotion = detectEmotion(userMessage);
    setCurrentEmotion(emotion);

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: userMessage,
      emotion,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);

    await supabase.from('messages').insert({
      conversation_id: conversationId,
      user_id: user.id,
      role: 'user',
      content: userMessage,
      emotion,
    });

    await supabase.from('emotion_history').insert({
      user_id: user.id,
      emotion,
      intensity: getEmotionIntensity(userMessage),
      context: userMessage,
    });

    const aiResponse = await generateAIResponse(userMessage, emotion, [...messages, userMsg], language);
    const aiEmotion = detectEmotion(aiResponse);

    const aiMsg: Message = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: aiResponse,
      emotion: aiEmotion,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, aiMsg]);
    setCurrentEmotion(aiEmotion);

    await supabase.from('messages').insert({
      conversation_id: conversationId,
      user_id: user.id,
      role: 'assistant',
      content: aiResponse,
      emotion: aiEmotion,
    });

    if (isSpeechEnabled) {
      speak(aiResponse, language);
    }

    setLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      <div className="max-w-6xl mx-auto h-screen flex flex-col">
        <div className="flex-shrink-0 bg-white shadow-md">
          <AICharacter emotion={currentEmotion} isListening={isListening} isSpeaking={isSpeaking} />
        </div>

        {videoActive && (
          <div className="flex justify-center mt-2">
            <video ref={localVideoRef} className="w-48 h-36 rounded-xl shadow-md bg-black" muted playsInline autoPlay />
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 mt-8">
              <p className="text-lg mb-2">Hi! I'm Friendly, your AI companion.</p>
              <p className="text-sm">I can understand your emotions and respond with empathy.</p>
              <p className="text-sm">Start chatting or use voice input!</p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-lg rounded-2xl px-4 py-3 shadow-md ${
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-pink-400 to-purple-400 text-white'
                    : 'bg-white text-gray-800'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                <p className="text-xs mt-1 opacity-70 capitalize">
                  {message.emotion} • {new Date(message.created_at).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white rounded-2xl px-4 py-3 shadow-md">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="flex-shrink-0 bg-white border-t border-gray-200 p-4">
          <div className="max-w-4xl mx-auto flex gap-2 items-center">
            {/* Call toggle */}
            <button
              onClick={() => setCallActive((v) => !v)}
              className={`p-3 rounded-full transition ${
                callActive ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
              title={callActive ? 'End Call' : 'Start Call'}
            >
              {callActive ? <PhoneOff className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
            </button>

            {/* Video toggle */}
            <button
              onClick={() => (videoActive ? stopVideo() : startVideo())}
              className={`p-3 rounded-full transition ${
                videoActive ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
              title={videoActive ? 'Stop Video' : 'Start Video'}
            >
              {videoActive ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </button>

            {/* Mic toggle */}
            {isSpeechSupported && (
              <button
                onClick={toggleVoiceInput}
                className={`p-3 rounded-full transition ${
                  isListening
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
                title={isListening ? 'Stop Listening' : 'Start Listening'}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            )}

            {/* Speaker toggle */}
            <button
              onClick={toggleSpeech}
              className={`p-3 rounded-full transition ${
                isSpeechEnabled ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
              title={isSpeechEnabled ? 'Disable Voice Output' : 'Enable Voice Output'}
            >
              {isSpeechEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>

            {/* Language selector */}
            <select
              value={language}
              onChange={(e) => {
                const lang = e.target.value;
                setAutoDetectLanguage(false);
                setLanguage(lang);
                setSTTLanguage(lang);
                setPreferredLanguage(lang);
              }}
              className="px-3 py-2 rounded-full border border-gray-300 bg-white text-gray-700"
              title="Language"
            >
              {supportedLangs.map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>

            <button
              onClick={() => setAutoDetectLanguage((v) => !v)}
              className={`px-3 py-2 rounded-full transition border ${
                autoDetectLanguage
                  ? 'bg-purple-500 border-purple-600 text-white hover:bg-purple-600'
                  : 'bg-gray-200 border-gray-300 text-gray-700 hover:bg-gray-300'
              }`}
              title={autoDetectLanguage ? 'Auto-detect is ON. Click to turn OFF' : 'Auto-detect is OFF. Click to turn ON'}
            >
              {autoDetectLanguage ? 'Auto-detect: On' : 'Auto-detect: Off'}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-400"
            />

            <button
              onClick={handleSend}
              disabled={!input.trim() || loading}
              className="bg-gradient-to-r from-pink-400 to-purple-400 text-white p-3 rounded-full hover:from-pink-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}; 
