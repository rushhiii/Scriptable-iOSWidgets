import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { cache } from 'react';

export type TocItem = {
  depth: 2 | 3;
  text: string;
  id: string;
};

export type DocPage = {
  slug: string[];
  slugPath: string;
  title: string;
  description: string;
  section: string;
  order: number;
  updated: string | null;
  bannerImage: string | null;
  bannerAlt: string | null;
  bannerCaption: string | null;
  bannerKicker: string | null;
  /** A page-specific hero in place of the banner, e.g. "wall" on the home page. */
  hero: string | null;
  body: string;
  toc: TocItem[];
  sourceRelativePath: string;
};

export type NavPage = Pick<DocPage, 'title' | 'description' | 'slug' | 'slugPath'>;

export type NavSection = {
  section: string;
  pages: NavPage[];
};

export type AdjacentDocs = {
  previous: { title: string; slugPath: string } | null;
  next: { title: string; slugPath: string } | null;
};

export type DocsSearchItem = {
  title: string;
  summary: string;
  headings: Array<{ depth: 2 | 3; title: string }>;
  href: string;
  section: string;
};

type Frontmatter = {
  title?: string;
  description?: string;
  section?: string;
  order?: number | string;
  updated?: string;
  toc?: boolean;
  bannerImage?: string;
  bannerAlt?: string;
  bannerCaption?: string;
  bannerKicker?: string;
  hero?: string;
  banner_image?: string;
  banner_alt?: string;
  banner_caption?: string;
  banner_kicker?: string;
};

const DOCS_ROOT = path.join(process.cwd(), 'content', 'docs');
const MARKDOWN_FILE_PATTERN = /\.(md|mdx)$/i;

async function readMarkdownFiles(dirPath: string): Promise<string[]> {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });

  const results = await Promise.all(
    entries.map(async (entry) => {
      const absolutePath = path.join(dirPath, entry.name);

      if (entry.isDirectory()) {
        return readMarkdownFiles(absolutePath);
      }

      if (entry.isFile() && MARKDOWN_FILE_PATTERN.test(absolutePath)) {
        return [absolutePath];
      }

      return [];
    })
  );

  return results.flat();
}

function normalizeSlug(relativePath: string): string[] {
  const unixStyle = relativePath.replace(/\\/g, '/').replace(MARKDOWN_FILE_PATTERN, '');
  const parts = unixStyle.split('/').filter(Boolean);

  if (parts.at(-1) === 'index') {
    parts.pop();
  }

  return parts;
}

