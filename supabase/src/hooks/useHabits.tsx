import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { toISODate } from '../lib/dates';
import type { Habit, HabitWithStatus, CategoryKey } from '../types';
import { DEMO_MODE } from '../lib/config';
import { DEMO_HABITS } from '../lib/demoData';

export interface NewHabitInput {
  title: string;
  icon: string;
  color: string;
  category: CategoryKey | null;
  reminder_time: string | null;
}

/**
 * Lädt alle Habits des eingeloggten Users und reichert sie mit dem
 * Completion-Status für `date` sowie der vollständigen Completion-Historie an.
 */
export function useHabits(date: Date) {
  const isoDate = toISODate(date);
  const [habits, setHabits] = useState<HabitWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);

    if (DEMO_MODE) {
      // Demo: Beispieldaten (mit Completion-Historie) aus dem Speicher.
      setHabits(
        DEMO_HABITS.map((h) => ({
          ...h,
          completions: [...h.completions],
          completedToday: h.completions.includes(isoDate),
        })),
      );
      setLoading(false);
      return;
    }

    try {
      const [{ data: habitRows, error: hErr }, { data: compRows, error: cErr }] =
        await Promise.all([
          supabase
            .from('habits')
            .select('*')
            .order('created_at', { ascending: true }),
          // Alle Completions laden (für Streaks), nicht nur die des Tages.
          supabase.from('habit_completions').select('habit_id, completed_on'),
        ]);

      if (hErr) throw hErr;
      if (cErr) throw cErr;

      // Completions pro Habit gruppieren.
      const byHabit = new Map<string, string[]>();
      for (const c of compRows ?? []) {
        const list = byHabit.get(c.habit_id) ?? [];
        list.push(c.completed_on);
        byHabit.set(c.habit_id, list);
      }

      const merged: HabitWithStatus[] = (habitRows ?? []).map((h: Habit) => {
        const completions = byHabit.get(h.id) ?? [];
        return {
          ...h,
          completions,
          completedToday: completions.includes(isoDate),
        };
      });
      setHabits(merged);
    } catch (e: any) {
      setError(e?.message ?? 'Konnte Habits nicht laden.');
    } finally {
      setLoading(false);
    }
  }, [isoDate]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  /** Optimistisches Toggeln des Completion-Status für den ausgewählten Tag. */
  const toggle = useCallback(
    async (habit: HabitWithStatus) => {
      const next = !habit.completedToday;

      // completions-Set lokal aktualisieren
      const applyLocal = (on: boolean) =>
        setHabits((prev) =>
          prev.map((h) => {
            if (h.id !== habit.id) return h;
            const set = new Set(h.completions);
            if (on) set.add(isoDate);
            else set.delete(isoDate);
            return {
              ...h,
              completions: Array.from(set),
              completedToday: on,
            };
          }),
        );

      applyLocal(next);

      if (DEMO_MODE) {
        // Demo: auch im persistenten Demo-Array spiegeln, damit es erhalten bleibt.
        const demo = DEMO_HABITS.find((h) => h.id === habit.id);
        if (demo) {
          const set = new Set(demo.completions);
          if (next) set.add(isoDate);
          else set.delete(isoDate);
          demo.completions = Array.from(set);
          demo.completedToday = demo.completions.includes(toISODate(new Date()));
        }
        return;
      }

      try {
        if (next) {
          const { error } = await supabase.from('habit_completions').insert({
            habit_id: habit.id,
            user_id: habit.user_id,
            completed_on: isoDate,
          });
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('habit_completions')
            .delete()
            .eq('habit_id', habit.id)
            .eq('completed_on', isoDate);
          if (error) throw error;
        }
      } catch (e) {
        applyLocal(!next); // Rollback
      }
    },
    [isoDate],
  );

  /** Habit aus der lokalen Liste entfernen (nach erfolgreichem Löschen). */
  const removeLocal = useCallback((id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  }, []);

  return { habits, loading, error, reload: load, toggle, removeLocal };
}

/** Habit anlegen. */
export async function createHabit(input: NewHabitInput) {
  if (DEMO_MODE) {
    DEMO_HABITS.push({
      id: `demo-${Date.now()}`,
      user_id: 'demo-user',
      title: input.title.trim(),
      icon: input.icon,
      color: input.color,
      category: input.category,
      reminder_time: input.reminder_time,
      created_at: new Date().toISOString(),
      completedToday: false,
      completions: [],
    });
    return;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Nicht eingeloggt.');

  const { error } = await supabase.from('habits').insert({
    user_id: user.id,
    title: input.title.trim(),
    icon: input.icon,
    color: input.color,
    category: input.category,
    reminder_time: input.reminder_time,
  });
  if (error) throw error;
}

/** Bestehenden Habit bearbeiten. */
export async function updateHabit(id: string, input: NewHabitInput) {
  if (DEMO_MODE) {
    const demo = DEMO_HABITS.find((h) => h.id === id);
    if (demo) {
      demo.title = input.title.trim();
      demo.icon = input.icon;
      demo.color = input.color;
      demo.category = input.category;
      demo.reminder_time = input.reminder_time;
    }
    return;
  }

  const { error } = await supabase
    .from('habits')
    .update({
      title: input.title.trim(),
      icon: input.icon,
      color: input.color,
      category: input.category,
      reminder_time: input.reminder_time,
    })
    .eq('id', id);
  if (error) throw error;
}

/** Habit löschen. */
export async function deleteHabit(id: string) {
  if (DEMO_MODE) {
    const idx = DEMO_HABITS.findIndex((h) => h.id === id);
    if (idx !== -1) DEMO_HABITS.splice(idx, 1);
    return;
  }

  const { error } = await supabase.from('habits').delete().eq('id', id);
  if (error) throw error;
}
