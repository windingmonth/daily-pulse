'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  FileText,
  Flame,
  Moon,
  Play,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import CoverImage from '@/components/CoverImage';
import type { DigestCategory, DigestIssue, DigestItem } from '@/lib/types';

type FilterTab = 'all' | DigestCategory;

const TABS: Array<{ key: FilterTab; label: string }> = [
  { key: 'all', label: '精选总览' },
  { key: 'tech', label: '科技与 AI' },
  { key: 'entertainment', label: '娱乐与文化' },
  { key: 'x', label: 'X 热门讨论' },
  { key: 'youtube', label: 'YouTube 视频' },
];

const BADGE_CLASS: Record<DigestCategory, string> = {
  tech: 'bg-blue-50 text-blue-700 ring-blue-200/80 dark:bg-blue-950/70 dark:text-blue-300 dark:ring-blue-800/70',
  entertainment:
    'bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-950/70 dark:text-rose-300 dark:ring-rose-800/70',
  x: 'bg-zinc-100 text-zinc-800 ring-zinc-300/80 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700',
  youtube:
    'bg-red-50 text-red-700 ring-red-200/80 dark:bg-red-950/70 dark:text-red-300 dark:ring-red-800/70',
};

const LABEL_MAP: Record<DigestCategory, string> = {
  tech: '科技与 AI',
  entertainment: '娱乐与文化',
  x: 'X 讨论',
  youtube: 'YouTube',
};

function BriefingText({
  markdown,
  issueId,
  items,
}: {
  markdown: string;
  issueId: string;
  items: DigestItem[];
}) {
  const lines = markdown.replace(/^---[\s\S]*?---\s*/, '').split('\n');

  const renderInline = (text: string) => {
    const tokens = text.split(/(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*)/g);
    return tokens.map((tok, i) => {
      const link = tok.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (link) {
        const internal = items.find((it) => it.url === link[2]);
        if (internal) {
          return (
            <Link
              key={i}
              href={`/articles/${issueId}/${internal.id}`}
              className="font-medium text-orange-600 underline decoration-orange-300 underline-offset-2 hover:text-orange-700 dark:text-orange-400"
            >
              站内详情
            </Link>
          );
        }
        return (
          <a
            key={i}
            href={link[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-500 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-800 dark:text-zinc-400"
          >
            {link[1]}
          </a>
        );
      }
      const bold = tok.match(/^\*\*([^*]+)\*\*$/);
      if (bold) {
        return (
          <strong key={i} className="font-semibold text-zinc-900 dark:text-zinc-50">
            {bold[1]}
          </strong>
        );
      }
      return <span key={i}>{tok}</span>;
    });
  };

  return (
    <div className="space-y-2.5 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith('# ')) {
          return (
            <h2 key={idx} className="pt-2 font-serif text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {trimmed.slice(2)}
            </h2>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={idx} className="pt-4 font-serif text-xl font-bold text-zinc-900 dark:text-zinc-50">
              {trimmed.slice(3)}
            </h3>
          );
        }
        if (trimmed.startsWith('### ')) {
          return (
            <h4
              key={idx}
              className="border-b border-zinc-200 pb-1 pt-4 text-base font-semibold text-zinc-900 dark:border-zinc-800 dark:text-zinc-50"
            >
              {trimmed.slice(4)}
            </h4>
          );
        }
        if (/^[-*]\s+/.test(trimmed)) {
          return (
            <div key={idx} className="flex gap-2 pl-2">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
              <div>{renderInline(trimmed.replace(/^[-*]\s+/, ''))}</div>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(trimmed)) {
          return (
            <p key={idx} className="pl-1">
              {renderInline(trimmed)}
            </p>
          );
        }
        return <p key={idx}>{renderInline(trimmed)}</p>;
      })}
    </div>
  );
}

