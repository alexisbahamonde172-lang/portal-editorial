const EXTERNAL_OR_SPECIAL_URL_RE = /^(?:[a-z][a-z\d+\-.]*:|\/\/)/i;

/**
 * Normalizes a base URL into a leading-slash prefix without trailing slash (or empty string for root `/`).
 */
export function normalizeBasePrefix(base: string = import.meta.env.BASE_URL): string {
  const trimmed = base.trim();
  if (!trimmed || trimmed === '/') {
    return '';
  }

  const withoutTrailing = trimmed.replace(/\/+$/, '');
  if (!withoutTrailing || withoutTrailing === '/') {
    return '';
  }

  return withoutTrailing.startsWith('/') ? withoutTrailing : `/${withoutTrailing}`;
}

/**
 * Prefixes an internal path with the configured Astro `BASE_URL` without duplicating it.
 * Preserves external URLs, protocol-relative URLs, and pure hash fragments.
 */
export function withBase(path: string, base: string = import.meta.env.BASE_URL): string {
  if (!path || path.startsWith('#') || EXTERNAL_OR_SPECIAL_URL_RE.test(path)) {
    return path;
  }

  const basePrefix = normalizeBasePrefix(base);
  const normalizedTarget = path.startsWith('/') ? path : `/${path}`;

  if (!basePrefix) {
    return normalizedTarget;
  }

  if (normalizedTarget === basePrefix) {
    return `${basePrefix}/`;
  }

  if (
    normalizedTarget.startsWith(`${basePrefix}/`) ||
    normalizedTarget.startsWith(`${basePrefix}?`) ||
    normalizedTarget.startsWith(`${basePrefix}#`)
  ) {
    return normalizedTarget;
  }

  return `${basePrefix}${normalizedTarget}`;
}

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
 * Strips the configured Astro `BASE_URL` prefix from a pathname so route comparisons stay app-relative.
 */
export function stripBase(path: string, base: string = import.meta.env.BASE_URL): string {
  const basePrefix = normalizeBasePrefix(base);
  const pathOnly = path.split(/[?#]/)[0] ?? '/';
  const normalized = normalizePath(pathOnly);

  if (!basePrefix) {
    return normalized;
  }

  if (normalized === basePrefix) {
    return '/';
  }

  if (normalized.startsWith(`${basePrefix}/`)) {
    return normalized.slice(basePrefix.length) || '/';
  }

  return normalized;
}

/**
 * Determines whether a navigation item matches the active route.
 */
export function isActivePath(
  currentPath: string,
  targetHref: string,
  base: string = import.meta.env.BASE_URL,
): boolean {
  const current = stripBase(currentPath, base);
  const target = stripBase(targetHref, base);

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
