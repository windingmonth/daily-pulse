'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Clock,
  FileText,
  Moon,
  Play,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type { DigestCategory, DigestIssue, DigestItem } from '@/lib/types';

type FilterTab = 'all' | DigestCategory;

const TABS: Array<{ key: FilterTab; label: string }> = [
  { key: 'all', label: '全部资讯' },
  { key: 'tech', label: '科技与 AI' },
  { key: 'entertainment', label: '娱乐与文化' },
  { key: 'x', label: 'X 热门讨论' },
  { key: 'youtube', label: 'YouTube 视频' },
];

const BADGE_CLASS: Record<DigestCategory, string> = {
  tech: 'bg-blue-50 text-blue-700 ring-blue-200/80 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800/60',
  entertainment:
    'bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/60',
  x: 'bg-zinc-100 text-zinc-700 ring-zinc-300/80 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700',
  youtube:
    'bg-red-50 text-red-700 ring-red-200/80 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-800/60',
};

const LABEL_MAP: Record<DigestCategory, string> = {
  tech: '科技与 AI',
  entertainment: '娱乐与文化',
  x: 'X 讨论',
  youtube: 'YouTube',
};

function BriefingText({ markdown }: { markdown: string }) {
  const lines = markdown
    .replace(/^---[\s\S]*?---\s*/, '')
    .split('\n');

  const renderInline = (text: string) => {
    const tokens = text.split(/(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*)/g);
    return tokens.map((tok, i) => {
      const link = tok.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (link) {
        return (
          <a
            key={i}
            href={link[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-orange-600 underline decoration-orange-300 underline-offset-2 hover:text-orange-700 dark:text-orange-400"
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

function ArticleCard({ item }: { item: DigestItem }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200/80 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-700"
    >
      {item.isVideo && item.thumbnail && (
        <div className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
          <img
            src={item.thumbnail}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/30">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-red-600 shadow-md transition-transform group-hover:scale-110">
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            </span>
          </div>
          {item.duration && (
            <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
              <Clock className="h-3 w-3" />
              {item.duration}
            </span>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${BADGE_CLASS[item.category]}`}
          >
            {LABEL_MAP[item.category]}
          </span>
          <span className="truncate text-xs text-zinc-500 dark:text-zinc-400">
            {item.creator || item.source}
            {item.age ? ` · ${item.age}` : ''}
          </span>
        </div>

        <h3 className="mb-2 text-[15px] font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-100 dark:group-hover:text-orange-400">
          {item.title}
        </h3>

        {item.summary && (
          <p className="line-clamp-3 flex-1 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
            {item.summary}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs font-medium text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
          <span className="truncate">{item.source || '查看原文'}</span>
          <span className="inline-flex items-center gap-1 text-zinc-700 transition-colors group-hover:text-orange-600 dark:text-zinc-300 dark:group-hover:text-orange-400">
            {item.isVideo ? '观看视频' : '阅读原文'}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </a>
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

  const filteredItems = useMemo(() => {
    if (!currentIssue) return [];
    const q = query.trim().toLowerCase();
    return currentIssue.items.filter((item) => {
      if (activeTab !== 'all' && item.category !== activeTab) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        (item.source ?? '').toLowerCase().includes(q) ||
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

  const leadHighlight = currentIssue.highlights[0];
  const restHighlights = currentIssue.highlights.slice(1, 5);

  return (
    <div className="min-h-screen">
      {/* Masthead */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#fafaf9]/90 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#09090b]/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-xs font-bold tracking-tight text-white dark:bg-orange-600">
              DP
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold tracking-tight">Daily Pulse</span>
                <span className="hidden text-xs font-medium text-zinc-400 sm:inline">
                  · 每日脉搏
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                n8n 自动采集 · AI 精选 · 共 {currentIssue.totalSources} 条来源
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {issues.length > 0 && (
              <div className="relative flex items-center">
                <Calendar className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400" />
                <select
                  aria-label="选择期数"
                  value={currentIssue.id}
                  onChange={(e) => setSelectedIssueId(e.target.value)}
                  className="h-9 rounded-lg border border-zinc-200 bg-white pl-8 pr-3 text-xs font-medium text-zinc-700 outline-none transition hover:border-zinc-300 focus:border-orange-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  {issues.map((issue) => (
                    <option key={issue.id} value={issue.id}>
                      {issue.collectedAt}（{issue.totalSources} 条）
                    </option>
                  ))}
                </select>
              </div>
            )}

            {currentIssue.rawMarkdown && (
              <button
                type="button"
                onClick={() => setShowBriefing(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:text-orange-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:text-orange-400"
              >
                <FileText className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">AI 完整简报</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="切换深浅色主题"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-white"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        {/* Hero Editorial Highlights */}
        {leadHighlight && (
          <section className="mb-10 grid gap-6 lg:grid-cols-12">
            <a
              href={leadHighlight.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-7 transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/70 lg:col-span-7"
            >
              <div>
                <div className="mb-4 flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>头条焦点 · {currentIssue.date}</span>
                </div>
                <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-50 dark:group-hover:text-orange-400 sm:text-4xl">
                  {leadHighlight.title}
                </h1>
                <p className="mt-4 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {leadHighlight.summary}
                </p>
              </div>
              <div className="mt-8 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <span>
                  本期收录 {currentIssue.totalSources} 条资讯 · {currentIssue.videoCount} 条视频
                </span>
                <span className="inline-flex items-center gap-1 text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-100 dark:group-hover:text-orange-400">
                  阅读原文
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </a>

            <div className="flex flex-col rounded-2xl border border-zinc-200/80 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
                <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  今日 Top 5 精选
                </h2>
                <span className="text-[11px] text-zinc-400">{currentIssue.collectedAt}</span>
              </div>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {restHighlights.map((h, i) => (
                  <a
                    key={h.url + i}
                    href={h.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex gap-3.5 py-3.5 first:pt-1 last:pb-1"
                  >
                    <span className="font-serif text-lg font-bold text-orange-500/80">
                      0{i + 2}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-orange-600 dark:text-zinc-100 dark:group-hover:text-orange-400">
                        {h.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                        {h.summary}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Filter & Search Bar */}
        <section className="mb-6 flex flex-col gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-zinc-900 text-white dark:bg-orange-600 dark:text-white'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80 dark:bg-zinc-800/80 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400'
                    }`}
                  >
                    {counts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索标题、来源或频道…"
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-xs text-zinc-800 outline-none transition placeholder:text-zinc-400 focus:border-orange-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>
        </section>

        {/* Grid */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 py-16 text-center text-sm text-zinc-500 dark:border-zinc-700">
            没有匹配的内容，换个关键词或分类试试。
          </div>
        ) : (
          <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <ArticleCard key={item.id} item={item} />
            ))}
          </section>
        )}
      </main>

      <footer className="mt-16 border-t border-zinc-200/80 py-8 text-center text-xs text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
        Daily Pulse · 数据由 n8n 一键采集并推送 GitHub，经 Vercel 自动构建发布
      </footer>

      {/* AI Full Briefing Modal */}
      {showBriefing && currentIssue.rawMarkdown && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setShowBriefing(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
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
              <BriefingText markdown={currentIssue.rawMarkdown} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
