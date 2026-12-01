// JSON import attributes preserve Node 26 native TS compatibility while strict casting narrows literal union fields.
import rawCatalog from '../data/catalog.json' with { type: 'json' };

export type ArticleStatus = 'published' | 'review' | 'draft' | 'archived';

export interface CatalogMeta {
  apiVersion: string;
  generatedAt: string;
  source: string;
  locale: string;
  theme: string;
}

export interface Author {
  id: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  initials: string;
  avatarColor: string;
  specialty: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
}

export interface Tag {
  id: string;
  label: string;
  slug: string;
}

export interface Series {
  id: string;
  title: string;
  slug: string;
  description: string;
}

export interface ArticleSection {
  heading: string;
  body: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: ArticleSection[];
  publishedAt: string;
  readingTime: number;
  authorId: string;
  categoryId: string;
  tagIds: string[];
  seriesId: string | null;
  seriesOrder: number | null;
  relatedIds: string[];
  status: ArticleStatus;
}

export interface CatalogData {
  meta: CatalogMeta;
  authors: Author[];
  categories: Category[];
  tags: Tag[];
  series: Series[];
  articles: Article[];
}

export interface ArticleFilterOptions {
  status?: ArticleStatus | readonly ArticleStatus[];
  categoryId?: string;
  authorId?: string;
  tagId?: string;
  seriesId?: string;
}

export interface SeriesNavigation {
  series: Series;
  currentOrder: number;
  totalParts: number;
  previous: Article | null;
  next: Article | null;
  parts: Article[];
}

export interface EnrichedArticle extends Article {
  author: Author;
  category: Category;
  tags: Tag[];
  series: Series | null;
  seriesNavigation: SeriesNavigation | null;
  relatedArticles: Article[];
}

export interface CategoryStat {
  category: Category;
  total: number;
  published: number;
}

export interface CatalogStats {
  totalArticles: number;
  totalAuthors: number;
  totalCategories: number;
  totalTags: number;
  totalSeries: number;
  articlesInSeries: number;
  byStatus: Record<ArticleStatus, number>;
  byCategory: Record<string, number>;
  categoryBreakdown: CategoryStat[];
}

export const catalogData: CatalogData = rawCatalog as unknown as CatalogData;

function buildIndex<T>(items: readonly T[], keySelector: (item: T) => string): ReadonlyMap<string, T> {
  const map = new Map<string, T>();
  for (const item of items) {
    map.set(keySelector(item), item);
  }
  return map;
}

const authorsById = buildIndex(catalogData.authors, (item) => item.id);
const authorsBySlug = buildIndex(catalogData.authors, (item) => item.slug);
const categoriesById = buildIndex(catalogData.categories, (item) => item.id);
const categoriesBySlug = buildIndex(catalogData.categories, (item) => item.slug);
const tagsById = buildIndex(catalogData.tags, (item) => item.id);
const tagsBySlug = buildIndex(catalogData.tags, (item) => item.slug);
const seriesById = buildIndex(catalogData.series, (item) => item.id);
const seriesBySlug = buildIndex(catalogData.series, (item) => item.slug);
const articlesById = buildIndex(catalogData.articles, (item) => item.id);
const articlesBySlug = buildIndex(catalogData.articles, (item) => item.slug);

function comparePublishedDesc(a: Article, b: Article): number {
  if (a.publishedAt !== b.publishedAt) {
    return b.publishedAt.localeCompare(a.publishedAt);
  }
  return a.id.localeCompare(b.id);
}

function compareSeriesOrderAsc(a: Article, b: Article): number {
  const orderA = a.seriesOrder ?? Number.MAX_SAFE_INTEGER;
  const orderB = b.seriesOrder ?? Number.MAX_SAFE_INTEGER;
  if (orderA !== orderB) {
    return orderA - orderB;
  }
  return a.id.localeCompare(b.id);
}

function matchesStatus(
  article: Article,
  statusFilter: ArticleStatus | readonly ArticleStatus[] | undefined,
): boolean {
  if (!statusFilter) {
    return true;
  }
  if (typeof statusFilter === 'string') {
    return article.status === statusFilter;
  }
  return statusFilter.includes(article.status);
}

