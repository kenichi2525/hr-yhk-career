import {
  AUTHOR,
  SITE_DESCRIPTION,
  SITE_ENGLISH_NAME,
  SITE_FULL_TITLE,
  SITE_NAME,
  SITE_URL,
} from '../config/site';

const WEBSITE_ID = `${SITE_URL}/#website`;

function getWebsiteNode() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: SITE_FULL_TITLE,
    alternateName: [SITE_NAME, SITE_ENGLISH_NAME],
    description: SITE_DESCRIPTION,
    publisher: {
      '@id': AUTHOR.id,
    },
    inLanguage: 'ja',
  };
}

function getPersonNode() {
  return {
    '@type': 'Person',
    '@id': AUTHOR.id,
    name: AUTHOR.name,
    jobTitle: AUTHOR.role,
    description: AUTHOR.bio,
    url: AUTHOR.profileUrl,
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildBreadcrumbNode(items: BreadcrumbItem[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildWebSiteGraph(breadcrumbs?: BreadcrumbItem[]) {
  const graph: Record<string, unknown>[] = [getWebsiteNode(), getPersonNode()];
  if (breadcrumbs && breadcrumbs.length > 0) {
    graph.push(buildBreadcrumbNode(breadcrumbs));
  }
  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export interface ArticleGraphInput {
  url: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt?: string;
  category: string;
  audience?: string;
  tags: string[];
  keyTakeaways?: string[];
  faq?: { question: string; answer: string }[];
  breadcrumbs: BreadcrumbItem[];
}

function resolveAudienceType(audience?: string): string {
  if (audience === '医療機関向け') {
    return '病院・クリニック・訪問看護ステーション等の医療機関の事務長・採用担当者・看護部長';
  }
  if (audience === '企業・ヘルステック向け') {
    return 'ヘルステック企業・一般企業の人事・採用担当者・事業責任者';
  }
  return '医療機関およびヘルステック・一般企業の採用責任者・人事担当者';
}

export function buildArticleGraph(input: ArticleGraphInput) {
  const articleNode: Record<string, unknown> = {
    '@type': 'Article',
    '@id': `${input.url}#article`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': input.url,
    },
    headline: input.title,
    description: input.description,
    datePublished: input.publishedAt,
    dateModified: input.updatedAt ?? input.publishedAt,
    author: getPersonNode(),
    publisher: getPersonNode(),
    isPartOf: {
      '@id': WEBSITE_ID,
    },
    articleSection: input.category,
    audience: {
      '@type': 'Audience',
      audienceType: resolveAudienceType(input.audience),
    },
    keywords: input.tags.join(', '),
    inLanguage: 'ja',
  };

  if (input.keyTakeaways && input.keyTakeaways.length > 0) {
    articleNode.abstract = input.keyTakeaways.join(' ');
  }

  const graph: Record<string, unknown>[] = [
    getWebsiteNode(),
    articleNode,
    buildBreadcrumbNode(input.breadcrumbs),
  ];

  if (input.faq && input.faq.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${input.url}#faq`,
      mainEntity: input.faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
