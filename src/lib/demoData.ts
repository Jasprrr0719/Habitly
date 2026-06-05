import type { HabitWithStatus } from '../types';

/**
 * Habit-Liste für den Demo-Modus.
 * Startet LEER — jeder Nutzer legt seine Habits selbst an (über das +).
 * Neu erstellte Habits werden zur Laufzeit hier eingefügt (siehe useHabits).
 */
export const DEMO_HABITS: HabitWithStatus[] = [];

/**
 * Demo-Profil. Name/E-Mail werden beim Login überschrieben.
 * Körperdaten starten leer — der Nutzer trägt sie selbst ein.
 */
export const DEMO_USER = {
  full_name: 'Demo User',
  email: 'demo@habitly.app',
  height_cm: null as number | null,
  weight_kg: null as number | null,
  age: null as number | null,
};
