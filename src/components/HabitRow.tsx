import React, { useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
  PanResponder,
} from 'react-native';
import { Check, Flame, Bell, Trash2 } from 'lucide-react-native';
import { colors, radius, spacing, sizes, typography } from '../theme/tokens';
import { getHabitIcon } from '../theme/icons';
import { getCategory } from '../lib/categories';
import { currentStreak } from '../lib/dates';
import type { HabitWithStatus } from '../types';

/** Flammengröße wächst mit der Streak (12px → max. 22px). */
function flameSize(streak: number): number {
  return Math.min(12 + streak, 22);
}

/** Flammenfarbe wird intensiver: gelb → orange → tiefrot. */
function flameColor(streak: number): string {
  if (streak >= 21) return '#FF3B30'; // tiefrot ab 3 Wochen
  if (streak >= 14) return '#FF5E3A'; // rot-orange ab 2 Wochen
  if (streak >= 7) return '#FF8A3D'; // kräftiges Orange ab 1 Woche
  if (streak >= 3) return '#FFB03A'; // Orange-Gelb ab 3 Tagen
  return '#FFC93D'; // Gelb am Anfang
}

interface Props {
  habit: HabitWithStatus;
  onToggle: (habit: HabitWithStatus) => void;
  /** Wird bei Antippen der Zeile ausgelöst (öffnet Bearbeiten). */
  onPress?: (habit: HabitWithStatus) => void;
  /** Wird bei langem Druck ausgelöst (öffnet Aktionen). */
  onLongPress?: (habit: HabitWithStatus) => void;
  /** Wird beim Wischen nach links + Tippen auf Löschen ausgelöst. */
  onDelete?: (habit: HabitWithStatus) => void;
}

/** Listeneintrag: Icon · Titel/Kategorie/Streak · animierter Check-Kreis. */
export function HabitRow({ habit, onToggle, onPress, onLongPress, onDelete }: Props) {
  const Icon = getHabitIcon(habit.icon);
  const category = getCategory(habit.category);
  const done = habit.completedToday;
  const streak = currentStreak(habit.completions);

  // Kurzer "Pop"-Effekt beim Antippen des Kreises.
  const pop = useRef(new Animated.Value(1)).current;

  // Horizontale Verschiebung für Wisch-zum-Löschen.
  const translateX = useRef(new Animated.Value(0)).current;
  const swipeOpen = useRef(false);
  const DELETE_W = 80; // Breite des Löschen-Bereichs

  const panResponder = useRef(
    PanResponder.create({
      // Nur reagieren, wenn klar horizontal gewischt wird.
      onMoveShouldSetPanResponder: (_e, g) =>
        Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderMove: (_e, g) => {
        // Nur nach links ziehen lassen (negative dx), begrenzt.
        const base = swipeOpen.current ? -DELETE_W : 0;
        let next = base + g.dx;
        if (next > 0) next = 0;
        if (next < -DELETE_W - 20) next = -DELETE_W - 20;
        translateX.setValue(next);
      },
      onPanResponderRelease: (_e, g) => {
        const shouldOpen = g.dx < -40 || (swipeOpen.current && g.dx < 40);
        swipeOpen.current = shouldOpen;
        Animated.spring(translateX, {
          toValue: shouldOpen ? -DELETE_W : 0,
          useNativeDriver: true,
          friction: 7,
        }).start();
      },
    }),
  ).current;

  function closeSwipe() {
    swipeOpen.current = false;
    Animated.spring(translateX, {
      toValue: 0,
      useNativeDriver: true,
      friction: 7,
    }).start();
  }

  function handleToggle() {
    // Kleiner Pop-Effekt beim Tippen.
    Animated.sequence([
      Animated.timing(pop, {
        toValue: 1.25,
        duration: 110,
        useNativeDriver: true,
      }),
      Animated.spring(pop, {
        toValue: 1,
        useNativeDriver: true,
        friction: 4,
      }),
    ]).start();
    onToggle(habit);
  }

  return (
    <View style={styles.swipeWrap}>
      {/* Roter Löschen-Hintergrund (hinter der Zeile) */}
      <Pressable
        style={styles.deleteBg}
        onPress={() => {
          closeSwipe();
          onDelete?.(habit);
        }}
      >
        <Trash2 size={22} color={colors.text} strokeWidth={2.4} />
        <Text style={styles.deleteText}>Löschen</Text>
      </Pressable>

      {/* Verschiebbare Zeile */}
      <Animated.View
        style={{ transform: [{ translateX }] }}
        {...panResponder.panHandlers}
      >
        <Pressable
          style={styles.row}
          onLongPress={() => onLongPress?.(habit)}
          delayLongPress={450}
          android_ripple={{ color: colors.surfaceAlt }}
        >
          {/* Icon-Tile, eingefärbt in Habit-Farbe */}
          <View
            style={[
              styles.iconTile,
              { backgroundColor: habit.color + '22', borderColor: habit.color + '55' },
            ]}
          >
            <Icon size={24} color={habit.color} strokeWidth={2.4} />
          </View>

          <View style={styles.texts}>
            <Text style={styles.title} numberOfLines={1}>
              {habit.title}
            </Text>
            <View style={styles.metaRow}>
          {category && (
            <Text style={styles.category}>{category.label.toUpperCase()}</Text>
          )}
          {/* Glocke, wenn ein Reminder gesetzt ist — antippen öffnet Bearbeiten */}
          {habit.reminder_time && (
            <Pressable
              hitSlop={8}
              onPress={() => onPress?.(habit)}
              style={styles.bellPill}
            >
              <Bell size={11} color={colors.textMuted} strokeWidth={2.4} />
              <Text style={styles.bellText}>{habit.reminder_time}</Text>
            </Pressable>
          )}
          {/* Flamme: wächst und glüht intensiver mit längerer Streak */}
          {streak > 0 && (
            <View
              style={[
                styles.streakPill,
                { backgroundColor: flameColor(streak) + '22' },
              ]}
            >
              <Flame
                size={flameSize(streak)}
                color={flameColor(streak)}
                strokeWidth={2.6}
                fill={streak >= 7 ? flameColor(streak) : 'none'}
              />
              <Text style={[styles.streakText, { color: flameColor(streak) }]}>
                {streak}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Completion-Kreis: zeigt einen farbigen Haken, keine Füllung */}
          <Pressable hitSlop={12} onPress={handleToggle}>
            <Animated.View
              style={[
                styles.check,
                {
                  borderColor: done ? habit.color : colors.border,
                  transform: [{ scale: pop }],
                },
              ]}
            >
              {done && <Check size={18} color={habit.color} strokeWidth={3.5} />}
            </Animated.View>
          </Pressable>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  swipeWrap: {
    position: 'relative',
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  deleteBg: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 80,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  deleteText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
  },
  iconTile: {
    width: sizes.iconTile,
    height: sizes.iconTile,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  texts: { flex: 1 },
  title: { ...typography.cardTitle, fontSize: 18 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: 2,
  },
  category: {
    ...typography.caption,
    fontSize: 12,
    letterSpacing: 0.8,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FF8A3D22',
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  streakText: {
    color: '#FF8A3D',
    fontSize: 12,
    fontWeight: '800',
  },
  bellPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  bellText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  check: {
    width: sizes.checkCircle,
    height: sizes.checkCircle,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