function EditorialCard({ item, issueId }: { item: DigestItem; issueId: string }) {
  return (
    <Link
      href={`/articles/${issueId}/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-[0_12px_30px_-12px_rgba(0,0,0,0.12)] dark:border-zinc-800/90 dark:bg-zinc-900/80 dark:hover:border-zinc-700"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        <CoverImage
          src={item.thumbnail}
          alt={item.title}
          category={item.category}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <span
          className={`absolute left-3 top-3 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-sm backdrop-blur-md ring-1 ring-inset ${BADGE_CLASS[item.category]}`}
        >
          {LABEL_MAP[item.category]}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          {item.sourceIcon && (
            <img
              src={item.sourceIcon}
              alt=""
              referrerPolicy="no-referrer"
              className="h-4 w-4 rounded-sm object-cover"
            />
          )}
          <span className="truncate font-medium">{item.sourceName || item.source}</span>
          {item.age && (
            <>
              <span className="text-zinc-300 dark:text-zinc-600">·</span>
              <span className="shrink-0">{item.age}</span>
            </>
          )}
        </div>

        <h3 className="mb-2 line-clamp-2 font-serif text-[17px] font-bold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-50 dark:group-hover:text-orange-400">
          {item.title}
        </h3>

        <p className="line-clamp-2 flex-1 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
          {item.summary}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <span>{item.snippets?.length ? `已采集 ${item.snippets.length + 1} 段正文` : '站内摘要'}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-zinc-800 transition-colors group-hover:text-orange-600 dark:text-zinc-200 dark:group-hover:text-orange-400">
            阅读
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function VideoCard({ item, issueId }: { item: DigestItem; issueId: string }) {
  return (
    <Link
      href={`/articles/${issueId}/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-red-500/40 hover:bg-white/[0.08]"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-900">
        <CoverImage
          src={item.thumbnail}
          alt={item.title}
          category="youtube"
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/40">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform group-hover:scale-110">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </div>
        {item.duration && (
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-black/80 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
            <Clock className="h-3 w-3" />
            {item.duration}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="mb-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-white transition-colors group-hover:text-red-400">
          {item.title}
        </h3>
        <p className="mt-auto flex items-center justify-between pt-2 text-xs text-zinc-400">
          <span className="truncate">{item.creator || 'YouTube'}</span>
          <span className="shrink-0">{item.age || '站内播放'}</span>
        </p>
      </div>
    </Link>
  );
}

function SectionHeader({
  title,
  subtitle,
  count,
  onMore,
  dark = false,
}: {
  title: string;
  subtitle: string;
  count: number;
  onMore?: () => void;
  dark?: boolean;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-2.5">
          <h2
            className={`font-serif text-2xl font-bold tracking-tight ${
              dark ? 'text-white' : 'text-zinc-900 dark:text-zinc-50'
            }`}
          >
            {title}
          </h2>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
              dark
                ? 'bg-white/10 text-zinc-300'
                : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
            }`}
          >
            {count}
          </span>
        </div>
        <p className={`mt-1 text-xs ${dark ? 'text-zinc-400' : 'text-zinc-500 dark:text-zinc-400'}`}>
          {subtitle}
        </p>
      </div>
      {onMore && (
        <button
          type="button"
          onClick={onMore}
          className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold transition ${
            dark
              ? 'text-red-400 hover:text-red-300'
              : 'text-orange-600 hover:text-orange-700 dark:text-orange-400'
          }`}
        >
          查看全部
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export default function DigestPortal({ issues }: { issues: DigestIssue[] }) {
  const [selectedIssueId, setSelectedIssueId] = useState(issues[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');
  const [isDark, setIsDark] = useState(false);
  const [showBriefing, setShowBriefing] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('daily-pulse-theme', next ? 'dark' : 'light');
    } catch {}
  };

  const currentIssue = useMemo(
    () => issues.find((i) => i.id === selectedIssueId) ?? issues[0],
    [issues, selectedIssueId],
  );

  const counts = useMemo(() => {
    const base: Record<FilterTab, number> = {
      all: 0,
      tech: 0,
      entertainment: 0,
      x: 0,
      youtube: 0,
    };
    if (!currentIssue) return base;
    base.all = currentIssue.items.length;
    for (const item of currentIssue.items) {
      base[item.category] = (base[item.category] ?? 0) + 1;
    }
    return base;
  }, [currentIssue]);

  const byCategory = useMemo(() => {
    const map: Record<DigestCategory, DigestItem[]> = {
      tech: [],
      entertainment: [],
      x: [],
      youtube: [],
    };
    if (!currentIssue) return map;
    for (const item of currentIssue.items) {
      map[item.category].push(item);
    }
    return map;
  }, [currentIssue]);

  const filteredItems = useMemo(() => {
    if (!currentIssue) return [];
    const q = query.trim().toLowerCase();
    return currentIssue.items.filter((item) => {
      if (activeTab !== 'all' && item.category !== activeTab) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        (item.sourceName ?? '').toLowerCase().includes(q) ||
        (item.creator ?? '').toLowerCase().includes(q)
      );
    });
  }, [currentIssue, activeTab, query]);

  if (!currentIssue) {
    return (
      <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 text-center">
        <Sparkles className="mb-4 h-10 w-10 text-orange-500" />
        <h1 className="font-serif text-3xl font-bold">Daily Pulse 暂无期数</h1>
        <p className="mt-2 text-sm text-zinc-500">
          在 n8n 运行一键采集并提交 JSON 到 <code>content/digests/</code> 后会自动出现在这里。
        </p>
      </main>
    );
  }

  // Pick a visual-rich hero story (preferring one with a real thumbnail)
  const heroHighlight = currentIssue.highlights[0];
  const heroItem =
    currentIssue.items.find((it) => it.id === heroHighlight?.itemId) ??
    currentIssue.items.find((it) => it.thumbnail && !it.isVideo) ??
    currentIssue.items[0];
  const restHighlights = currentIssue.highlights.slice(1, 5);
  const isOverview = activeTab === 'all' && !query.trim();

  return (
    <div className="min-h-screen bg-[#f7f6f2] dark:bg-[#09090b]">
      {/* Masthead */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#f7f6f2]/88 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-[#09090b]/88">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <button
            type="button"
            onClick={() => {
              setActiveTab('all');
              setQuery('');
            }}
            className="flex items-center gap-3 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-zinc-900 to-zinc-700 text-xs font-extrabold tracking-tight text-white shadow-sm dark:from-orange-500 dark:to-rose-600">
              DP
            </span>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-xl font-black tracking-tight text-zinc-900 dark:text-zinc-50">
                  Daily Pulse
                </span>
                <span className="hidden text-xs font-medium text-zinc-400 sm:inline">
                  每日脉搏
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                第 {currentIssue.date} 期 · 站内聚合 {currentIssue.totalSources} 条内容
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <div className="relative hidden md:block md:w-56 lg:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜站内新闻、X 或视频…"
                className="h-9 w-full rounded-xl border border-zinc-200/90 bg-white pl-9 pr-3 text-xs text-zinc-800 outline-none transition placeholder:text-zinc-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:ring-orange-950"
              />
            </div>

            {issues.length > 0 && (
              <div className="relative flex items-center">
                <Calendar className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400" />
                <select
                  aria-label="选择期数"
                  value={currentIssue.id}
                  onChange={(e) => setSelectedIssueId(e.target.value)}
                  className="h-9 rounded-xl border border-zinc-200/90 bg-white pl-8 pr-3 text-xs font-medium text-zinc-700 outline-none transition hover:border-zinc-300 focus:border-orange-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  {issues.map((issue) => (
                    <option key={issue.id} value={issue.id}>
                      {issue.date}（{issue.totalSources}）
                    </option>
                  ))}
                </select>
              </div>
            )}

            {currentIssue.rawMarkdown && (
              <button
                type="button"
                onClick={() => setShowBriefing(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 text-xs font-medium text-white shadow-sm transition hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500"
              >
                <FileText className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">AI 简报</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="切换深浅色主题"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200/90 bg-white text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-white"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Category nav strip */}
        <div className="border-t border-zinc-200/60 dark:border-zinc-800/70">
          <div className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-5 py-2 sm:px-8">
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-900'
                      : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                      active
                        ? 'bg-white/20 text-white dark:bg-zinc-900/15 dark:text-zinc-900'
                        : 'bg-zinc-200/70 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                    }`}
                  >
                    {counts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* Mobile search */}
        <div className="relative mb-6 md:hidden">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜站内新闻、X 或视频…"
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-orange-400 dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>

        {isOverview ? (
          <div className="space-y-14">
            {/* Editorial Magazine Hero */}
            {heroItem && (
              <section className="grid gap-6 lg:grid-cols-12">
                <Link
                  href={`/articles/${currentIssue.id}/${heroItem.id}`}
                  className="group relative flex min-h-[380px] overflow-hidden rounded-3xl bg-zinc-900 shadow-lg lg:col-span-7 lg:min-h-[440px]"
                >
                  <div className="absolute inset-0">
                    <CoverImage
                      src={heroHighlight?.thumbnail || heroItem.thumbnail}
                      alt={heroHighlight?.title || heroItem.title}
                      category={heroItem.category}
                      className="transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />
                  <div className="relative z-10 mt-auto flex flex-col p-7 sm:p-9">
                    <div className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1 text-[11px] font-bold tracking-wider text-white shadow-sm">
                      <Flame className="h-3.5 w-3.5" />
                      头条焦点
                    </div>
                    <h1 className="font-serif text-2xl font-bold leading-tight text-white transition-colors group-hover:text-orange-200 sm:text-4xl">
                      {heroHighlight?.title || heroItem.title}
                    </h1>
                    <p className="mt-3 line-clamp-2 max-w-2xl text-sm leading-relaxed text-zinc-200 sm:text-[15px]">
                      {heroHighlight?.summary || heroItem.summary}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-zinc-300">
                      <span>
                        {heroItem.sourceName || heroItem.source} · {currentIssue.collectedAt}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-white">
                        进入站内阅读
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>

                {/* Top 5 Ranked List with Thumbnails */}
                <div className="flex flex-col rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 lg:col-span-5">
                  <div className="mb-4 flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-orange-500" />
                      <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-200">
                        今日 Top 5 精选
                      </h2>
                    </div>
                    <span className="text-[11px] text-zinc-400">点击站内阅读</span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between divide-y divide-zinc-100 dark:divide-zinc-800/80">
                    {restHighlights.map((h, i) => {
                      const targetItem = currentIssue.items.find(
                        (it) => it.id === h.itemId || it.url === h.url,
                      );
                      const href = targetItem
                        ? `/articles/${currentIssue.id}/${targetItem.id}`
                        : h.url;
                      const Wrapper = targetItem ? Link : 'a';
                      const extraProps = targetItem
                        ? {}
                        : { target: '_blank', rel: 'noopener noreferrer' };
                      return (
                        <Wrapper
                          key={h.url + i}
                          href={href}
                          {...extraProps}
                          className="group flex items-center gap-4 py-3.5 first:pt-1 last:pb-1"
                        >
                          <span className="w-6 shrink-0 font-serif text-xl font-black text-orange-500/80">
                            0{i + 2}
                          </span>
                          <div className="min-w-0 flex-1">
                            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-100 dark:group-hover:text-orange-400">
                              {h.title}
                            </h3>
                            <p className="mt-1 line-clamp-1 text-xs text-zinc-500 dark:text-zinc-400">
                              {h.summary}
                            </p>
                          </div>
                          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
                            <CoverImage
                              src={h.thumbnail || targetItem?.thumbnail}
                              alt={h.title}
                              category={h.category}
                              compact
                              className="transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                        </Wrapper>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* Tech & AI Section */}
            {byCategory.tech.length > 0 && (
              <section>
                <SectionHeader
                  title="科技与 AI"
                  subtitle="前沿模型、行业动态与技术深度观察"
                  count={byCategory.tech.length}
                  onMore={() => setActiveTab('tech')}
                />
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {byCategory.tech.slice(0, 6).map((item) => (
                    <EditorialCard key={item.id} item={item} issueId={currentIssue.id} />
                  ))}
                </div>
              </section>
            )}

            {/* YouTube Dark Cinema Section */}
            {byCategory.youtube.length > 0 && (
              <section className="rounded-3xl bg-zinc-950 p-6 shadow-xl sm:p-8">
                <SectionHeader
                  title="YouTube 热门视频"
                  subtitle="点击卡片即可在站内直接播放视频并查看简介"
                  count={byCategory.youtube.length}
                  onMore={() => setActiveTab('youtube')}
                  dark
                />
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {byCategory.youtube.slice(0, 6).map((item) => (
                    <VideoCard key={item.id} item={item} issueId={currentIssue.id} />
                  ))}
                </div>
              </section>
            )}

            {/* Entertainment Section */}
            {byCategory.entertainment.length > 0 && (
              <section>
                <SectionHeader
                  title="娱乐与文化"
                  subtitle="影视、音乐、潮流与流行文化热点"
                  count={byCategory.entertainment.length}
                  onMore={() => setActiveTab('entertainment')}
                />
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {byCategory.entertainment.slice(0, 6).map((item) => (
                    <EditorialCard key={item.id} item={item} issueId={currentIssue.id} />
                  ))}
                </div>
              </section>
            )}

            {/* X Social Section */}
            {byCategory.x.length > 0 && (
              <section>
                <SectionHeader
                  title="X 热门讨论"
                  subtitle="精选社交平台上的 AI、科技与热点观点"
                  count={byCategory.x.length}
                  onMore={() => setActiveTab('x')}
                />
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {byCategory.x.slice(0, 6).map((item) => (
                    <EditorialCard key={item.id} item={item} issueId={currentIssue.id} />
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                {query.trim()
                  ? `“${query.trim()}” 的搜索结果`
                  : TABS.find((t) => t.key === activeTab)?.label}
                <span className="ml-2 text-sm font-normal text-zinc-400">
                  {filteredItems.length} 条
                </span>
              </h2>
            </div>

            {filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-16 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900">
                没有匹配的内容，换个关键词或分类试试。
              </div>
            ) : activeTab === 'youtube' ? (
              <div className="rounded-3xl bg-zinc-950 p-6 sm:p-8">
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredItems.map((item) => (
                    <VideoCard key={item.id} item={item} issueId={currentIssue.id} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredItems.map((item) => (
                  <EditorialCard key={item.id} item={item} issueId={currentIssue.id} />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="mt-16 border-t border-zinc-200/80 py-9 text-center text-xs text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
        Daily Pulse · 内容由 n8n 一键采集入库并支持站内阅读，原文链接仅作参考来源标注
      </footer>

      {/* AI Full Briefing Modal */}
      {showBriefing && currentIssue.rawMarkdown && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={() => setShowBriefing(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
              <div>
                <h3 className="font-serif text-lg font-bold">AI 完整简报</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {currentIssue.collectedAt} · 共 {currentIssue.totalSources} 条来源
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBriefing(false)}
                aria-label="关闭简报"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-5">
              <BriefingText
                markdown={currentIssue.rawMarkdown}
                issueId={currentIssue.id}
                items={currentIssue.items}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
