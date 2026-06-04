# Habitly — Habit Tracker

Minimalistischer Habit-Tracker im Dark-Mode-Design. React Native (Expo SDK 56) + Supabase + Google-Login.

> **Tiny habits. Massive change.**

## ⚡ Schnellstart (Demo-Modus — kein Backend nötig)

Zum sofortigen Angucken in **Expo Go**, ohne Login oder Supabase:

```bash
npm install --legacy-peer-deps
npm run dev
```

Dann den QR-Code mit der **Expo Go**-App scannen. Die App startet direkt mit Beispiel-Habits — du kannst durch alle Screens klicken, Habits abhaken und neue anlegen (nur lokal, wird nicht gespeichert).

Der Demo-Modus ist **standardmäßig an**. Zum echten Modus (Google-Login + Supabase) umschalten: in `src/lib/config.ts` `DEMO_MODE = false` setzen und die Schritte unter „Setup" befolgen.


## Was drin ist

- **Onboarding** mit nativem Google-Login
- **Today**: Wochenleiste, Fortschrittsring, Habits abhaken
- **New Habit**: Live-Preview, Icon-/Farb-/Kategorie-Auswahl, optionaler Reminder
- **Profile**: Stats, Kategorien, Settings, Sign out
- Backend mit **Row-Level-Security** — jeder User sieht nur seine eigenen Daten

## Tech-Stack

| Bereich      | Technologie                              |
| ------------ | ---------------------------------------- |
| App          | Expo SDK 56, React Native 0.85, React 19 |
| Navigation   | Expo Router (file-based)                 |
| Backend/Auth | Supabase (Postgres + Auth)               |
| Login        | `@react-native-google-signin` + Supabase `signInWithIdToken` |
| Icons        | lucide-react-native                      |

## Projektstruktur

```
src/
  app/
    _layout.tsx          # Root + Auth-Gate
    (auth)/onboarding.tsx
    (tabs)/index.tsx     # Today
    (tabs)/profile.tsx
    new-habit.tsx        # Modal
  components/            # HabitRow, ProgressRing
  hooks/                 # useAuth, useHabits
  lib/                   # supabase, dates, categories
  theme/                 # tokens (Design-System), icons
  types/
supabase/schema.sql      # DB-Schema + RLS
```

---

## Setup

### 1. Dependencies installieren

```bash
npm install
```

### 2. Supabase-Projekt anlegen

> Das machst du selbst in deinem eigenen Account — Accounts lege ich nicht für dich an.

1. Auf [supabase.com](https://supabase.com) ein neues Projekt erstellen.
2. Im Dashboard unter **SQL Editor** den Inhalt von `supabase/schema.sql` einfügen und ausführen. Das legt Tabellen, Trigger und alle RLS-Policies an.
3. Unter **Settings → API** die `Project URL` und den **Publishable Key** (`sb_publishable_…`) kopieren.

### 3. Google OAuth einrichten

> Auch das richtest du selbst ein — OAuth-Credentials bleiben in deiner Hand.

1. In der [Google Cloud Console](https://console.cloud.google.com) ein Projekt anlegen.
2. **APIs & Services → OAuth consent screen** konfigurieren (App-Name, Support-Mail) und veröffentlichen.
3. Unter **Credentials → Create Credentials → OAuth Client ID** drei Clients anlegen:
   - **Web** (wird als „audience" gebraucht — auch beim nativen Login)
   - **iOS** (mit deiner Bundle-ID `com.yourname.habitly`)
   - **Android** (mit Package-Name + SHA-1-Fingerprint deines Keystores)
4. Beim **Web-Client** unter *Authorized redirect URIs* die Supabase-Callback-URL eintragen:
   `https://<project-ref>.supabase.co/auth/v1/callback`
5. Im **Supabase-Dashboard → Authentication → Providers → Google**: aktivieren, alle drei Client-IDs (komma-getrennt) + das **Client Secret** des Web-Clients eintragen.

### 4. Umgebungsvariablen

`.env.example` zu `.env` kopieren und ausfüllen:

```bash
cp .env.example .env
```

```
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=...apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=...apps.googleusercontent.com
```

In `app.json` außerdem den `iosUrlScheme` des iOS-Clients eintragen (die umgedrehte Client-ID, Format `com.googleusercontent.apps.…`).

### 5. Development-Build erstellen

Google-Sign-In läuft **nicht in Expo Go** — du brauchst einen Development-Build:

```bash
# lokal
npx expo run:ios
npx expo run:android

# oder über EAS
npx eas build --profile development --platform ios
```

---

## Hinweise

- **Reminder/Push-Notifications** sind im UI vorgesehen, aber noch nicht verdrahtet (brauchen `expo-notifications` + einen published Build).
- Die **Streak-Logik** im Profil ist aktuell vereinfacht (Summe aller Completions). Echte Tag-für-Tag-Streaks lassen sich aus `habit_completions` berechnen.
- Alle Farben, Radien und Abstände stecken zentral in `src/theme/tokens.ts` — dort anpassen, nicht in einzelnen Komponenten.
