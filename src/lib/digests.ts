import fs from 'node:fs';
import path from 'node:path';
import type { DigestCategory, DigestIssue, DigestItem } from './types';

const DIGESTS_DIR = path.join(process.cwd(), 'content', 'digests');

export const CATEGORY_META: Record<
  DigestCategory,
  { label: string; shortLabel: string; badgeClass: string; dotClass: string }
> = {
  tech: {
    label: '科技与 AI',
    shortLabel: '科技 AI',
    badgeClass:
      'bg-blue-50 text-blue-700 ring-blue-200/80 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800/60',
    dotClass: 'bg-blue-500',
  },
  entertainment: {
    label: '娱乐与文化',
    shortLabel: '娱乐文化',
    badgeClass:
      'bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/60',
    dotClass: 'bg-rose-500',
  },
  x: {
    label: 'X 热门讨论',
    shortLabel: 'X 讨论',
    badgeClass:
      'bg-zinc-100 text-zinc-700 ring-zinc-300/80 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700',
    dotClass: 'bg-zinc-900 dark:bg-zinc-100',
  },
  youtube: {
    label: 'YouTube 热门视频',
    shortLabel: 'YouTube',
    badgeClass:
      'bg-red-50 text-red-700 ring-red-200/80 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800/60',
    dotClass: 'bg-red-500',
  },
};

export function loadAllDigests(): DigestIssue[] {
  if (!fs.existsSync(DIGESTS_DIR)) return [];
  const files = fs
    .readdirSync(DIGESTS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .reverse();

  const issues: DigestIssue[] = [];
  for (const file of files) {
    try {
      const fullPath = path.join(DIGESTS_DIR, file);
      const raw = fs.readFileSync(fullPath, 'utf-8');
      const parsed = JSON.parse(raw) as DigestIssue;
      if (parsed && parsed.id && Array.isArray(parsed.items)) {
        issues.push(parsed);
      }
    } catch {
      // Skip malformed JSON files so one bad commit never breaks the build
    }
  }
  return issues;
}

export function findArticle(
  issueId: string,
  itemId: string,
): { issue: DigestIssue; item: DigestItem; related: DigestItem[] } | null {
  const issues = loadAllDigests();
  const issue = issues.find((i) => i.id === issueId);
  if (!issue) return null;
  const item = issue.items.find((it) => it.id === itemId);
  if (!item) return null;
  const related = issue.items
    .filter((it) => it.id !== item.id && it.category === item.category)
    .slice(0, 3);
  return { issue, item, related };
}
