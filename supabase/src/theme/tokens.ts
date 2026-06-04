/**
 * Habitly Design Tokens
 * Abgeleitet aus den Design-Screenshots (Dark Mode, minimalistisch).
 */

export const colors = {
  // Backgrounds
  bg: '#000000', // reiner schwarzer Hintergrund
  surface: '#121212', // Cards / List-Items
  surfaceAlt: '#1A1A1A', // hellere Card (z.B. Stats, gehoverte Felder)
  surfaceInput: '#1C1C1E', // Eingabefelder
  border: '#262626', // dezente Trennlinien / Card-Border

  // Text
  text: '#FFFFFF',
  textMuted: '#8E8E93', // graue Sub-Labels ("WORK", "HABITS", Datum)
  textFaint: '#5A5A5E', // Platzhalter-Text

  // Akzent
  accent: '#FFFFFF', // primärer Button (FAB, "None"-Chip aktiv)
  danger: '#FF453A', // Sign out / Streak-Zahl

  // Kategorie-Farben (aus den Category-Chips)
  categoryMindfulness: '#F5A623', // orange
  categoryPersonal: '#9B59F6', // lila
  categoryHealth: '#2ECC8F', // grün
  categoryWork: '#3B82F6', // blau
} as const;

/** Die 12 wählbaren Habit-Farben aus dem "New Habit"-Screen (Reihenfolge wie im Grid). */
export const habitColors = [
  '#3B82F6', // blau
  '#3FB984', // grün
  '#E8A838', // gelb-orange
  '#E0504F', // rot
  '#8B5CF6', // violett
  '#E5469A', // pink-magenta
  '#4FB6D6', // hellblau
  '#7BC74D', // hellgrün
  '#EE7A35', // orange
  '#F2C84B', // gelb
  '#A78BFA', // helllila
  '#EE8FC0', // rosa
] as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18, // Standard für Cards / List-Items
  xl: 24,
  pill: 999, // Chips, FAB, Avatar
} as const;

export const typography = {
  // Große Screen-Titel ("Profile", "Monday")
  screenTitle: { fontSize: 40, fontWeight: '800' as const, color: colors.text },
  // Section-Header ("CATEGORIES", "SETTINGS", "ICON")
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700' as const,
    letterSpacing: 1.2,
    color: colors.text,
  },
  // Card-Titel ("Gym", "Jas Pr")
  cardTitle: { fontSize: 20, fontWeight: '700' as const, color: colors.text },
  body: { fontSize: 16, fontWeight: '500' as const, color: colors.text },
  // Muted Sub-Text ("WORK", "jasper.s0719@gmail.com")
  caption: { fontSize: 13, fontWeight: '600' as const, color: colors.textMuted },
} as const;

export const sizes = {
  iconTile: 52, // Icon-Quadrat in List-Item / New-Habit-Card
  iconPicker: 64, // Icon-Auswahlfelder
  colorSwatch: 56, // Farbkreise
  checkCircle: 28, // Completion-Kreis im List-Item
  fab: 64, // Floating Action Button
  avatar: 64, // Profil-Avatar
} as const;
