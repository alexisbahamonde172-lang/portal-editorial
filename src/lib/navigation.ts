/**
 * Normalizes a URL pathname by stripping trailing slashes while preserving root `/`.
 */
export function normalizePath(path: string): string {
  if (!path || path === '/') {
    return '/';
  }

  const trimmed = path.replace(/\/+$/, '');
  return trimmed || '/';
}

/**
 * Determines whether a navigation item matches the active route.
 */
export function isActivePath(currentPath: string, targetHref: string): boolean {
  const current = normalizePath(currentPath);
  const target = normalizePath(targetHref);

  if (target === '/') {
    return current === '/';
  }

  return current === target || current.startsWith(`${target}/`);
}

/**
 * Formats an editorial publication date in Spanish long format.
 * Parses date-only ISO strings (YYYY-MM-DD) in UTC to avoid day shifts across timezones.
 */
export function formatEditorialDate(date: Date | string): string {
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const parsedUtc = new Date(`${date}T00:00:00Z`);
    return new Intl.DateTimeFormat('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(parsedUtc);
  }

  const parsed = typeof date === 'string' ? new Date(date) : date;

  return new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(parsed);
}
