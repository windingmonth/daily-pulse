export type DigestCategory = 'tech' | 'entertainment' | 'x' | 'youtube';

export interface TweetMetrics {
  likes: number;
  reposts: number;
  replies: number;
  bookmarks: number;
  quotes?: number;
  views: number;
}

export interface TweetQuote {
  authorName: string;
  authorHandle: string;
  text: string;
  url: string;
}

export interface EmbeddedTweet {
  id: string;
  url: string;
  authorName: string;
  authorHandle: string;
  authorAvatar?: string;
  authorVerified?: boolean;
  date?: string;
  text?: string;
  isArticle?: boolean;
  articleTitle?: string;
  articlePreview?: string;
  coverImage?: string;
  metrics?: TweetMetrics;
}

export interface DigestHighlight {
  title: string;
  summary: string;
  url: string;
  category: DigestCategory;
  itemId?: string;
  thumbnail?: string;
}

export interface DigestItem {
  id: string;
  category: DigestCategory;
  categoryLabel: string;
  title: string;
  summary: string;
  content: string;
  snippets?: string[];
  url: string;
  age?: string;
  source?: string;
  sourceName?: string;
  sourceIcon?: string;
  creator?: string;
  duration?: string;
  views?: string;
  thumbnail?: string;
  thumbnailSource?: 'scraped' | 'search' | 'generated';
  isVideo?: boolean;
  youtubeId?: string;
  isArticle?: boolean;
  articleTitle?: string;
  articleReadMinutes?: number;
  articleMarkdown?: string;
  authorName?: string;
  authorHandle?: string;
  authorAvatar?: string;
  authorVerified?: boolean;
  authorFollowers?: number;
  metrics?: TweetMetrics;
  photos?: string[];
  images?: string[];
  videoUrl?: string;
  quote?: TweetQuote;
  hasFullText?: boolean;
  engagementScore?: number;
}

export interface DigestIssue {
  id: string;
  date: string;
  collectedAt: string;
  headline: string;
  totalSources: number;
  xCount?: number;
  videoCount: number;
  realImageCount?: number;
  highlights: DigestHighlight[];
  items: DigestItem[];
  embeddedTweets?: Record<string, EmbeddedTweet>;
  rawMarkdown?: string;
}

export function formatCount(n?: number): string {
  if (n === undefined || n === null || Number.isNaN(n)) return '0';
  if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}
