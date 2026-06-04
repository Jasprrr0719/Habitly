import type { HabitWithStatus } from '../types';
import { toISODate } from './dates';

/** Hilfsfunktion: ISO-Datum vor `n` Tagen (ab heute). */
function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toISODate(d);
}

/**
 * Beispiel-Habits für den Demo-Modus (siehe config.ts).
 * `completions` ist die Menge der Tage (ISO), an denen der Habit erledigt wurde.
 * Wir setzen ein paar vergangene Tage, damit direkt Streaks sichtbar sind.
 */
export const DEMO_HABITS: HabitWithStatus[] = [
  {
    id: 'demo-1',
    user_id: 'demo-user',
    title: 'Gym',
    icon: 'heart',
    color: '#3B82F6',
    category: 'work',
    reminder_time: null,
    created_at: new Date().toISOString(),
    completedToday: false,
    completions: [daysAgo(1), daysAgo(2), daysAgo(3)],
  },
  {
    id: 'demo-2',
    user_id: 'demo-user',
    title: 'Read 10 pages',
    icon: 'book',
    color: '#E8A838',
    category: 'mindfulness',
    reminder_time: '08:00',
    created_at: new Date().toISOString(),
    completedToday: true,
    completions: [daysAgo(0), daysAgo(1), daysAgo(2), daysAgo(3), daysAgo(4)],
  },
  {
    id: 'demo-3',
    user_id: 'demo-user',
    title: 'Drink water',
    icon: 'droplet',
    color: '#4FB6D6',
    category: 'health',
    reminder_time: null,
    created_at: new Date().toISOString(),
    completedToday: false,
    completions: [daysAgo(2), daysAgo(5)],
  },
  {
    id: 'demo-4',
    user_id: 'demo-user',
    title: 'Meditate',
    icon: 'brain',
    color: '#8B5CF6',
    category: 'personal',
    reminder_time: null,
    created_at: new Date().toISOString(),
    completedToday: false,
    completions: [],
  },
];

export const DEMO_USER = {
  full_name: 'Demo User',
  email: 'demo@habitly.app',
  height_cm: 178,
  weight_kg: 74,
  age: 28,
};
