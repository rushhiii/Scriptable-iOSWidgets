import { DocsSidebar } from '@/components/docs/Sidebar';
import { DocsToc } from '../../../components/docs/Toc';
import { FloatingThemeToggle } from '@/components/docs/FloatingThemeToggle';
import { ContentTocToggle } from '@/components/docs/ContentTocToggle';
import { DocPageActions } from '@/components/docs/DocPageActions';
import { Shot } from '@/components/docs/Shot';
import { HomeHero } from '@/components/docs/HomeHero';
import {
  getAllDocSlugs,
  getDocBySlug,
  getDocsNavigation,
  getFirstDoc,
  getPrevNextDoc,
  slugifyHeading,
} from '@/lib/docs';
import { inferDocIconName, type DocIconName } from '@/lib/doc-icons';
import {
  Blocks,
  BookOpen,
  Download,
  FileText,
  Home,
  LayoutGrid,
  List,
  Map as MapIcon,
  Rocket,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react';
import Edit3 from '@geist-ui/icons/edit3';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import React, { isValidElement } from 'react';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';

type RouteParams = {
  slug?: string[];
};

const titleIconMap: Record<DocIconName, LucideIcon> = {
  home: Home,
  rocket: Rocket,
  download: Download,
  sliders: SlidersHorizontal,
  grid: LayoutGrid,
  list: List,
  book: BookOpen,
  blocks: Blocks,
  map: MapIcon,
  file: FileText,
};

function DocTitleIcon({ name }: { name: DocIconName }) {
  const IconComponent = titleIconMap[name];

  return <IconComponent size={34} strokeWidth={1.8} aria-hidden="true" />;
}

function normalizeDocHref(href?: string): string | undefined {
  if (!href) {
    return href;
  }

  if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
    return href;
  }

  if (/^https?:\/\//.test(href)) {
    return href;
  }

  if (!href.startsWith('/')) {
    return href;
  }

  if (href === '/docs' || href.startsWith('/docs/')) {
    return href;
  }

  // The home page (and its sections, like /#playground) is outside /docs.
  if (href === '/' || href.startsWith('/#')) {
    return href;
  }

  return `/docs${href}`;
}

function flattenText(value: React.ReactNode): string {
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map((child) => flattenText(child)).join(' ');
  }

  if (isValidElement(value)) {
    const element = value as React.ReactElement<{ children?: React.ReactNode }>;
    return flattenText(element.props.children);
  }

  return '';
}