function resolveArticle(articleOrId: Article | string): Article | undefined {
  if (typeof articleOrId !== 'string') {
    return articleOrId;
  }
  return articlesById.get(articleOrId) ?? articlesBySlug.get(articleOrId);
}

function requireEntity<T>(map: ReadonlyMap<string, T>, id: string, entityLabel: string, articleId: string): T {
  const found = map.get(id);
  if (!found) {
    throw new Error(`Referencia inválida: ${entityLabel} "${id}" no existe (artículo "${articleId}").`);
  }
  return found;
}

/**
 * Returns metadata describing the simulated CMS catalog payload.
 */
export function getCatalogMeta(): CatalogMeta {
  return catalogData.meta;
}

/**
 * Returns all articles matching the optional filter criteria, sorted by publication date descending.
 */
export function getAllArticles(options: ArticleFilterOptions = {}): Article[] {
  const { status, categoryId, authorId, tagId, seriesId } = options;

  return catalogData.articles
    .filter((article) => {
      if (!matchesStatus(article, status)) return false;
      if (categoryId && article.categoryId !== categoryId) return false;
      if (authorId && article.authorId !== authorId) return false;
      if (tagId && !article.tagIds.includes(tagId)) return false;
      if (seriesId && article.seriesId !== seriesId) return false;
      return true;
    })
    .sort(comparePublishedDesc);
}

/**
 * Finds an article by its unique ID.
 */
export function getArticleById(id: string): Article | undefined {
  return articlesById.get(id);
}

/**
 * Finds an article by its unique URL slug.
 */
export function getArticleBySlug(slug: string): Article | undefined {
  return articlesBySlug.get(slug);
}

/**
 * Resolves related articles for a given article or article ID, excluding self-references and missing IDs.
 */
export function getRelatedArticles(articleOrId: Article | string): Article[] {
  const article = resolveArticle(articleOrId);
  if (!article) {
    return [];
  }

  const seen = new Set<string>();
  const related: Article[] = [];

  for (const relatedId of article.relatedIds) {
    if (relatedId === article.id || seen.has(relatedId)) {
      continue;
    }
    const target = articlesById.get(relatedId);
    if (target) {
      seen.add(relatedId);
      related.push(target);
    }
  }

  return related;
}

/**
 * Returns all articles written by an author identified by ID or slug, sorted newest first.
 */
export function getArticlesByAuthor(
  authorIdOrSlug: string,
  options: Pick<ArticleFilterOptions, 'status'> = {},
): Article[] {
  const author = authorsById.get(authorIdOrSlug) ?? authorsBySlug.get(authorIdOrSlug);
  if (!author) {
    return [];
  }

  return getAllArticles({
    authorId: author.id,
    status: options.status,
  });
}

/**
 * Returns all articles belonging to a series identified by ID or slug, ordered sequentially by seriesOrder.
 */
export function getArticlesBySeries(
  seriesIdOrSlug: string,
  options: Pick<ArticleFilterOptions, 'status'> = {},
): Article[] {
  const targetSeries = seriesById.get(seriesIdOrSlug) ?? seriesBySlug.get(seriesIdOrSlug);
  if (!targetSeries) {
    return [];
  }

  return catalogData.articles
    .filter((article) => article.seriesId === targetSeries.id && matchesStatus(article, options.status))
    .sort(compareSeriesOrderAsc);
}

/**
 * Computes previous/next navigation metadata for an article that belongs to an editorial series.
 */
export function getSeriesNavigation(
  articleOrId: Article | string,
  options: Pick<ArticleFilterOptions, 'status'> = {},
): SeriesNavigation | null {
  const article = resolveArticle(articleOrId);
  if (!article || !article.seriesId) {
    return null;
  }

  const targetSeries = requireEntity(seriesById, article.seriesId, 'series', article.id);
  const parts = getArticlesBySeries(targetSeries.id, options);
  const currentIndex = parts.findIndex((part) => part.id === article.id);

  if (currentIndex === -1) {
    return null;
  }

  return {
    series: targetSeries,
    currentOrder: article.seriesOrder ?? currentIndex + 1,
    totalParts: parts.length,
    previous: currentIndex > 0 ? parts[currentIndex - 1] : null,
    next: currentIndex < parts.length - 1 ? parts[currentIndex + 1] : null,
    parts,
  };
}

