/** Motivierende Zitate. Es wird pro Tag stabil eines ausgewählt. */
export interface Quote {
  text: string;
  author: string;
}

export const QUOTES: Quote[] = [
  { text: 'Wir sind, was wir wiederholt tun.', author: 'Aristoteles' },
  { text: 'Kleine Schritte jeden Tag führen zu großen Veränderungen.', author: 'Unbekannt' },
  { text: 'Der beste Zeitpunkt anzufangen ist jetzt.', author: 'Unbekannt' },
  { text: 'Disziplin ist die Brücke zwischen Zielen und Erfolg.', author: 'Jim Rohn' },
  { text: 'Du musst nicht großartig sein, um anzufangen, aber du musst anfangen, um großartig zu werden.', author: 'Zig Ziglar' },
  { text: 'Erfolg ist die Summe kleiner Anstrengungen, Tag für Tag.', author: 'Robert Collier' },
  { text: 'Gewohnheiten formen die Zukunft, die du dir wünschst.', author: 'James Clear' },
  { text: 'Fortschritt, nicht Perfektion.', author: 'Unbekannt' },
  { text: 'Ein Tag nach dem anderen.', author: 'Unbekannt' },
  { text: 'Was du heute tust, kann dein Morgen verbessern.', author: 'Unbekannt' },
  { text: 'Die Zukunft hängt davon ab, was du heute tust.', author: 'Mahatma Gandhi' },
  { text: 'Jeder Experte war einmal ein Anfänger.', author: 'Unbekannt' },
  { text: 'Beständigkeit schlägt Intensität.', author: 'Unbekannt' },
  { text: 'Mach es heute. Dein zukünftiges Ich wird dir danken.', author: 'Unbekannt' },
];

/** Wählt anhand des Datums ein stabiles Zitat (gleiches Zitat den ganzen Tag). */
export function quoteOfTheDay(date: Date = new Date()): Quote {
  // Tagesindex seit 1970 als stabiler Seed.
  const dayIndex = Math.floor(date.getTime() / 86_400_000);
  return QUOTES[dayIndex % QUOTES.length];
}
