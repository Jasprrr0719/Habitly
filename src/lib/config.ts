/**
 * ┌─────────────────────────────────────────────────────────────┐
 * │  APP-MODUS                                                    │
 * │                                                               │
 * │  DEMO_MODE = true   → Kein Supabase/Backend nötig.           │
 * │                       Beispiel-Habits, läuft im Browser.     │
 * │                                                               │
 * │  DEMO_MODE = false  → Echter Modus mit Supabase + Login.     │
 * │                       (Backend muss eingerichtet sein.)      │
 * │                                                               │
 * │  SHOW_LOGIN_IN_DEMO = true → Login-Screen wird auch im       │
 * │                       Demo-Modus angezeigt. Nach Antippen     │
 * │                       von "Anmelden" geht es mit Demo-Daten   │
 * │                       weiter (ohne echtes Konto).            │
 * │                       → Zum Ansehen des Anmelde-Flows.       │
 * └─────────────────────────────────────────────────────────────┘
 */
export const DEMO_MODE = false;

/** Login-Screen auch im Demo-Modus zeigen (nur Optik, kein echtes Konto). */
export const SHOW_LOGIN_IN_DEMO = true;