/**
 * Resolves an article by slug or ID along with its full relational graph (author, category, tags, series, related).
 */
export function getEnrichedArticle(slugOrId: string): EnrichedArticle | null {
  const article = articlesBySlug.get(slugOrId) ?? articlesById.get(slugOrId);
  if (!article) {
    return null;
  }

  const author = requireEntity(authorsById, article.authorId, 'author', article.id);
  const category = requireEntity(categoriesById, article.categoryId, 'category', article.id);
  const tags = article.tagIds.map((tagId) => requireEntity(tagsById, tagId, 'tag', article.id));
  const targetSeries = article.seriesId
    ? requireEntity(seriesById, article.seriesId, 'series', article.id)
    : null;
  const seriesNavigation = targetSeries ? getSeriesNavigation(article) : null;
  const relatedArticles = getRelatedArticles(article);

  return {
    ...article,
    author,
    category,
    tags,
    series: targetSeries,
    seriesNavigation,
    relatedArticles,
  };
}

/**
 * Computes aggregate counts across editorial statuses, categories, and catalog entities.
 */
export function getCatalogStats(): CatalogStats {
  const byStatus: Record<ArticleStatus, number> = {
    published: 0,
    review: 0,
    draft: 0,
    archived: 0,
  };

  const byCategory: Record<string, number> = {};
  const publishedByCategory: Record<string, number> = {};

  for (const category of catalogData.categories) {
    byCategory[category.id] = 0;
    publishedByCategory[category.id] = 0;
  }

  let articlesInSeries = 0;

  for (const article of catalogData.articles) {
    byStatus[article.status] += 1;

    if (article.categoryId in byCategory) {
      byCategory[article.categoryId] += 1;
      if (article.status === 'published') {
        publishedByCategory[article.categoryId] += 1;
      }
    }

    if (article.seriesId !== null) {
      articlesInSeries += 1;
    }
  }

  const categoryBreakdown: CategoryStat[] = catalogData.categories.map((category) => ({
    category,
    total: byCategory[category.id] ?? 0,
    published: publishedByCategory[category.id] ?? 0,
  }));

  return {
    totalArticles: catalogData.articles.length,
    totalAuthors: catalogData.authors.length,
    totalCategories: catalogData.categories.length,
    totalTags: catalogData.tags.length,
    totalSeries: catalogData.series.length,
    articlesInSeries,
    byStatus,
    byCategory,
    categoryBreakdown,
  };
}

/**
 * Returns all editorial authors.
 */
export function getAllAuthors(): Author[] {
  return [...catalogData.authors];
}

/**
 * Finds an author by ID.
 */
export function getAuthorById(id: string): Author | undefined {
  return authorsById.get(id);
}

/**
 * Finds an author by slug.
 */
export function getAuthorBySlug(slug: string): Author | undefined {
  return authorsBySlug.get(slug);
}

/**
 * Returns all editorial categories.
 */
export function getAllCategories(): Category[] {
  return [...catalogData.categories];
}

/**
 * Finds a category by ID.
 */
export function getCategoryById(id: string): Category | undefined {
  return categoriesById.get(id);
}

/**
 * Finds a category by slug.
 */
export function getCategoryBySlug(slug: string): Category | undefined {
  return categoriesBySlug.get(slug);
}

/**
 * Returns all cross-cutting tags.
 */
export function getAllTags(): Tag[] {
  return [...catalogData.tags];
}

/**
 * Finds a tag by ID.
 */
export function getTagById(id: string): Tag | undefined {
  return tagsById.get(id);
}

/**
 * Finds a tag by slug.
 */
export function getTagBySlug(slug: string): Tag | undefined {
  return tagsBySlug.get(slug);
}

/**
 * Returns all editorial series.
 */
export function getAllSeries(): Series[] {
  return [...catalogData.series];
}

/**
 * Finds an editorial series by ID.
 */
export function getSeriesById(id: string): Series | undefined {
  return seriesById.get(id);
}

/**
 * Finds an editorial series by slug.
 */
export function getSeriesBySlug(slug: string): Series | undefined {
  return seriesBySlug.get(slug);
}
