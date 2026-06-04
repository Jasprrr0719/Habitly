import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { DEMO_MODE, SHOW_LOGIN_IN_DEMO } from '../lib/config';

// Google-Sign-In nur außerhalb des Demo-Modus laden.
// (Statischer Import würde Expo Go beim Start belasten; lazy require vermeidet das.)
let GoogleSignin: any = null;
let statusCodes: any = {};
if (!DEMO_MODE) {
  const g = require('@react-native-google-signin/google-signin');
  GoogleSignin = g.GoogleSignin;
  statusCodes = g.statusCodes;
}

type AuthState = {
  session: Session | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<{ needsConfirm: boolean }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

// Wird einmalig konfiguriert. Die webClientId kommt aus der Google Cloud Console
// (OAuth Web Client) und ist NICHT geheim — sie darf im Client liegen.
// Im Demo-Modus überspringen, damit Expo Go nicht am nativen Modul scheitert.
if (!DEMO_MODE) {
  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    scopes: ['profile', 'email'],
  });
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (DEMO_MODE) {
      // Im Demo-Modus: wenn der Login-Screen gezeigt werden soll, starten wir
      // OHNE Session (Login erscheint). Sonst direkt "eingeloggt".
      if (SHOW_LOGIN_IN_DEMO) {
        setSession(null);
      } else {
        setSession({ user: { id: 'demo-user' } } as unknown as Session);
      }
      setLoading(false);
      return;
    }

    // Bestehende Session beim Start laden.
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    // Auf Login/Logout reagieren.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (DEMO_MODE) {
      // Demo: simulierte Anmeldung, kein echtes Google.
      setSession({ user: { id: 'demo-user' } } as unknown as Session);
      return;
    }
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.data?.idToken;

      if (!idToken) {
        throw new Error('Kein ID-Token von Google erhalten.');
      }

      // Google-Token serverseitig durch Supabase verifizieren lassen.
      const { error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: idToken,
      });

      if (error) throw error;
    } catch (err: any) {
      if (err?.code === statusCodes.SIGN_IN_CANCELLED) {
        return; // User hat abgebrochen — kein Fehler.
      }
      console.error('[Habitly] Google-Login fehlgeschlagen:', err);
      throw err;
    }
  }, []);

  const signOut = useCallback(async () => {
    if (DEMO_MODE) {
      setSession(null); // Demo: zurück zum Login-Screen.
      return;
    }
    try {
      await GoogleSignin.signOut();
    } catch {
      // ignorieren — Supabase-Logout ist die Quelle der Wahrheit
    }
    await supabase.auth.signOut();
  }, []);

  // E-Mail + Passwort: Anmelden
  const signInWithEmail = useCallback(async (email: string, password: string) => {
    if (DEMO_MODE) {
      // Demo: jede Eingabe wird akzeptiert, simulierte Session.
      setSession({ user: { id: 'demo-user', email } } as unknown as Session);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
  }, []);

  // E-Mail + Passwort: Registrieren.
  // Gibt zurück, ob noch eine E-Mail-Bestätigung nötig ist.
  const signUpWithEmail = useCallback(async (email: string, password: string) => {
    if (DEMO_MODE) {
      // Demo: direkt "registriert" und eingeloggt.
      setSession({ user: { id: 'demo-user', email } } as unknown as Session);
      return { needsConfirm: false };
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    // Wenn keine Session zurückkommt, muss die E-Mail erst bestätigt werden.
    return { needsConfirm: !data.session };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth muss innerhalb von <AuthProvider> stehen');
  return ctx;
}
