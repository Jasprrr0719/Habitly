import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, Info, LogOut, Ruler, Weight, Cake, Check } from 'lucide-react-native';
import { colors, radius, spacing, sizes, typography } from '../../theme/tokens';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { CATEGORIES } from '../../lib/categories';
import { DEMO_MODE } from '../../lib/config';
import { DEMO_USER, DEMO_HABITS } from '../../lib/demoData';
import { currentStreak } from '../../lib/dates';
import { loadBodyProfile, saveBodyProfile } from '../../lib/bodyProfile';

export default function Profile() {
  const { session, signOut } = useAuth();
  const user = session?.user;
  // E-Mail bevorzugt aus der Session (die im Login eingegebene Adresse),
  // sonst Demo-Fallback.
  const email = user?.email ?? (DEMO_MODE ? DEMO_USER.email : '');
  // Name: aus den Metadaten, sonst der Teil vor dem @ der E-Mail, sonst Fallback.
  const fullName =
    (user?.user_metadata?.full_name as string) ??
    (email ? email.split('@')[0] : null) ??
    (DEMO_MODE ? DEMO_USER.full_name : 'User');
  const initial = fullName.trim().charAt(0).toUpperCase();

  const [habitCount, setHabitCount] = useState(0);
  const [streakDays, setStreakDays] = useState(0);

  // Körperdaten
  const [editingBody, setEditingBody] = useState(false);
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [age, setAge] = useState('');

  // Globaler Reminder-Schalter
  const [remindersOn, setRemindersOn] = useState(true);

  // Körperdaten laden (einmal beim Fokussieren).
  useFocusEffect(
    useCallback(() => {
      loadBodyProfile().then((p) => {
        setHeight(p.height_cm ? String(p.height_cm) : '');
        setWeight(p.weight_kg ? String(p.weight_kg) : '');
        setAge(p.age ? String(p.age) : '');
      });
    }, []),
  );

  async function handleSaveBody() {
    try {
      await saveBodyProfile({
        height_cm: height ? Number(height) : null,
        weight_kg: weight ? Number(weight) : null,
        age: age ? Number(age) : null,
      });
      setEditingBody(false);
    } catch (e: any) {
      Alert.alert('Fehler', e?.message ?? 'Konnte nicht speichern.');
    }
  }

  // Bei jedem Fokussieren neu berechnen (z.B. nach Abhaken / Löschen).
  useFocusEffect(
    useCallback(() => {
      if (DEMO_MODE) {
        setHabitCount(DEMO_HABITS.length);
        // Summe der aktuellen Streaks über alle Habits.
        const total = DEMO_HABITS.reduce(
          (sum, h) => sum + currentStreak(h.completions),
          0,
        );
        setStreakDays(total);
        return;
      }
      (async () => {
        const { data: habitRows } = await supabase.from('habits').select('id');
        setHabitCount(habitRows?.length ?? 0);

        const { data: comps } = await supabase
          .from('habit_completions')
          .select('habit_id, completed_on');

        // Completions pro Habit gruppieren und Streaks summieren.
        const byHabit = new Map<string, string[]>();
        for (const c of comps ?? []) {
          const list = byHabit.get(c.habit_id) ?? [];
          list.push(c.completed_on);
          byHabit.set(c.habit_id, list);
        }
        let total = 0;
        byHabit.forEach((days) => {
          total += currentStreak(days);
        });
        setStreakDays(total);
      })();
    }, []),
  );

  function confirmSignOut() {
    Alert.alert('Sign out', 'Wirklich abmelden?', [
      { text: 'Abbrechen', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: signOut },
    ]);
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Profile</Text>

        {/* User-Card */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{fullName}</Text>
            <Text style={styles.email} numberOfLines={1}>
              {email}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{habitCount}</Text>
            <Text style={styles.statLabel}>HABITS</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: colors.danger }]}>
              {streakDays}
            </Text>
            <Text style={styles.statLabel}>TOTAL STREAK DAYS</Text>
          </View>
        </View>

        {/* Körperdaten */}
        <View style={styles.bodyHeader}>
          <Text style={styles.sectionLabel}>KÖRPERDATEN</Text>
          <Pressable onPress={() => (editingBody ? handleSaveBody() : setEditingBody(true))}>
            <Text style={styles.editLink}>{editingBody ? 'Speichern' : 'Bearbeiten'}</Text>
          </Pressable>
        </View>
        <View style={styles.bodyCard}>
          <View style={styles.bodyRow}>
            <Ruler size={20} color={colors.textMuted} strokeWidth={2} />
            <Text style={styles.bodyLabel}>Größe</Text>
            {editingBody ? (
              <View style={styles.bodyInputWrap}>
                <TextInput
                  style={styles.bodyInput}
                  value={height}
                  onChangeText={setHeight}
                  keyboardType="numeric"
                  placeholder="—"
                  placeholderTextColor={colors.textFaint}
                  maxLength={3}
                />
                <Text style={styles.bodyUnit}>cm</Text>
              </View>
            ) : (
              <Text style={styles.bodyValue}>{height ? `${height} cm` : '—'}</Text>
            )}
          </View>
          <View style={styles.divider} />
          <View style={styles.bodyRow}>
            <Weight size={20} color={colors.textMuted} strokeWidth={2} />
            <Text style={styles.bodyLabel}>Gewicht</Text>
            {editingBody ? (
              <View style={styles.bodyInputWrap}>
                <TextInput
                  style={styles.bodyInput}
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="numeric"
                  placeholder="—"
                  placeholderTextColor={colors.textFaint}
                  maxLength={3}
                />
                <Text style={styles.bodyUnit}>kg</Text>
              </View>
            ) : (
              <Text style={styles.bodyValue}>{weight ? `${weight} kg` : '—'}</Text>
            )}
          </View>
          <View style={styles.divider} />
          <View style={styles.bodyRow}>
            <Cake size={20} color={colors.textMuted} strokeWidth={2} />
            <Text style={styles.bodyLabel}>Alter</Text>
            {editingBody ? (
              <View style={styles.bodyInputWrap}>
                <TextInput
                  style={styles.bodyInput}
                  value={age}
                  onChangeText={setAge}
                  keyboardType="numeric"
                  placeholder="—"
                  placeholderTextColor={colors.textFaint}
                  maxLength={3}
                />
                <Text style={styles.bodyUnit}>J.</Text>
              </View>
            ) : (
              <Text style={styles.bodyValue}>{age ? `${age} Jahre` : '—'}</Text>
            )}
          </View>
        </View>

        {/* Kategorien */}
        <Text style={styles.sectionLabel}>CATEGORIES</Text>
        <View style={styles.chipWrap}>
          {CATEGORIES.map((c) => (
            <View key={c.key} style={styles.chip}>
              <View style={[styles.dot, { backgroundColor: c.color }]} />
              <Text style={styles.chipText}>{c.label}</Text>
            </View>
          ))}
        </View>

        {/* Settings */}
        <Text style={styles.sectionLabel}>SETTINGS</Text>
        <View style={styles.settingsCard}>
          <View style={styles.settingRow}>
            <Bell size={22} color={colors.text} strokeWidth={2} />
            <Text style={styles.settingLabel}>Erinnerungen</Text>
            <Switch
              value={remindersOn}
              onValueChange={setRemindersOn}
              trackColor={{ false: colors.border, true: colors.categoryHealth }}
              thumbColor={colors.text}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.settingRow}>
            <Info size={22} color={colors.text} strokeWidth={2} />
            <Text style={styles.settingLabel}>About</Text>
            <Text style={styles.settingValue}>v1.0</Text>
          </View>
        </View>
        {!remindersOn && (
          <Text style={styles.reminderHint}>
            Erinnerungen sind ausgeschaltet — du bekommst keine Benachrichtigungen.
          </Text>
        )}

        {/* Sign out */}
        <Pressable style={styles.signOut} onPress={confirmSignOut}>
          <LogOut size={22} color={colors.danger} strokeWidth={2.4} />
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xxl, paddingBottom: 120 },
  screenTitle: { ...typography.screenTitle, marginBottom: spacing.xl },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  avatar: {
    width: sizes.avatar,
    height: sizes.avatar,
    borderRadius: radius.pill,
    backgroundColor: colors.categoryPersonal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 30, fontWeight: '700', color: colors.text },
  name: { ...typography.cardTitle, fontSize: 22 },
  email: { ...typography.body, color: colors.textMuted, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.lg },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    minHeight: 110,
    justifyContent: 'center',
  },
  statNum: { fontSize: 44, fontWeight: '800', color: colors.text },
  statLabel: {
    ...typography.caption,
    fontSize: 13,
    letterSpacing: 1,
    marginTop: spacing.sm,
  },
  sectionLabel: {
    ...typography.sectionLabel,
    marginTop: spacing.xxxl,
    marginBottom: spacing.lg,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  bodyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  editLink: {
    color: colors.categoryWork,
    fontSize: 15,
    fontWeight: '700',
    marginTop: spacing.xxxl,
    marginBottom: spacing.lg,
  },
  bodyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  bodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  bodyLabel: { ...typography.body, fontSize: 17, fontWeight: '600', flex: 1 },
  bodyValue: { ...typography.body, color: colors.textMuted, fontSize: 17 },
  bodyInputWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bodyInput: {
    backgroundColor: colors.surfaceInput,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    minWidth: 56,
    textAlign: 'right',
  },
  bodyUnit: { color: colors.textMuted, fontSize: 15, fontWeight: '600', width: 28 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  chipText: { ...typography.body, fontWeight: '700' },
  settingsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  reminderHint: {
    color: colors.textFaint,
    fontSize: 13,
    marginTop: spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  settingLabel: { ...typography.body, fontSize: 18, fontWeight: '600', flex: 1 },
  settingValue: { ...typography.body, color: colors.textMuted },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: spacing.xl },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.danger + '55',
    borderRadius: radius.lg,
    paddingVertical: spacing.xl,
  },
  signOutText: { color: colors.danger, fontSize: 18, fontWeight: '700' },
});
