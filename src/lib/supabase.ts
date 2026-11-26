import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.');
}

export const supabase = createClient(supabaseUrl ?? '', supabaseKey ?? '', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export type DayProgressRow = {
  user_id: string;
  day_number: number;
  completed: boolean;
  score: number | null;
  instruction_language: 'en' | 'hi' | 'ar' | 'es';
  accent: 'en-IN' | 'en-US' | 'en-GB';
  updated_at: string;
};

// Load all of the signed-in user's course progress.
export async function loadDayProgress(): Promise<DayProgressRow[]> {
  const { data, error } = await supabase
    .from('user_day_progress')
    .select('*')
    .order('day_number', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

// Save one day's result. Requires a signed-in user (Row Level Security).
export async function saveDayProgress(row: {
  userId: string;
  dayNumber: number;
  completed: boolean;
  score?: number | null;
  instructionLanguage: DayProgressRow['instruction_language'];
  accent: DayProgressRow['accent'];
}): Promise<void> {
  const { error } = await supabase.from('user_day_progress').upsert(
    {
      user_id: row.userId,
      day_number: row.dayNumber,
      completed: row.completed,
      score: row.score ?? null,
      instruction_language: row.instructionLanguage,
      accent: row.accent,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,day_number' },
  );
  if (error) throw error;
}
