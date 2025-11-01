import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          display_name: string;
          avatar_url: string;
          preferences: {
            voice: string;
            language: string;
            emotionalResponsiveness: number;
          };
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string;
          avatar_url?: string;
          preferences?: {
            voice: string;
            language: string;
            emotionalResponsiveness: number;
          };
        };
      };
      conversations: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          title?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          user_id: string;
          role: 'user' | 'assistant';
          content: string;
          emotion: string;
          audio_url: string;
          created_at: string;
        };
        Insert: {
          conversation_id: string;
          user_id: string;
          role: 'user' | 'assistant';
          content: string;
          emotion?: string;
          audio_url?: string;
        };
      };
      user_memories: {
        Row: {
          id: string;
          user_id: string;
          memory_type: 'preference' | 'fact' | 'emotion';
          content: string;
          importance: number;
          last_accessed: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          memory_type: 'preference' | 'fact' | 'emotion';
          content: string;
          importance?: number;
        };
      };
      emotion_history: {
        Row: {
          id: string;
          user_id: string;
          emotion: string;
          intensity: number;
          context: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          emotion: string;
          intensity?: number;
          context?: string;
        };
      };
    };
  };
};
