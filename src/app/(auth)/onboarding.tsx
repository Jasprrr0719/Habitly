import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Target, Chrome, Mail, Lock } from 'lucide-react-native';
import { colors, radius, spacing } from '../../theme/tokens';
import { useAuth } from '../../hooks/useAuth';

export default function Onboarding() {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleGoogle() {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (e: any) {
      Alert.alert('Login fehlgeschlagen', e?.message ?? 'Bitte erneut versuchen.');
    } finally {
      setLoading(false);
    }
  }

  async function handleEmail() {
    if (!email.trim() || !password) {
      Alert.alert('Fehlt', 'Bitte E-Mail und Passwort eingeben.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Passwort zu kurz', 'Mindestens 6 Zeichen.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
      } else {
        const { needsConfirm } = await signUpWithEmail(email, password);
        if (needsConfirm) {
          Alert.alert(
            'Fast geschafft',
            'Wir haben dir eine Bestätigungs-E-Mail geschickt. Bitte bestätige deine Adresse und melde dich dann an.',
          );
          setMode('signin');
        }
      }
      // Routing übernimmt der RootNavigator nach Session-Wechsel.
    } catch (e: any) {
      Alert.alert('Fehlgeschlagen', e?.message ?? 'Bitte erneut versuchen.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.top}>
          <View style={styles.appIcon}>
            <Target size={32} color={colors.bg} strokeWidth={2.5} />
          </View>
          <Text style={styles.appName}>Habitly</Text>
          <Text style={styles.tagline}>Tiny habits. Massive change.</Text>
        </View>

        <Text style={styles.headline}>
          {mode === 'signin' ? 'Willkommen zurück.' : 'Erstelle dein Konto.'}
        </Text>

        {/* E-Mail */}
        <View style={styles.field}>
          <Mail size={20} color={colors.textMuted} strokeWidth={2} />
          <TextInput
            style={styles.input}
            placeholder="E-Mail-Adresse"
            placeholderTextColor={colors.textFaint}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Passwort */}
        <View style={styles.field}>
          <Lock size={20} color={colors.textMuted} strokeWidth={2} />
          <TextInput
            style={styles.input}
            placeholder="Passwort"
            placeholderTextColor={colors.textFaint}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />
        </View>

        {/* Haupt-Button */}
        <Pressable style={styles.primaryBtn} onPress={handleEmail} disabled={loading}>
          {loading ? (
            <ActivityIndicator color={colors.bg} />
          ) : (
            <Text style={styles.primaryText}>
              {mode === 'signin' ? 'Anmelden' : 'Registrieren'}
            </Text>
          )}
        </Pressable>

        {/* Umschalter */}
        <Pressable
          onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
          style={styles.switchRow}
        >
          <Text style={styles.switchText}>
            {mode === 'signin'
              ? 'Noch kein Konto? Registrieren'
              : 'Schon ein Konto? Anmelden'}
          </Text>
        </Pressable>

        {/* Trenner */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>oder</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Google */}
        <Pressable style={styles.googleBtn} onPress={handleGoogle} disabled={loading}>
          <Chrome size={22} color={colors.text} strokeWidth={2.4} />
          <Text style={styles.googleText}>Continue with Google</Text>
        </Pressable>

        <Text style={styles.terms}>
          By continuing you agree to our terms & privacy policy.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: spacing.xxl, paddingVertical: spacing.xxxl },
  top: { marginBottom: spacing.xxxl },
  appIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.text,
    marginTop: spacing.lg,
  },
  tagline: { fontSize: 18, color: colors.textMuted, marginTop: spacing.xs },
  headline: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.xl,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceInput,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 17,
    paddingVertical: spacing.lg,
  },
  primaryBtn: {
    backgroundColor: colors.text,
    borderRadius: radius.pill,
    paddingVertical: spacing.xl,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  primaryText: { fontSize: 18, fontWeight: '700', color: colors.bg },
  switchRow: { alignItems: 'center', paddingVertical: spacing.lg },
  switchText: { color: colors.categoryWork, fontSize: 15, fontWeight: '600' },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.md,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.textMuted, fontSize: 14 },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: spacing.xl,
  },
  googleText: { fontSize: 18, fontWeight: '700', color: colors.text },
  terms: {
    textAlign: 'center',
    color: colors.textFaint,
    fontSize: 14,
    marginTop: spacing.xl,
  },
});
