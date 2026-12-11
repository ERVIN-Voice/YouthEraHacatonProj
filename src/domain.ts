export type Language = 'ru' | 'kk';

export const LANGUAGE_STORAGE_KEY = 'qadam.language.v1';
export const ACTION_COUNT_STORAGE_KEY = 'qadam.self-reported-actions.v1';

export const CHOICE_TO_PATHWAY = {
  compare: 'analyst',
  inspect: 'instrumentation',
  coordinate: 'safety',
} as const;

export type ChoiceId = keyof typeof CHOICE_TO_PATHWAY;
export type PathwayId = (typeof CHOICE_TO_PATHWAY)[ChoiceId];

/** The mini-task is a preference prompt, not an aptitude test or diagnosis. */
export function pathwayForChoice(choice: string): PathwayId | null {
  if (!Object.hasOwn(CHOICE_TO_PATHWAY, choice)) return null;
  return CHOICE_TO_PATHWAY[choice as ChoiceId];
}

/**
 * Stored activity is a local, self-reported demo counter. It is never uploaded.
 * Be defensive about stale, edited, or malformed browser storage.
 */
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

/** Returns null until a real pilot has a non-zero sample size. */
export function selfReportedActionRate(actions: number, participants: number): number | null {
  const n = sanitizeActionCount(participants);
  if (n === 0) return null;
  const done = Math.min(sanitizeActionCount(actions), n);
  return Math.round((done / n) * 100);
}
