/** Datenmodell — gespiegelt zum Postgres-Schema in supabase/schema.sql */

export type CategoryKey = 'mindfulness' | 'personal' | 'health' | 'work';

export interface Category {
  key: CategoryKey;
  label: string;
  color: string;
}

export interface Habit {
  id: string;
  user_id: string;
  title: string;
  icon: string; // Key aus HABIT_ICONS
  color: string; // Hex aus habitColors
  category: CategoryKey | null;
  reminder_time: string | null; // "HH:MM" 24h, optional
  created_at: string;
}

/** Eine Completion = ein Habit an einem bestimmten Tag abgehakt. */
export interface HabitCompletion {
  id: string;
  habit_id: string;
  user_id: string;
  completed_on: string; // ISO-Datum "YYYY-MM-DD"
  created_at: string;
}

/** Habit angereichert um den Completion-Status für ein gegebenes Datum. */
export interface HabitWithStatus extends Habit {
  completedToday: boolean;
  /** Alle Tage (ISO "YYYY-MM-DD"), an denen dieser Habit erledigt wurde. */
  completions: string[];
}

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
}
