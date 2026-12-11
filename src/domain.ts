export type Language = 'ru' | 'kk';

export const LANGUAGE_STORAGE_KEY = 'qadam.language.v2';
export const ACTION_COUNT_STORAGE_KEY = 'qadam.local-actions.v2';

export type InterestId = 'build' | 'digital' | 'science' | 'create' | 'communicate' | 'move';

export type TaggedOpportunity = {
  tags: InterestId[];
  featured?: boolean;
};

/** Empty selection means 'show the complete local catalog'. */
export function filterOpportunities<T extends TaggedOpportunity>(
  opportunities: T[],
  interests: InterestId[],
): T[] {
  if (interests.length === 0) return opportunities;
  const selected = new Set(interests);
  return opportunities.filter((opportunity) => opportunity.featured || opportunity.tags.some((tag) => selected.has(tag)));
}

export function toggleInterest(interests: InterestId[], id: InterestId): InterestId[] {
  return interests.includes(id) ? interests.filter((interest) => interest !== id) : [...interests, id];
}

export function sanitizeActionCount(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 0) return 0;
  return Math.min(parsed, 1_000_000);
}

export function readActionCount(raw: string | null): number {
  if (raw === null || raw.trim() === '') return 0;
  try {
    return sanitizeActionCount(JSON.parse(raw) as unknown);
  } catch {
    return 0;
  }
}

export function addActionCount(count: number): number {
  return Math.min(sanitizeActionCount(count) + 1, 1_000_000);
}
