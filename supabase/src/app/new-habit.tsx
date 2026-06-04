import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { X } from 'lucide-react-native';
import {
  colors,
  radius,
  spacing,
  sizes,
  typography,
  habitColors,
} from '../theme/tokens';
import { HABIT_ICON_KEYS, getHabitIcon, DEFAULT_ICON } from '../theme/icons';
import { CATEGORIES } from '../lib/categories';
import { createHabit, updateHabit } from '../hooks/useHabits';
import { DEMO_MODE } from '../lib/config';
import { DEMO_HABITS } from '../lib/demoData';
import { supabase } from '../lib/supabase';
import type { CategoryKey } from '../types';

export default function NewHabit() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const editId = params.id ?? null;
  const isEditing = !!editId;

  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState(DEFAULT_ICON);
  const [color, setColor] = useState<string>(habitColors[0]);
  const [category, setCategory] = useState<CategoryKey | null>(null);
  const [reminder, setReminder] = useState('');
  const [saving, setSaving] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const PreviewIcon = getHabitIcon(icon);

  // Beim Bearbeiten: bestehenden Habit laden und Felder vorbefüllen.
  React.useEffect(() => {
    if (!isEditing || hydrated) return;
    (async () => {
      let h: any = null;
      if (DEMO_MODE) {
        h = DEMO_HABITS.find((x) => x.id === editId) ?? null;
      } else {
        const { data } = await supabase
          .from('habits')
          .select('*')
          .eq('id', editId)
          .single();
        h = data;
      }
      if (h) {
        setTitle(h.title);
        setIcon(h.icon);
        setColor(h.color);
        setCategory(h.category);
        setReminder(h.reminder_time ?? '');
      }
      setHydrated(true);
    })();
  }, [isEditing, editId, hydrated]);

  async function handleSave() {
    if (!title.trim()) {
      Alert.alert('Titel fehlt', 'Bitte gib deinem Habit einen Namen.');
      return;
    }
    setSaving(true);
    try {
      const input = {
        title,
        icon,
        color,
        category,
        reminder_time: reminder.trim() || null,
      };
      if (isEditing && editId) {
        await updateHabit(editId, input);
      } else {
        await createHabit(input);
      }
      router.back();
    } catch (e: any) {
      Alert.alert('Fehler', e?.message ?? 'Konnte nicht speichern.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Modal-Header */}
      <View style={styles.topBar}>
        <Pressable hitSlop={12} onPress={() => router.back()}>
          <X size={28} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>{isEditing ? 'Edit Habit' : 'New Habit'}</Text>
        <Pressable hitSlop={12} onPress={handleSave} disabled={saving}>
          {saving ? (
            <ActivityIndicator color={colors.text} />
          ) : (
            <Text style={styles.saveText}>Save</Text>
          )}
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Live-Preview */}
        <View style={[styles.preview, { borderColor: color + '55' }]}>
          <View style={[styles.previewIcon, { backgroundColor: color }]}>
            <PreviewIcon size={32} color={colors.bg} strokeWidth={2.6} />
          </View>
          <Text style={styles.previewTitle}>
            {title.trim() || 'Your habit'}
          </Text>
        </View>

        {/* Titel */}
        <Text style={styles.label}>TITLE</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Read 10 pages"
          placeholderTextColor={colors.textFaint}
          value={title}
          onChangeText={setTitle}
          maxLength={80}
        />

        {/* Icon-Picker */}
        <Text style={styles.label}>ICON</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: spacing.md }}
        >
          {HABIT_ICON_KEYS.map((key) => {
            const Icon = getHabitIcon(key);
            const active = key === icon;
            return (
              <Pressable
                key={key}
                onPress={() => setIcon(key)}
                style={[
                  styles.iconCell,
                  active && { borderColor: color, backgroundColor: color + '1A' },
                ]}
              >
                <Icon
                  size={26}
                  color={active ? color : colors.textMuted}
                  strokeWidth={2.2}
                />
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Farben */}
        <Text style={styles.label}>COLOR</Text>
        <View style={styles.colorGrid}>
          {habitColors.map((c) => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              style={[
                styles.swatch,
                { backgroundColor: c },
                c === color && styles.swatchActive,
              ]}
            />
          ))}
        </View>

        {/* Kategorie */}
        <Text style={styles.label}>CATEGORY</Text>
        <View style={styles.chipWrap}>
          <Pressable
            onPress={() => setCategory(null)}
            style={[styles.catChip, category === null && styles.catChipActiveNone]}
          >
            <Text
              style={[
                styles.catChipText,
                category === null && { color: colors.bg },
              ]}
            >
              None
            </Text>
          </Pressable>
          {CATEGORIES.map((c) => {
            const active = category === c.key;
            return (
              <Pressable
                key={c.key}
                onPress={() => setCategory(c.key)}
                style={[
                  styles.catChip,
                  active && { borderColor: c.color, backgroundColor: c.color + '1A' },
                ]}
              >
                <View style={[styles.dot, { backgroundColor: c.color }]} />
                <Text style={styles.catChipText}>{c.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Reminder */}
        <Text style={styles.label}>REMINDER (OPTIONAL)</Text>
        <View style={styles.reminderToggleRow}>
          <Pressable
            onPress={() => setReminder('')}
            style={[styles.remToggle, !reminder && styles.remToggleActive]}
          >
            <Text style={[styles.remToggleText, !reminder && { color: colors.bg }]}>
              Aus
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setReminder(reminder || '08:00')}
            style={[styles.remToggle, !!reminder && styles.remToggleActive]}
          >
            <Text style={[styles.remToggleText, !!reminder && { color: colors.bg }]}>
              An
            </Text>
          </Pressable>
        </View>

        {!!reminder && (
          <View style={styles.timePickerWrap}>
            {/* Stunden */}
            <Text style={styles.pickerLabel}>Stunde</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pickerRow}
            >
              {Array.from({ length: 24 }, (_, h) => {
                const hh = String(h).padStart(2, '0');
                const active = reminder.split(':')[0] === hh;
                return (
                  <Pressable
                    key={hh}
                    onPress={() => setReminder(`${hh}:${reminder.split(':')[1] ?? '00'}`)}
                    style={[styles.timeCell, active && styles.timeCellActive]}
                  >
                    <Text style={[styles.timeText, active && { color: colors.bg }]}>
                      {hh}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Minuten in 5er-Schritten */}
            <Text style={styles.pickerLabel}>Minute</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pickerRow}
            >
              {Array.from({ length: 12 }, (_, i) => {
                const mm = String(i * 5).padStart(2, '0');
                const active = (reminder.split(':')[1] ?? '00') === mm;
                return (
                  <Pressable
                    key={mm}
                    onPress={() => setReminder(`${reminder.split(':')[0] ?? '08'}:${mm}`)}
                    style={[styles.timeCell, active && styles.timeCellActive]}
                  >
                    <Text style={[styles.timeText, active && { color: colors.bg }]}>
                      {mm}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={styles.selectedTime}>Erinnerung um {reminder} Uhr</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  saveText: { fontSize: 18, fontWeight: '600', color: colors.text },
  content: { padding: spacing.xxl, paddingBottom: 60 },
  preview: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
    marginBottom: spacing.xl,
  },
  previewIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewTitle: {
    ...typography.cardTitle,
    fontSize: 22,
    marginTop: spacing.lg,
  },
  label: {
    ...typography.sectionLabel,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  input: {
    backgroundColor: colors.surfaceInput,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    fontSize: 17,
    color: colors.text,
  },
  iconCell: {
    width: sizes.iconPicker,
    height: sizes.iconPicker,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.lg,
  },
  swatch: {
    width: sizes.colorSwatch,
    height: sizes.colorSwatch,
    borderRadius: radius.pill,
  },
  swatchActive: {
    borderWidth: 3,
    borderColor: colors.text,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  catChipActiveNone: { backgroundColor: colors.text, borderColor: colors.text },
  catChipText: { ...typography.body, fontWeight: '700' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  hint: { color: colors.textFaint, fontSize: 14, marginTop: spacing.md },
  reminderToggleRow: { flexDirection: 'row', gap: spacing.md },
  remToggle: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  remToggleActive: { backgroundColor: colors.text, borderColor: colors.text },
  remToggleText: { ...typography.body, fontWeight: '700' },
  timePickerWrap: { marginTop: spacing.lg },
  pickerLabel: {
    ...typography.caption,
    fontSize: 12,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  pickerRow: { gap: spacing.sm, paddingRight: spacing.xl },
  timeCell: {
    width: 50,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  timeCellActive: { backgroundColor: colors.categoryWork, borderColor: colors.categoryWork },
  timeText: { ...typography.body, fontWeight: '700', fontSize: 17 },
  selectedTime: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
    marginTop: spacing.lg,
    textAlign: 'center',
  },
});