function toTitleCase(value: string): string {
  return value
    .replace(/[-_]/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function pickFrontmatterString(...values: Array<string | undefined>): string | null {
  for (const value of values) {
    const trimmed = value?.trim();

    if (trimmed) {
      return trimmed;
    }
  }

  return null;
}

function normalizeBannerImage(value: string | null): string | null {
  if (!value) {
    return null;
  }

  if (/^(https?:\/\/|data:)/i.test(value)) {
    return value;
  }

  if (value.startsWith('/')) {
    return value;
  }

  return `/${value.replace(/^\.?\//, '')}`;
}

function stripMarkdownTokens(value: string): string {
  return value
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[(.*?)\]\((.*?)\)/g, '$1')
    .replace(/[*_~]/g, '')
    .trim();
}

function parseTagAttributes(tagBody: string): Record<string, string> {
  const attributes: Record<string, string> = {};

  for (const match of tagBody.matchAll(/([A-Za-z][A-Za-z0-9_-]*)=(?:"([^"]*)"|'([^']*)')/g)) {
    const key = match[1];
    const value = match[2] ?? match[3] ?? '';
    attributes[key] = value;
  }

  return attributes;
}

function compactWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function stripHtmlTags(value: string): string {
  return value.replace(/<[^>]+>/g, ' ');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripLegacyLayoutTags(value: string): string {
  return value
    .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, levelRaw: string, headingRaw: string) => {
      const level = Math.min(6, Math.max(1, Number(levelRaw)));
      const hashes = '#'.repeat(level);
      const heading = compactWhitespace(stripHtmlTags(String(headingRaw)));

      if (!heading) {
        return '\n';
      }

      return `\n${hashes} ${heading}\n`;
    })
    .replace(/<\/?section\b[^>]*>/gi, '\n')
    .replace(/<\/?div\b[^>]*>/gi, '\n')
    .replace(/<p\b[^>]*>/gi, '')
    .replace(/<\/p>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n');
}

function normalizeLegacyIndentation(value: string): string {
  return value
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .map((line) => {
      if (!line.trim()) {
        return '';
      }

      // Legacy MDX often includes JSX indentation that becomes a markdown code block after tags are stripped.
      return line.replace(/^[ \t]+/, '');
    })
    .join('\n');
}

function renderLegacyHero(attributesRaw: string): string {
  const attributes = parseTagAttributes(attributesRaw);
  const output: string[] = [];

  if (attributes.title) {
    output.push(`## ${attributes.title}`);
  }

  if (attributes.subtitle) {
    output.push(`**${attributes.subtitle}**`);
  }

  if (attributes.description) {
    output.push(attributes.description);
  }

  const links: string[] = [];
  if (attributes.primaryLabel && attributes.primaryHref) {
    links.push(`[${attributes.primaryLabel}](${attributes.primaryHref})`);
  }
  if (attributes.secondaryLabel && attributes.secondaryHref) {
    links.push(`[${attributes.secondaryLabel}](${attributes.secondaryHref})`);
  }

  if (links.length > 0) {
    output.push(links.join(' | '));
  }

  return output.join('\n\n').trim();
}

function renderLegacyCallout(attributesRaw: string, inner: string): string {
  const attributes = parseTagAttributes(attributesRaw);
  const allowedVariants = new Set(['note', 'warning', 'tip', 'updated', 'alert']);
  const variantCandidate = (attributes.variant || 'note').toLowerCase();
  const variant = allowedVariants.has(variantCandidate) ? variantCandidate : 'note';
  const title = compactWhitespace(attributes.title || 'Note');
  const contentLines = inner
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => compactWhitespace(stripHtmlTags(line)))
    .filter((line) => line.length > 0);

  // An <aside>, not a <div>: stripLegacyLayoutTags removes every <div> after this runs.
  const renderedLines = [
    `<aside class="callout" data-variant="${variant}">`,
    `<p class="callout-title">${escapeHtml(title)}</p>`,
  ];

  if (contentLines.length > 0) {
    renderedLines.push(`<p>${renderCalloutInline(contentLines.join(' '))}</p>`);
  }

  renderedLines.push('</aside>');

  return renderedLines.join('\n');
}

// Callout bodies are raw HTML, so markdown inside them is not parsed.
// Support the two things they need: `code` and [links](/path).
function renderCalloutInline(text: string): string {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, href: string) => `<a href="${href}">${label}</a>`);
}

function renderLegacyCards(cardBlock: string): string {
  const items: string[] = [];
  const cardPattern = /<Card([^>]*?)(?:\/>|>([\s\S]*?)<\/Card>)/g;

  for (const match of cardBlock.matchAll(cardPattern)) {
    const attributes = parseTagAttributes(match[1] ?? '');
    const title = attributes.title || 'Untitled';
    const href = attributes.href || '#';
    const meta = attributes.meta
      ? `<span class="card-meta">${escapeHtml(attributes.meta)}</span>`
      : '';
    const innerContent = compactWhitespace(stripHtmlTags(stripLegacyLayoutTags(match[2] ?? '')));
    const body = innerContent ? `<span class="card-body">${escapeHtml(innerContent)}</span>` : '';
    const text = `<span class="card-title">${escapeHtml(title)}</span>${meta}${body}`;
    const classes = ['card'];
    if (attributes.tone === 'primary') classes.push('card-primary');

    // image="time-progress" shows that widget's small size, from
    // public/overview/<image>-light.webp and -dark.webp, for the current theme.
    const image = attributes.image ? escapeHtml(attributes.image) : '';
    if (image) {
      classes.push('card-with-thumb');
      const thumb = (mode: string) =>
        `<img class="card-thumb-img card-thumb-${mode}" src="/overview/${image}-${mode}.webp" alt="" width="88" height="88" />`;
      items.push(
        `<a class="${classes.join(' ')}" href="${escapeHtml(href)}"><span class="card-thumb" aria-hidden="true">${thumb('light')}${thumb('dark')}</span><span class="card-text">${text}</span></a>`
      );
      continue;
    }

    items.push(`<a class="${classes.join(' ')}" href="${escapeHtml(href)}">${text}</a>`);
  }

  // A <nav>, not a <div>: stripLegacyLayoutTags removes every <div> after this runs.
  return ['<nav class="card-grid">', ...items, '</nav>'].join('\n');
}

