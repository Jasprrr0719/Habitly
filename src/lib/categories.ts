import { colors } from '../theme/tokens';
import type { Category, CategoryKey } from '../types';

export const CATEGORIES: Category[] = [
  { key: 'mindfulness', label: 'Mindfulness', color: colors.categoryMindfulness },
  { key: 'personal', label: 'Personal', color: colors.categoryPersonal },
  { key: 'health', label: 'Health', color: colors.categoryHealth },
  { key: 'work', label: 'Work', color: colors.categoryWork },
];

export const CATEGORY_MAP: Record<CategoryKey, Category> = CATEGORIES.reduce(
  (acc, c) => ({ ...acc, [c.key]: c }),
  {} as Record<CategoryKey, Category>,
);

export function getCategory(key: CategoryKey | null): Category | null {
  return key ? CATEGORY_MAP[key] : null;
}
