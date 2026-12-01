import type { Article, ArticleStatus, EnrichedArticle } from './catalog';

export type ViewMode = 'reader' | 'editorial';

export type SortOption = 'recent' | 'reading-asc' | 'reading-desc' | 'alpha';

export interface StatusMeta {
  label: string;
  pluralLabel: string;
  badgeClass: string;
  dotClass: string;
  metricTextClass: string;
}

/**
 * Normalizes strings for accent-insensitive, case-insensitive search and sorting.
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export const STATUS_META: Record<ArticleStatus, StatusMeta> = {
  published: {
    label: 'Publicado',
    pluralLabel: 'Publicados',
    badgeClass: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
    dotClass: 'bg-emerald-400',
    metricTextClass: 'text-emerald-300',
  },
  review: {
    label: 'En revisión',
    pluralLabel: 'En revisión',
    badgeClass: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
    dotClass: 'bg-amber-400',
    metricTextClass: 'text-amber-300',
  },
  draft: {
    label: 'Borrador',
    pluralLabel: 'Borradores',
    badgeClass: 'border-sky-500/35 bg-sky-500/15 text-sky-300',
    dotClass: 'bg-sky-400',
    metricTextClass: 'text-sky-300',
  },
  archived: {
    label: 'Archivado',
    pluralLabel: 'Archivados',
    badgeClass: 'border-zinc-400/35 bg-zinc-500/20 text-zinc-200',
    dotClass: 'bg-zinc-400',
    metricTextClass: 'text-zinc-200',
  },
};

export const SORT_OPTIONS: readonly { value: SortOption; label: string }[] = [
  { value: 'recent', label: 'Más recientes' },
  { value: 'reading-asc', label: 'Lectura más breve' },
  { value: 'reading-desc', label: 'Lectura más extensa' },
  { value: 'alpha', label: 'Alfabético (A–Z)' },
];

/**
 * Counts articles grouped by workflow status.
 */
export function countArticlesByStatus(articles: readonly Article[]): Record<ArticleStatus, number> {
  const counts: Record<ArticleStatus, number> = {
    published: 0,
    review: 0,
    draft: 0,
    archived: 0,
  };

  for (const article of articles) {
    counts[article.status] += 1;
  }

  return counts;
}

/**
 * Computes human-readable reasons explaining why two articles are related.
 */
export function getRelationReasons(source: EnrichedArticle, target: EnrichedArticle): string[] {
  const reasons: string[] = [];

  if (source.series && target.series && source.series.id === target.series.id) {
    reasons.push(`Misma serie · Parte ${target.seriesOrder}`);
  }

  if (source.category.id === target.category.id) {
    reasons.push(`Misma categoría: ${source.category.name}`);
  }

  const sourceTagIds = new Set(source.tags.map((tag) => tag.id));
  const sharedTags = target.tags.filter((tag) => sourceTagIds.has(tag.id));

  if (sharedTags.length === 1) {
    reasons.push(`Etiqueta en común: #${sharedTags[0].label}`);
  } else if (sharedTags.length > 1) {
    reasons.push(`Etiquetas en común: ${sharedTags.map((tag) => `#${tag.label}`).join(', ')}`);
  }

  if (reasons.length === 0 && source.author.id === target.author.id) {
    reasons.push(`Mismo autor: ${source.author.name}`);
  }

  if (reasons.length === 0) {
    reasons.push('Lectura complementaria recomendada');
  }

  return reasons;
}

/**
 * Sums total reading time in minutes across a list of articles.
 */
export function getTotalReadingTime(articles: readonly Pick<Article, 'readingTime'>[]): number {
  return articles.reduce((total, article) => total + article.readingTime, 0);
}
