/** Datums-Utilities. Lokale Zeit (kein UTC-Shift beim Tageswechsel). */

/** "YYYY-MM-DD" in lokaler Zeit. */
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const WEEKDAY_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const WEEKDAY_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function weekdayShort(d: Date): string {
  return WEEKDAY_SHORT[d.getDay()];
}

export function weekdayLong(d: Date): string {
  return WEEKDAY_LONG[d.getDay()];
}

/** "Jun 1, 2026" */
export function formatLongDate(d: Date): string {
  return `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return toISODate(a) === toISODate(b);
}

/**
 * Liefert die 7 Tage der Woche (Mo–So), in der `anchor` liegt.
 * Passend zur Wochenleiste M T W T F S S aus dem Design.
 */
export function weekDays(anchor: Date): Date[] {
  const day = anchor.getDay(); // 0=So..6=Sa
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(anchor);
  monday.setDate(anchor.getDate() + mondayOffset);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

/**
 * Berechnet die aktuelle Streak (Tage in Folge) aus einer Menge erledigter Tage.
 * Zählt rückwärts ab heute. Wenn heute noch nicht erledigt ist, aber gestern,
 * läuft die Streak trotzdem weiter (heute ist ja noch nicht vorbei).
 *
 * Beispiel: erledigt an [heute, gestern, vorgestern] → Streak = 3
 *           erledigt an [gestern, vorgestern]        → Streak = 2
 *           erledigt an [vorgestern]                 → Streak = 0 (unterbrochen)
 */
export function currentStreak(completedDays: string[]): number {
  if (!completedDays.length) return 0;
  const done = new Set(completedDays);

  const cursor = new Date();
  // Wenn heute nicht erledigt ist, beim gestrigen Tag anfangen zu zählen.
  if (!done.has(toISODate(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!done.has(toISODate(cursor))) return 0;
  }

  let streak = 0;
  while (done.has(toISODate(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
