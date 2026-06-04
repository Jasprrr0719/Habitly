import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { AppState } from 'react-native';
import { DEMO_MODE } from './config';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

if ((!supabaseUrl || !supabaseKey) && !DEMO_MODE) {
  // Bewusst lauter Fehler statt stiller Misserfolge beim Login.
  console.warn(
    '[Habitly] Supabase-Env-Variablen fehlen. Lege sie in .env an (siehe .env.example).',
  );
}

// Im Demo-Modus reichen Platzhalter — der Client wird nie wirklich aufgerufen.
const url = supabaseUrl || 'https://demo.supabase.co';
const key = supabaseKey || 'demo-key';

/**
 * SecureStore-Adapter für die Auth-Session.
 * Web fällt auf den Default (localStorage) zurück, da SecureStore dort nicht existiert.
 */
const SecureStoreAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

export const supabase = createClient(url, key, {
  auth: {
    storage: Platform.OS === 'web' ? undefined : SecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // wichtig für native: kein URL-basiertes Session-Detecting
  },
});

// Token automatisch refreshen, solange die App im Vordergrund ist.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
