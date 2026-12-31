'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  Calendar,
  Clock,
  Eye,
  FileText,
  Flame,
  Heart,
  MessageCircle,
  Moon,
  Play,
  Repeat2,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { ArcadeEntryBanner, ArcadeHeaderButton } from '@/components/ArcadeEntryBanner';
import CoverImage from '@/components/CoverImage';
import RichMarkdown from '@/components/RichMarkdown';
import { formatCount, type DigestCategory, type DigestIssue, type DigestItem } from '@/lib/types';

type FilterTab = 'all' | DigestCategory;

const ALL_TABS: Array<{ key: FilterTab; label: string }> = [
  { key: 'all', label: '精选总览' },
  { key: 'x', label: '𝕏 深度动态' },
  { key: 'youtube', label: 'YouTube 放映室' },
  { key: 'tech', label: '科技与 AI' },
  { key: 'entertainment', label: '娱乐文化' },
];

function XFeaturedCard({ item, issueId }: { item: DigestItem; issueId: string }) {
  const photos = item.photos ?? [];
  const cover = photos[0] || item.thumbnail;

  return (
    <Link
      href={`/articles/${issueId}/${item.id}`}
      className="group relative grid overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-sm transition-all duration-300 hover:border-indigo-400/50 hover:shadow-[0_24px_56px_-18px_rgba(99,102,241,0.28)] dark:border-white/[0.08] dark:bg-white/[0.03] dark:backdrop-blur-md dark:hover:border-indigo-400/40 md:grid-cols-12 md:col-span-2 lg:col-span-2"
    >
      <div className="relative min-h-[240px] overflow-hidden bg-zinc-900 md:col-span-6 md:min-h-full">
        <CoverImage
          src={cover}
          alt={item.title}
          category="x"
          className="transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-black/55 via-transparent to-transparent" />
        {item.isArticle && (
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            <FileText className="h-3 w-3 text-indigo-300" />
            𝕏 长文全文
            {item.articleReadMinutes ? ` · ${item.articleReadMinutes} min` : ''}
          </span>
        )}
      </div>

      <div className="flex flex-col justify-between p-6 sm:p-7 md:col-span-6">
        <div>
          <div className="mb-4 flex items-center gap-2.5">
            {item.authorAvatar && (
              <img
                src={item.authorAvatar}
                alt={item.authorName || ''}
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-full border border-zinc-200 object-cover dark:border-white/15"
              />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                  {item.authorName || item.sourceName}
                </span>
                {item.authorVerified && (
                  <BadgeCheck className="h-4 w-4 shrink-0 fill-sky-500 text-white" />
                )}
              </div>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                @{item.authorHandle}
                {item.authorFollowers ? ` · ${formatCount(item.authorFollowers)} 粉丝` : ''}
              </span>
            </div>
          </div>

          <h3 className="mb-2.5 text-xl font-bold leading-snug tracking-tight text-zinc-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300 sm:text-2xl">
            {item.articleTitle || item.title}
          </h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {item.content || item.summary}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4 text-xs text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400">
          {item.metrics ? (
            <div className="flex items-center gap-3.5">
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5 text-cyan-500" />
                {formatCount(item.metrics.views)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Heart className="h-3.5 w-3.5 text-rose-500" />
                {formatCount(item.metrics.likes)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Repeat2 className="h-3.5 w-3.5 text-emerald-500" />
                {formatCount(item.metrics.reposts)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Bookmark className="h-3.5 w-3.5 text-amber-500" />
                {formatCount(item.metrics.bookmarks)}
              </span>
            </div>
          ) : (
            <span>{item.age}</span>
          )}
          <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400">
            站内阅读
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function XPostCard({ item, issueId }: { item: DigestItem; issueId: string }) {
  const photos = item.photos ?? [];
  const hasMedia = photos.length > 0 || Boolean(item.videoUrl) || Boolean(item.thumbnail);

  return (
    <Link
      href={`/articles/${issueId}/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/50 hover:shadow-[0_18px_40px_-16px_rgba(99,102,241,0.24)] dark:border-white/[0.08] dark:bg-white/[0.03] dark:backdrop-blur-md dark:hover:border-indigo-400/35 dark:hover:bg-white/[0.055]"
    >
      {/* Author header */}
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {item.authorAvatar ? (
            <img
              src={item.authorAvatar}
              alt={item.authorName || ''}
              referrerPolicy="no-referrer"
              className="h-9 w-9 shrink-0 rounded-full border border-zinc-200 object-cover dark:border-white/15"
            />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white dark:bg-white/10">
              {(item.authorName || 'X').slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                {item.authorName || item.sourceName}
              </span>
              {item.authorVerified && (
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 fill-sky-500 text-white" />
              )}
            </div>
            <span className="block truncate text-[11px] text-zinc-500 dark:text-zinc-400">
              @{item.authorHandle || item.source}
              {item.age ? ` · ${item.age.slice(5, 16)}` : ''}
            </span>
          </div>
        </div>

        {item.isArticle ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-500/30 dark:text-indigo-300">
            长文
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-600 dark:bg-white/[0.06] dark:text-zinc-400">
            𝕏
          </span>
        )}
      </div>

      {/* Article title highlight or tweet body */}
      {item.isArticle && item.articleTitle ? (
        <div className="mb-3">
          <h3 className="mb-1.5 line-clamp-2 text-[16px] font-bold leading-snug tracking-tight text-zinc-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
            {item.articleTitle}
          </h3>
          <p className="line-clamp-2 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
            {item.content || item.summary}
          </p>
        </div>
      ) : (
        <p className="mb-3.5 line-clamp-4 whitespace-pre-line text-[14px] leading-relaxed text-zinc-800 dark:text-zinc-200">
          {item.content || item.summary}
        </p>
      )}

      {/* Media gallery */}
      {hasMedia && (
        <div className="mb-3.5 overflow-hidden rounded-2xl border border-zinc-200/70 bg-zinc-900 dark:border-white/[0.08]">
          {photos.length >= 2 ? (
            <div className="grid aspect-[16/10] grid-cols-2 gap-0.5">
              {photos.slice(0, 4).map((p, idx) => (
                <div key={p + idx} className="relative h-full w-full overflow-hidden">
                  <CoverImage src={p} alt={item.title} category="x" compact />
                  {idx === 3 && photos.length > 4 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm font-bold text-white">
                      +{photos.length - 4}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <CoverImage
                src={photos[0] || item.thumbnail}
                alt={item.title}
                category="x"
                className="transition-transform duration-500 group-hover:scale-105"
              />
              {item.videoUrl && (
                <>
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-zinc-900 shadow-lg">
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    </span>
                  </div>
                  {item.duration && (
                    <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-medium text-white">
                      {item.duration}
                    </span>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Metrics bar */}
      <div className="mt-auto flex items-center justify-between border-t border-zinc-100 pt-3 text-[11px] text-zinc-500 dark:border-white/[0.06] dark:text-zinc-400">
        {item.metrics ? (
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Heart className="h-3.5 w-3.5 text-rose-500" />
              {formatCount(item.metrics.likes)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Repeat2 className="h-3.5 w-3.5 text-emerald-500" />
              {formatCount(item.metrics.reposts)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageCircle className="h-3.5 w-3.5" />
              {formatCount(item.metrics.replies)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Bookmark className="h-3.5 w-3.5 text-amber-500" />
              {formatCount(item.metrics.bookmarks)}
            </span>
          </div>
        ) : (
          <span>站内阅读</span>
        )}
        <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-400" />
      </div>
    </Link>
  );
}

function VideoCard({ item, issueId }: { item: DigestItem; issueId: string }) {
  return (
    <Link
      href={`/articles/${issueId}/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-red-500/45 hover:bg-white/[0.06] hover:shadow-[0_18px_40px_-14px_rgba(239,68,68,0.28)]"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-900">
        <CoverImage
          src={item.thumbnail}
          alt={item.title}
          category="youtube"
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/40">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white shadow-[0_0_24px_rgba(239,68,68,0.55)] transition-transform group-hover:scale-110">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </div>
        {item.duration && (
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/75 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-md">
            <Clock className="h-3 w-3" />
            {item.duration}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="mb-2 line-clamp-2 text-[15px] font-semibold leading-snug text-white transition-colors group-hover:text-red-400">
          {item.title}
        </h3>
        <p className="mt-auto flex items-center justify-between text-xs text-zinc-400">
          <span className="truncate">{item.creator || 'YouTube'}</span>
          <span className="shrink-0">{item.age || '站内播放'}</span>
        </p>
      </div>
    </Link>
  );
}

function LegacyArticleCard({ item, issueId }: { item: DigestItem; issueId: string }) {
  return (
    <Link
      href={`/articles/${issueId}/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white transition-all hover:-translate-y-1 hover:border-indigo-400/40 dark:border-white/[0.08] dark:bg-white/[0.03]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900">
        <CoverImage
          src={item.thumbnail}
          alt={item.title}
          category={item.category}
          className="transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <span className="mb-2 text-xs text-zinc-500 dark:text-zinc-400">
          {item.sourceName || item.source} {item.age ? `· ${item.age}` : ''}
        </span>
        <h3 className="mb-2 line-clamp-2 text-base font-bold leading-snug text-zinc-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
          {item.title}
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          {item.summary}
        </p>
      </div>
    </Link>
  );
}

export default function DigestPortal({ issues }: { issues: DigestIssue[] }) {
  const [selectedIssueId, setSelectedIssueId] = useState(issues[0]?.id ?? '');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');
  const [isDark, setIsDark] = useState(true);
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
      x: 0,
      youtube: 0,
      tech: 0,
      entertainment: 0,
    };
    if (!currentIssue) return base;
    base.all = currentIssue.items.length;
    for (const item of currentIssue.items) {
      base[item.category] = (base[item.category] ?? 0) + 1;
    }
    return base;
  }, [currentIssue]);

  const visibleTabs = useMemo(
    () => ALL_TABS.filter((t) => t.key === 'all' || counts[t.key] > 0),
    [counts],
  );

  const byCategory = useMemo(() => {
    const map: Record<DigestCategory, DigestItem[]> = {
      x: [],
      youtube: [],
      tech: [],
      entertainment: [],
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
        (item.articleTitle ?? '').toLowerCase().includes(q) ||
        (item.authorName ?? '').toLowerCase().includes(q) ||
        (item.authorHandle ?? '').toLowerCase().includes(q) ||
        (item.creator ?? '').toLowerCase().includes(q)
      );
    });
  }, [currentIssue, activeTab, query]);

  if (!currentIssue) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-zinc-500">暂无期数</p>
      </main>
    );
  }

  const heroHighlight = currentIssue.highlights[0];
  const heroItem =
    currentIssue.items.find((it) => it.id === heroHighlight?.itemId) ??
    currentIssue.items.find((it) => it.thumbnail) ??
    currentIssue.items[0];
  const restHighlights = currentIssue.highlights.slice(1, 5);
  const isOverview = activeTab === 'all' && !query.trim();

  const xLead = byCategory.x[0];
  const xRest = byCategory.x.slice(1);
  const articleCount = byCategory.x.filter((x) => x.isArticle).length;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#f4f4f6] dark:bg-[#060609]">
      {/* Ambient aurora glow + crisp subtle grid */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-grid-pattern [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-indigo-500/15 blur-[120px] dark:bg-indigo-600/20" />
      <div className="pointer-events-none absolute right-0 top-20 h-[340px] w-[420px] rounded-full bg-cyan-500/10 blur-[120px] dark:bg-cyan-500/15" />

      {/* Floating Glass Header */}
      <header className="sticky top-3 z-30 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200/90 bg-white/80 px-4 py-2.5 shadow-lg shadow-black/[0.04] backdrop-blur-xl dark:border-white/[0.09] dark:bg-[#0c0c12]/80 dark:shadow-black/40 sm:px-5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('all');
              setQuery('');
            }}
            className="flex items-center gap-3 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-xs font-black tracking-tight text-white shadow-[0_0_20px_rgba(99,102,241,0.45)]">
              DP
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-black tracking-tight text-zinc-900 dark:text-white">
                  DAILY PULSE
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  LIVE
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {currentIssue.collectedAt} · {counts.x} 推文 ({articleCount} 长文) · {counts.youtube} 视频
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <div className="relative hidden md:block md:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜作者、长文或视频…"
                className="h-9 w-full rounded-xl border border-zinc-200 bg-zinc-50/80 py-1.5 pl-9 pr-3 text-xs text-zinc-800 outline-none transition placeholder:text-zinc-400 focus:border-indigo-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100"
              />
            </div>

            <div className="relative flex items-center">
              <Calendar className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400" />
              <select
                aria-label="选择期数"
                value={currentIssue.id}
                onChange={(e) => {
                  setSelectedIssueId(e.target.value);
                  setActiveTab('all');
                }}
                className="h-9 rounded-xl border border-zinc-200 bg-zinc-50/80 py-1.5 pl-8 pr-2.5 text-xs font-medium text-zinc-700 outline-none dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200"
              >
                {issues.map((issue) => (
                  <option key={issue.id} value={issue.id} className="dark:bg-zinc-900">
                    {issue.collectedAt.slice(5)}（{issue.totalSources}）
                  </option>
                ))}
              </select>
            </div>

            <ArcadeHeaderButton />

            {currentIssue.rawMarkdown && (
              <button
                type="button"
                onClick={() => setShowBriefing(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(99,102,241,0.35)] transition hover:brightness-110"
              >
                <FileText className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">AI 简报</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="切换深浅色"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50/80 p-1.5 text-zinc-600 transition hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:text-white"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6">
        {/* Bold Editorial Sub-header + Tabs */}
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-3.5 w-3.5" />
              CURATED INTELLIGENCE BRIEFING
            </p>
            <h1 className="bg-gradient-to-br from-zinc-950 via-zinc-800 to-zinc-500 bg-clip-text text-3xl font-black tracking-tight text-transparent dark:from-white dark:via-zinc-100 dark:to-zinc-500 sm:text-5xl">
              今日信号，一屏尽览
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {visibleTabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-950'
                      : 'border border-zinc-200/80 bg-white/70 text-zinc-600 hover:border-indigo-400/40 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                      active
                        ? 'bg-white/20 dark:bg-zinc-900/15'
                        : 'bg-zinc-100 text-zinc-500 dark:bg-white/[0.08] dark:text-zinc-400'
                    }`}
                  >
                    {counts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Search */}
        <div className="relative mb-6 md:hidden">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜作者、长文或视频…"
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 text-sm outline-none dark:border-white/10 dark:bg-white/[0.04]"
          />
        </div>

        {isOverview ? (
          <>
            <ArcadeEntryBanner />
            <div className="space-y-16">
              {/* Dramatic Bento Hero */}
            {heroItem && (
              <section className="grid gap-5 lg:grid-cols-12">
                <Link
                  href={`/articles/${currentIssue.id}/${heroItem.id}`}
                  className="group relative flex min-h-[400px] overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-950 shadow-2xl shadow-black/20 transition-all duration-300 hover:border-indigo-400/50 dark:border-white/10 lg:col-span-7 lg:min-h-[480px]"
                >
                  <div className="absolute inset-0">
                    <CoverImage
                      src={heroHighlight?.thumbnail || heroItem.thumbnail}
                      alt={heroHighlight?.title || heroItem.title}
                      category={heroItem.category}
                      className="transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/55 to-transparent" />
                  <div className="relative z-10 mt-auto p-7 sm:p-9">
                    <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-gradient-to-r from-orange-500/90 to-rose-500/90 px-3 py-1 text-[11px] font-bold tracking-wider text-white shadow-lg backdrop-blur-md">
                      <Flame className="h-3.5 w-3.5" />
                      HEADLINE · 今日头条
                    </div>
                    <h2 className="text-2xl font-black leading-tight tracking-tight text-white transition-colors group-hover:text-indigo-200 sm:text-4xl">
                      {heroHighlight?.title || heroItem.title}
                    </h2>
                    <p className="mt-3 line-clamp-2 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
                      {heroHighlight?.summary || heroItem.summary}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-zinc-300">
                      <span>
                        {heroItem.authorName || heroItem.creator || heroItem.sourceName} ·{' '}
                        {currentIssue.collectedAt}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                        沉浸阅读
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>

                {/* Stacked Glass Spotlight Top 2–5 */}
                <div className="grid gap-3.5 lg:col-span-5">
                  {restHighlights.map((h, i) => {
                    const target = currentIssue.items.find(
                      (it) => it.id === h.itemId || it.url === h.url,
                    );
                    const href = target
                      ? `/articles/${currentIssue.id}/${target.id}`
                      : h.url;
                    return (
                      <Link
                        key={h.url + i}
                        href={href}
                        className="group flex items-center gap-4 rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-x-0.5 hover:border-indigo-400/50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:backdrop-blur-md dark:hover:bg-white/[0.06]"
                      >
                        <span className="w-8 shrink-0 bg-gradient-to-b from-indigo-500 to-fuchsia-500 bg-clip-text text-2xl font-black tracking-tighter text-transparent opacity-80">
                          0{i + 2}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-2 text-[14px] font-bold leading-snug text-zinc-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
                            {h.title}
                          </h3>
                          <p className="mt-1 line-clamp-1 text-xs text-zinc-500 dark:text-zinc-400">
                            {h.summary}
                          </p>
                        </div>
                        <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-zinc-200/60 bg-zinc-900 dark:border-white/10">
                          <CoverImage
                            src={h.thumbnail || target?.thumbnail}
                            alt={h.title}
                            category={h.category}
                            compact
                            className="transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Asymmetric Bento X Deep Feed */}
            {byCategory.x.length > 0 && (
              <section>
                <div className="mb-6 flex items-end justify-between gap-4">
                  <div>
                    <h2 className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
                      <span>𝕏</span>
                      <span>深度动态</span>
                      <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                        {byCategory.x.length}
                      </span>
                    </h2>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      完整长文、真实头像、嵌套推文卡片与 5 维互动数据，按综合热度排序
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('x')}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-400"
                  >
                    全部推文
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {xLead && <XFeaturedCard item={xLead} issueId={currentIssue.id} />}
                  {xRest.slice(0, 7).map((item) => (
                    <XPostCard key={item.id} item={item} issueId={currentIssue.id} />
                  ))}
                </div>
              </section>
            )}

            {/* Widescreen YouTube Screening Room */}
            {byCategory.youtube.length > 0 && (
              <section className="relative overflow-hidden rounded-[2rem] border border-red-500/20 bg-gradient-to-br from-[#120608] via-[#0a0a0f] to-[#08090e] p-6 shadow-2xl sm:p-9">
                <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-red-600/20 blur-[100px]" />
                <div className="relative z-10 mb-6 flex items-end justify-between gap-4">
                  <div>
                    <h2 className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-white sm:text-3xl">
                      <Play className="h-6 w-6 fill-red-500 text-red-500" />
                      <span>YouTube 放映室</span>
                      <span className="rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-semibold text-red-300">
                        {byCategory.youtube.length}
                      </span>
                    </h2>
                    <p className="mt-1 text-xs text-zinc-400">
                      精选热门视频，点击即可站内无广告感沉浸播放
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('youtube')}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-red-400 hover:text-red-300"
                  >
                    全部视频
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="relative z-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {byCategory.youtube.slice(0, 6).map((item) => (
                    <VideoCard key={item.id} item={item} issueId={currentIssue.id} />
                  ))}
                </div>
              </section>
            )}

            {/* Legacy archives if switching to older issue */}
            {byCategory.tech.length > 0 && (
              <section>
                <h2 className="mb-5 text-2xl font-black tracking-tight text-zinc-900 dark:text-white">
                  科技与 AI（历史归档）
                </h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {byCategory.tech.slice(0, 6).map((item) => (
                    <LegacyArticleCard key={item.id} item={item} issueId={currentIssue.id} />
                  ))}
                </div>
              </section>
            )}
          </div>
          </>
        ) : (
          <section>
            <h2 className="mb-6 text-2xl font-black tracking-tight text-zinc-900 dark:text-white">
              {query.trim()
                ? `“${query.trim()}” 的搜索结果`
                : ALL_TABS.find((t) => t.key === activeTab)?.label}
              <span className="ml-2 text-sm font-normal text-zinc-400">
                {filteredItems.length} 条
              </span>
            </h2>
            {filteredItems.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-zinc-300 bg-white/50 py-16 text-center text-sm text-zinc-500 dark:border-white/10 dark:bg-white/[0.02]">
                没有匹配的内容，换个关键词试试。
              </div>
            ) : activeTab === 'youtube' ? (
              <div className="rounded-[2rem] border border-red-500/20 bg-gradient-to-br from-[#120608] via-[#0a0a0f] to-[#08090e] p-6 sm:p-8">
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredItems.map((item) => (
                    <VideoCard key={item.id} item={item} issueId={currentIssue.id} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredItems.map((item) =>
                  item.category === 'x' ? (
                    <XPostCard key={item.id} item={item} issueId={currentIssue.id} />
                  ) : item.category === 'youtube' ? (
                    <VideoCard key={item.id} item={item} issueId={currentIssue.id} />
                  ) : (
                    <LegacyArticleCard key={item.id} item={item} issueId={currentIssue.id} />
                  ),
                )}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="relative z-10 border-t border-zinc-200/80 py-10 text-center text-xs text-zinc-500 dark:border-white/[0.06] dark:text-zinc-500">
        DAILY PULSE · Automated by n8n · Deployed on Vercel · X Articles & YouTube Screening Room
      </footer>

      {showBriefing && currentIssue.rawMarkdown && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          onClick={() => setShowBriefing(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0d0d14]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-white/10">
              <div>
                <h3 className="text-lg font-bold">AI 完整简报</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {currentIssue.collectedAt} · 共 {currentIssue.totalSources} 条来源
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBriefing(false)}
                aria-label="关闭简报"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-5">
              <RichMarkdown
                markdown={currentIssue.rawMarkdown.replace(/^---[\s\S]*?---\s*/, '')}
                embeddedTweets={currentIssue.embeddedTweets}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
