export type DigestCategory = 'tech' | 'entertainment' | 'x' | 'youtube';

export interface DigestHighlight {
  title: string;
  summary: string;
  url: string;
  category: DigestCategory;
}

export interface DigestItem {
  id: string;
  category: DigestCategory;
  categoryLabel: string;
  title: string;
  summary: string;
  url: string;
  age?: string;
  source?: string;
  creator?: string;
  duration?: string;
  views?: string;
  thumbnail?: string;
  isVideo?: boolean;
}

export interface DigestIssue {
  id: string;
  date: string;
  collectedAt: string;
  headline: string;
  totalSources: number;
  videoCount: number;
  highlights: DigestHighlight[];
  items: DigestItem[];
  rawMarkdown?: string;
}
