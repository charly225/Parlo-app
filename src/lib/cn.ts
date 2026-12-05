export type ClassValue = string | false | null | undefined;

/**
 * Joins class names, skipping falsy values.
 * It does not resolve conflicts: two classes for the same property
 * (e.g. two text colors) must never be passed together.
 */
export function cn(...values: readonly ClassValue[]): string {
  return values.filter((value): value is string => typeof value === 'string' && value !== '').join(' ');
}