function normalizeLegacyMdx(content: string): string {
  let normalized = content;

  normalized = normalized.replace(/<Hero([\s\S]*?)\/>/g, (_, attributesRaw) => {
    return `\n${renderLegacyHero(String(attributesRaw))}\n`;
  });

  normalized = normalized.replace(/<Callout([^>]*)>([\s\S]*?)<\/Callout>/g, (_, attributesRaw, inner) => {
    return `\n${renderLegacyCallout(String(attributesRaw), String(inner))}\n`;
  });

  normalized = normalized.replace(/<CardGrid>([\s\S]*?)<\/CardGrid>/g, (_, cardBlock) => {
    return `\n${renderLegacyCards(String(cardBlock))}\n`;
  });

  normalized = normalizeLegacyIndentation(stripLegacyLayoutTags(normalized))
    .replace(/<\/?(Card|CardGrid|Callout|Hero)\b[^>]*>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return normalized;
}

export function slugifyHeading(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function createHeadingIdGenerator() {
  const slugCounts = new Map<string, number>();

  return (text: string): string => {
    const baseId = slugifyHeading(text) || 'section';
    const seen = slugCounts.get(baseId) ?? 0;

    slugCounts.set(baseId, seen + 1);

    return seen === 0 ? baseId : `${baseId}-${seen}`;
  };
}

function extractToc(markdown: string): TocItem[] {
  const getHeadingId = createHeadingIdGenerator();

  return markdown
    .split('\n')
    .map((line) => line.trim())
    .map((line) => /^(##|###)\s+(.+)$/.exec(line))
    .filter((match): match is RegExpExecArray => Boolean(match))
    .map((match) => {
      const text = stripMarkdownTokens(match[2] ?? '');
      return {
        depth: match[1] === '##' ? 2 : 3,
        text,
        id: getHeadingId(text),
      };
    });
}

function normalizeRequestedSlug(parts: string[]): string {
  return parts.filter(Boolean).map((part) => decodeURIComponent(part)).join('/');
}

const loadDocs = cache(async (): Promise<DocPage[]> => {
  let filePaths: string[] = [];

  try {
    filePaths = await readMarkdownFiles(DOCS_ROOT);
  } catch {
    return [];
  }

  const docs = await Promise.all(
    filePaths.map(async (absolutePath) => {
      const rawFile = await fs.readFile(absolutePath, 'utf8');
      const { data, content } = matter(rawFile);
      const frontmatter = data as Frontmatter;
      const normalizedBody = absolutePath.endsWith('.mdx')
        ? normalizeLegacyMdx(content)
        : content.trim();

      const relativePath = path.relative(DOCS_ROOT, absolutePath);
      const slug = normalizeSlug(relativePath);
      const safeSlug = slug.length > 0 ? slug : ['home'];

      const parsedOrder = Number(frontmatter.order);
      const order = Number.isFinite(parsedOrder) ? parsedOrder : 999;
      const title = frontmatter.title?.trim() || toTitleCase(safeSlug.at(-1) || 'Untitled');

      const bannerImage = normalizeBannerImage(
        pickFrontmatterString(frontmatter.bannerImage, frontmatter.banner_image)
      );
      const bannerAlt = pickFrontmatterString(frontmatter.bannerAlt, frontmatter.banner_alt);
      const bannerCaption = pickFrontmatterString(frontmatter.bannerCaption, frontmatter.banner_caption);
      const bannerKicker = pickFrontmatterString(frontmatter.bannerKicker, frontmatter.banner_kicker);

      return {
        slug: safeSlug,
        slugPath: safeSlug.join('/'),
        title,
        description: frontmatter.description?.trim() || '',
        section: frontmatter.section?.trim() || 'General',
        order,
        updated: frontmatter.updated?.trim() || null,
        bannerImage,
        bannerAlt,
        bannerCaption,
        bannerKicker,
        hero: typeof frontmatter.hero === 'string' ? frontmatter.hero.trim() || null : null,
        sourceRelativePath: relativePath.replace(/\\/g, '/'),
        body: normalizedBody,
        toc: frontmatter.toc === false ? [] : extractToc(normalizedBody),
      } satisfies DocPage;
    })
  );

  docs.sort((a, b) => {
    if (a.section !== b.section) {
      return a.section.localeCompare(b.section);
    }

    if (a.order !== b.order) {
      return a.order - b.order;
    }

    return a.title.localeCompare(b.title);
  });

  return docs;
});

export async function getAllDocSlugs(): Promise<string[][]> {
  const docs = await loadDocs();
  return docs.map((doc) => doc.slug);
}

export async function getFirstDoc(): Promise<DocPage | null> {
  const docs = await loadDocs();
  const homeDoc = docs.find((doc) => doc.slugPath === 'home');

  if (homeDoc) {
    return homeDoc;
  }

  const gettingStartedDoc = docs.find((doc) => doc.slugPath === 'getting-started');

  if (gettingStartedDoc) {
    return gettingStartedDoc;
  }

  return docs[0] || null;
}

export async function getDocBySlug(slugParts: string[]): Promise<DocPage | null> {
  const docs = await loadDocs();
  const slugPath = normalizeRequestedSlug(slugParts);

  return docs.find((doc) => doc.slugPath === slugPath) || null;
}

const GET_STARTED_SLUGS = new Set(['home', 'getting-started', 'installation', 'usage']);
const NAV_TITLE_OVERRIDES: Record<string, string> = {
  'getting-started': 'Get Started',
};
const NAV_PAGE_RANK: Record<string, number> = {
  home: 0,
  'getting-started': 1,
  installation: 2,
  usage: 3,
  widgets: 0,
};

function getSidebarSectionLabel(doc: DocPage): string {
  if (GET_STARTED_SLUGS.has(doc.slugPath)) {
    return 'Get Started';
  }

  if (doc.section.toLowerCase() === 'widgets') {
    return 'Widgets';
  }

  return 'Resources';
}

function getSidebarSectionRank(doc: DocPage): number {
  if (GET_STARTED_SLUGS.has(doc.slugPath)) {
    return 0;
  }

  if (doc.section.toLowerCase() === 'widgets') {
    return 1;
  }

  return 2;
}

function getSidebarPageRank(doc: DocPage): number {
  return NAV_PAGE_RANK[doc.slugPath] ?? 100;
}

export async function getDocsNavigation(): Promise<NavSection[]> {
  const docs = await loadDocs();
  const sidebarDocs = [...docs].sort((a, b) => {
    const sectionRankDiff = getSidebarSectionRank(a) - getSidebarSectionRank(b);
    if (sectionRankDiff !== 0) {
      return sectionRankDiff;
    }

    const pageRankDiff = getSidebarPageRank(a) - getSidebarPageRank(b);
    if (pageRankDiff !== 0) {
      return pageRankDiff;
    }

    if (a.order !== b.order) {
      return a.order - b.order;
    }

    return a.title.localeCompare(b.title);
  });

  const sectionMap = new Map<string, NavSection>();

  for (const doc of sidebarDocs) {
    const sectionLabel = getSidebarSectionLabel(doc);
    const section = sectionMap.get(sectionLabel) || { section: sectionLabel, pages: [] };
    section.pages.push({
      title: NAV_TITLE_OVERRIDES[doc.slugPath] || doc.title,
      description: doc.description,
      slug: doc.slug,
      slugPath: doc.slugPath,
    });
    sectionMap.set(sectionLabel, section);
  }

  return Array.from(sectionMap.values());
}

export async function getPrevNextDoc(slugParts: string[]): Promise<AdjacentDocs> {
  const docs = await loadDocs();
  const slugPath = normalizeRequestedSlug(slugParts);
  const currentIndex = docs.findIndex((doc) => doc.slugPath === slugPath);

  if (currentIndex < 0) {
    return { previous: null, next: null };
  }

  const previousDoc = currentIndex > 0 ? docs[currentIndex - 1] : null;
  const nextDoc = currentIndex < docs.length - 1 ? docs[currentIndex + 1] : null;

  return {
    previous: previousDoc
      ? {
          title: previousDoc.title,
          slugPath: previousDoc.slugPath,
        }
      : null,
    next: nextDoc
      ? {
          title: nextDoc.title,
          slugPath: nextDoc.slugPath,
        }
      : null,
  };
}

export async function getDocsSearchIndex(): Promise<DocsSearchItem[]> {
  const docs = await loadDocs();

  return docs.map((doc) => {
    const href = `/docs/${doc.slugPath}`;
    const headings = doc.toc.map((heading) => ({ depth: heading.depth, title: heading.text }));
    const summary = doc.description || (headings[0]?.title ?? '');

    return {
      title: doc.title,
      summary,
      headings,
      href,
      section: doc.section,
    };
  });
}
