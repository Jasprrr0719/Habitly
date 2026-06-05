import { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { colors, radius, spacing, sizes, typography } from '../../theme/tokens';
import {
  weekDays,
  weekdayShort,
  weekdayLong,
  formatLongDate,
  isSameDay,
} from '../../lib/dates';
import { useHabits, deleteHabit } from '../../hooks/useHabits';
import { HabitRow } from '../../components/HabitRow';
import { FlameProgress } from '../../components/FlameProgress';
import { Confetti } from '../../components/Confetti';
import { quoteOfTheDay } from '../../lib/quotes';
import { confirmAction } from '../../lib/confirm';
import type { HabitWithStatus } from '../../types';

export default function Today() {
  const router = useRouter();
  const [selected, setSelected] = useState(new Date());
  const days = useMemo(() => weekDays(selected), [selected]);
  const { habits, loading, reload, toggle, removeLocal } = useHabits(selected);

  // Beim Zurückkehren vom New-Habit-Modal neu laden.
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  // Habit bearbeiten: öffnet denselben Screen mit der ID als Parameter.
  function handleEdit(habit: HabitWithStatus) {
    router.push({ pathname: '/new-habit', params: { id: habit.id } });
  }

  // Habit löschen (mit Rückfrage, funktioniert im Web und auf dem Handy).
  async function handleDelete(habit: HabitWithStatus) {
    const ok = await confirmAction('Löschen', `„${habit.title}" wirklich löschen?`);
    if (!ok) return;
    removeLocal(habit.id); // sofort aus der Liste nehmen
    try {
      await deleteHabit(habit.id);
    } catch {
      reload(); // bei Fehler Liste wiederherstellen
    }
  }

  // Long-Press: direkt zum Bearbeiten (Löschen geht per Wisch).
  function handleLongPress(habit: HabitWithStatus) {
    handleEdit(habit);
  }

  const done = habits.filter((h) => h.completedToday).length;
  const total = habits.length;
  const progress = total === 0 ? 0 : done / total;

  // Konfetti: einmal auslösen, wenn ALLE Habits des Tages erledigt sind.
  const [showConfetti, setShowConfetti] = useState(false);
  const wasComplete = useRef(false);

  useEffect(() => {
    const allDone = total > 0 && done === total;
    if (allDone && !wasComplete.current) {
      setShowConfetti(true);
      const t = setTimeout(() => setShowConfetti(false), 2200);
      wasComplete.current = true;
      return () => clearTimeout(t);
    }
    if (!allDone) wasComplete.current = false;
  }, [done, total]);

  // Zitat des Tages.
  const quote = useMemo(() => quoteOfTheDay(selected), [selected]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={reload}
            tintColor={colors.textMuted}
          />
        }
      >
        {/* Header: Wochentag + Datum + Fortschrittsring */}
        <View style={styles.header}>
          <View>
            <Text style={styles.dayTitle}>{weekdayLong(selected)}</Text>
            <Text style={styles.dateSub}>{formatLongDate(selected)}</Text>
          </View>
          <FlameProgress progress={progress} done={done} total={total} />
        </View>

        {/* Wochenleiste */}
        <View style={styles.week}>
          {days.map((d) => {
            const active = isSameDay(d, selected);
            // Tage in der Zukunft: nicht auswählbar, abgedimmt.
            const today = new Date();
            today.setHours(23, 59, 59, 999);
            const isFuture = d.getTime() > today.getTime();
            return (
              <Pressable
                key={d.toISOString()}
                disabled={isFuture}
                style={[
                  styles.dayCell,
                  active && styles.dayCellActive,
                  isFuture && styles.dayCellFuture,
                ]}
                onPress={() => !isFuture && setSelected(d)}
              >
                <Text
                  style={[
                    styles.dayLetter,
                    active && styles.dayTextActive,
                    isFuture && styles.dayTextFuture,
                  ]}
                >
                  {weekdayShort(d)}
                </Text>
                <Text
                  style={[
                    styles.dayNum,
                    active && styles.dayTextActive,
                    isFuture && styles.dayTextFuture,
                  ]}
                >
                  {d.getDate()}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Habits */}
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Today's habits</Text>
          <Text style={styles.listCount}>{total}</Text>
        </View>

        {total === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              Noch keine Habits. Tippe auf +, um zu starten.
            </Text>
          </View>
        ) : (
          <View style={{ gap: spacing.md }}>
            {habits.map((h) => (
              <HabitRow
                key={h.id}
                habit={h}
                onToggle={toggle}
                onPress={handleEdit}
                onLongPress={handleLongPress}
                onDelete={handleDelete}
              />
            ))}
          </View>
        )}

        {/* Motivierendes Zitat des Tages */}
        <View style={styles.quoteCard}>
          <Text style={styles.quoteMark}>"</Text>
          <Text style={styles.quoteText}>{quote.text}</Text>
          <Text style={styles.quoteAuthor}>— {quote.author}</Text>
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <Pressable
        style={styles.fab}
        onPress={() => router.push('/new-habit')}
      >
        <Plus size={28} color={colors.bg} strokeWidth={3} />
      </Pressable>

      {/* Konfetti-Overlay bei Tagesabschluss */}
      <Confetti active={showConfetti} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xxl, paddingBottom: 120 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  dayTitle: { ...typography.screenTitle },
  dateSub: { ...typography.body, color: colors.textMuted, marginTop: 2 },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    gap: 6,
  },
  dayCell: {
    flex: 1,
    aspectRatio: 0.62,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dayCellActive: { backgroundColor: colors.text },
  dayLetter: { ...typography.caption, fontSize: 12 },
  dayNum: { ...typography.body, fontSize: 18, fontWeight: '700' },
  dayTextActive: { color: colors.bg },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xxxl,
    marginBottom: spacing.lg,
  },
  listTitle: { fontSize: 24, fontWeight: '800', color: colors.text },
  listCount: { ...typography.body, color: colors.textMuted },
  empty: { paddingVertical: spacing.xxxl, alignItems: 'center' },
  emptyText: { color: colors.textMuted, fontSize: 15, textAlign: 'center' },
  quoteCard: {
    marginTop: spacing.xxxl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
  },
  quoteMark: {
    color: colors.textMuted,
    fontSize: 40,
    fontWeight: '800',
    height: 34,
    marginBottom: spacing.xs,
  },
  quoteText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 24,
    fontStyle: 'italic',
  },
  quoteAuthor: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
    marginTop: spacing.md,
  },
  fab: {
    position: 'absolute',
    right: spacing.xxl,
    bottom: spacing.xxl,
    width: sizes.fab,
    height: sizes.fab,
    borderRadius: radius.pill,
    backgroundColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#fff',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
});
