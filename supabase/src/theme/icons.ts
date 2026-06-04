/**
 * Habit-Icons (Lucide). Die Keys werden in der DB gespeichert,
 * sodass das Icon stabil bleibt, auch wenn sich das Set erweitert.
 * Reihenfolge entspricht dem Icon-Picker im "New Habit"-Screen.
 */
import {
  Activity,
  Heart,
  BookOpen,
  Coffee,
  Droplet,
  Feather,
  Dumbbell,
  Moon,
  Brain,
  Footprints,
  PenLine,
  Apple,
  type LucideIcon,
} from 'lucide-react-native';

export const HABIT_ICONS: Record<string, LucideIcon> = {
  activity: Activity,
  heart: Heart,
  book: BookOpen,
  coffee: Coffee,
  droplet: Droplet,
  feather: Feather,
  dumbbell: Dumbbell,
  moon: Moon,
  brain: Brain,
  footprints: Footprints,
  pen: PenLine,
  apple: Apple,
};

export const HABIT_ICON_KEYS = Object.keys(HABIT_ICONS);
export const DEFAULT_ICON = 'activity';

export function getHabitIcon(key: string | null | undefined): LucideIcon {
  return HABIT_ICONS[key ?? DEFAULT_ICON] ?? HABIT_ICONS[DEFAULT_ICON];
}
