export type Mode = 'accessible' | 'inaccessible';

export const DEFAULT_MODE: Mode = 'accessible';
export const MODE_PARAM = 'mode';
export const MODE_STORAGE_KEY = 'greenbasket:mode';

export function isMode(value: unknown): value is Mode {
  return value === 'accessible' || value === 'inaccessible';
}

/**
 * Decide the starting mode. Precedence: URL `?mode=` param, then the stored
 * preference, then the default. Invalid values are ignored.
 */
export function resolveMode(search: string, stored: string | null): Mode {
  const fromUrl = new URLSearchParams(search).get(MODE_PARAM);
  if (isMode(fromUrl)) return fromUrl;
  if (isMode(stored)) return stored;
  return DEFAULT_MODE;
}

/**
 * Return the search string that reflects `mode`. The default mode is
 * represented by the absence of the param so clean URLs stay clean.
 */
export function searchForMode(search: string, mode: Mode): string {
  const params = new URLSearchParams(search);
  if (mode === DEFAULT_MODE) params.delete(MODE_PARAM);
  else params.set(MODE_PARAM, mode);
  const next = params.toString();
  return next ? `?${next}` : '';
}