export async function generateStaticParams(): Promise<RouteParams[]> {
  const slugs = await getAllDocSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const resolved = await params;

  const targetSlug =
    resolved.slug && resolved.slug.length > 0
      ? resolved.slug
      : (await getFirstDoc())?.slug;

  if (!targetSlug) {
    return {
      title: 'Docs',
      description: 'Documentation for Scriptable iOS Widgets.',
      alternates: {
        canonical: '/docs',
      },
    };
  }

  const doc = await getDocBySlug(targetSlug);

  if (!doc) {
    return {
      title: 'Not Found',
      description: 'The requested docs page was not found.',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonicalPath = `/docs/${doc.slugPath}`;
  const description =
    doc.description ||
    `Learn how to set up and customize ${doc.title} for Scriptable iOS Widgets.`;
  const title = `${doc.title} | Scriptable iOS Widgets`;
  const socialImage = doc.bannerImage || '/logo_light.png';

  return {
    title: doc.title,
    description,
    keywords: [
      doc.title,
      doc.section,
      'Scriptable iOS Widgets',
      'Scriptable widgets',
      'iPhone widgets',
      'Widget setup guide',
    ],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: 'article',
      url: canonicalPath,
      title,
      description,
      siteName: 'Scriptable iOS Widgets',
      images: [
        {
          url: socialImage,
          alt: `${doc.title} - Scriptable iOS Widgets`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [socialImage],
    },
  };
}

export default async function DocsPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const resolved = await params;
  const requestedSlug = resolved.slug?.filter(Boolean) || [];

  if (requestedSlug.length === 0) {
    const firstDoc = await getFirstDoc();

    if (!firstDoc) {
      notFound();
    }

    redirect(`/docs/${firstDoc.slugPath}`);
  }

  const [doc, navigation] = await Promise.all([
    getDocBySlug(requestedSlug),
    getDocsNavigation(),
  ]);

  if (!doc) {
    notFound();
  }

  const adjacent = await getPrevNextDoc(doc.slug);
  const hasToc = doc.toc.length > 0;
  const titleIcon = inferDocIconName(doc.section, doc.slugPath);
  // Each widget page opens with one screenshot slot, named after the page.
  const shotName =
    doc.slugPath.startsWith('widgets/') && doc.slugPath !== 'widgets/index'
      ? doc.slugPath.split('/').pop() ?? null
      : null;
  const githubEditBase = 'https://github.com/rushhiii/Scriptable-IOSWidgets/edit/main/docs-site/content/docs/';
  const editUrl = `${githubEditBase}${doc.sourceRelativePath}`;

  const tocIdsByBase = new Map<string, string[]>();
  for (const item of doc.toc) {
    const baseId = slugifyHeading(item.text) || 'section';
    const idsForBase = tocIdsByBase.get(baseId) ?? [];
    idsForBase.push(item.id);
    tocIdsByBase.set(baseId, idsForBase);
  }

  const headingUseCounts = new Map<string, number>();
  const fallbackUseCounts = new Map<string, number>();

  const resolveHeadingId = (headingText: string) => {
    const baseId = slugifyHeading(headingText) || 'section';

    const seenForBase = headingUseCounts.get(baseId) ?? 0;
    headingUseCounts.set(baseId, seenForBase + 1);

    const tocIds = tocIdsByBase.get(baseId);
    const tocId = tocIds?.[seenForBase];

    if (tocId) {
      return tocId;
    }

    const fallbackSeen = fallbackUseCounts.get(baseId) ?? 0;
    fallbackUseCounts.set(baseId, fallbackSeen + 1);

    return fallbackSeen === 0 ? baseId : `${baseId}-${fallbackSeen}`;
  };

  const markdownComponents: Components = {
    h2: ({ children, ...props }) => {
      const headingText = flattenText(children);
      return (
        <h2 id={resolveHeadingId(headingText)} {...props}>
          {children}
        </h2>
      );
    },
    h3: ({ children, ...props }) => {
      const headingText = flattenText(children);
      return (
        <h3 id={resolveHeadingId(headingText)} {...props}>
          {children}
        </h3>
      );
    },
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    a: ({ href, children, node, ...props }) => {
      const normalizedHref = normalizeDocHref(href);
      const isExternal = normalizedHref?.startsWith('http');

      return (
        <a
          href={normalizedHref}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noreferrer' : undefined}
          {...props}
        >
          {children}
        </a>
      );
    },
    blockquote: ({ children, ...props }) => <blockquote {...props}>{children}</blockquote>,
    pre: ({ children, ...props }) => <pre {...props}>{children}</pre>,
    code: ({ children, ...props }) => <code {...props}>{children}</code>,
    // Widget pages get one screenshot slot above the text (see below), so
    // the old showcase images from .assets are dropped. Setup screenshots,
    // such as a Notion database, still show.
    img: ({ src, alt, className, width, height }) => {
      const source = typeof src === 'string' ? src : '';
      if (source.includes('/.assets/') && !/notion-|setup|database/i.test(source)) {
        return null;
      }
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={source} alt={alt || ''} className={className} width={width} height={height} loading="lazy" />;
    },
  };

  return (
    <>
      <div
        className={`${hasToc ? 'docs-shell' : 'docs-shell docs-shell-no-toc'}${doc.bannerImage || doc.hero ? ' docs-shell-with-banner' : ''}`}
      >
        <DocsSidebar navigation={navigation} currentSlugPath={doc.slugPath} />

        {doc.hero === 'wall' ? (
          <HomeHero />
        ) : doc.bannerImage ? (
          <figure className="doc-page-banner doc-page-banner-shell">
            <img src={doc.bannerImage} alt={doc.bannerAlt || `${doc.title} banner`} loading="eager" />

            {doc.bannerCaption || doc.bannerKicker ? (
              <figcaption className="doc-page-banner-caption">
                {doc.bannerKicker ? <p className="doc-page-banner-kicker">{doc.bannerKicker}</p> : null}
                {doc.bannerCaption ? <p className="doc-page-banner-title">{doc.bannerCaption}</p> : null}
              </figcaption>
            ) : null}
          </figure>
        ) : null}

        <main className="content-panel fade-in break-anywhere">
          <article>
            <header className="doc-header">
              <div className="doc-header-top">
                <p className="doc-kicker">{doc.section}</p>
                <div className="doc-header-controls">
                  {hasToc ? <ContentTocToggle /> : null}
                  <a
                    href={editUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="doc-edit-link doc-edit-icon"
                    aria-label="Edit this page on GitHub"
                    title="Edit this page on GitHub"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"> <path d="M12 20h9" /> <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" /> </svg>
                    {/* <Edit3 aria-hidden="true" /> */}
                  </a>
                  <DocPageActions
                    slugPath={doc.slugPath}
                    className="doc-header-page-actions"
                    triggerClassName="doc-header-page-actions-trigger"
                    menuClassName="doc-header-page-actions-menu"
                    triggerLabel="Page content actions"
                  />
                </div>
              </div>

              <div className="doc-title-row">
                {titleIcon ? (
                  <span className="doc-title-icon">
                    <DocTitleIcon name={titleIcon} />
                  </span>
                ) : null}
                <h1 className="doc-title">{doc.title}</h1>
              </div>

              {doc.description ? <p className="doc-summary">{doc.description}</p> : null}
            </header>

            <div className="doc-content">
              {shotName ? <Shot name={shotName} alt={`${doc.title} widget`} /> : null}
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={markdownComponents}
              >
                {doc.body}
              </ReactMarkdown>
            </div>

            <div className="card-grid" style={{ marginTop: '2.25rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
              {adjacent.previous ? (
                <Link
                  href={`/docs/${adjacent.previous.slugPath}`}
                  className="card"
                >
                  <p className="card-meta">Previous</p>
                  <p className="card-title">{adjacent.previous.title}</p>
                </Link>
              ) : (
                <div />
              )}

              {adjacent.next ? (
                <Link
                  href={`/docs/${adjacent.next.slugPath}`}
                  className="card"
                >
                  <p className="card-meta">Next</p>
                  <p className="card-title">{adjacent.next.title}</p>
                </Link>
              ) : null}
            </div>

            {doc.updated ? (
              <p className="doc-kicker" style={{ marginTop: '1.5rem', marginBottom: 0 }}>
                Updated {doc.updated}
              </p>
            ) : null}
          </article>
        </main>

        {hasToc ? <DocsToc items={doc.toc} /> : null}
      </div>

      <FloatingThemeToggle />
    </>
  );
}
