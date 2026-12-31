import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  Clock,
  ExternalLink,
  Eye,
  Heart,
  MessageCircle,
  Repeat2,
  Sparkles,
} from 'lucide-react';
import CoverImage from '@/components/CoverImage';
import RichMarkdown from '@/components/RichMarkdown';
import { CATEGORY_META, findArticle, loadAllDigests } from '@/lib/digests';
import { formatCount } from '@/lib/types';

export const dynamic = 'force-static';

export function generateStaticParams() {
  const issues = loadAllDigests();
  const params: Array<{ issueId: string; itemId: string }> = [];
  for (const issue of issues) {
    for (const item of issue.items) {
      params.push({ issueId: issue.id, itemId: item.id });
    }
  }
  return params;
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ issueId: string; itemId: string }>;
}) {
  const { issueId, itemId } = await params;
  const found = findArticle(issueId, itemId);
  if (!found) notFound();

  const { issue, item, related } = found;
  const meta = CATEGORY_META[item.category];
  const photos = item.photos ?? [];
  const paragraphs = item.content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#f4f4f6] dark:bg-[#060609]">
      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-grid-pattern [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[320px] w-[720px] -translate-x-1/2 rounded-full bg-indigo-500/15 blur-[120px] dark:bg-indigo-600/20" />

      {/* Floating reader bar */}
      <header className="sticky top-3 z-30 mx-auto max-w-4xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/90 bg-white/80 px-4 py-2.5 shadow-lg shadow-black/[0.04] backdrop-blur-xl dark:border-white/[0.09] dark:bg-[#0c0c12]/80">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-indigo-400/50 hover:text-indigo-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-200 dark:hover:text-indigo-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            返回首页
          </Link>
          <span className="truncate text-xs font-medium text-zinc-500 dark:text-zinc-400">
            DAILY PULSE · {issue.collectedAt}
          </span>
        </div>
      </header>

      <article className="relative z-10 mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {/* Author / Source Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            {item.authorAvatar || item.sourceIcon ? (
              <img
                src={item.authorAvatar || item.sourceIcon}
                alt=""
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full border border-zinc-200 object-cover shadow-sm dark:border-white/15"
              />
            ) : null}
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold text-zinc-900 dark:text-white">
                  {item.authorName || item.creator || item.sourceName || item.source}
                </span>
                {item.authorVerified && (
                  <BadgeCheck className="h-4 w-4 fill-sky-500 text-white" />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                {item.authorHandle && <span>@{item.authorHandle}</span>}
                {item.authorFollowers ? (
                  <span>· {formatCount(item.authorFollowers)} 粉丝</span>
                ) : null}
                {item.age && <span>· {item.age}</span>}
                {item.duration && (
                  <span className="inline-flex items-center gap-1">
                    · <Clock className="h-3 w-3" /> {item.duration}
                  </span>
                )}
              </div>
            </div>
          </div>

          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ring-inset ${meta.badgeClass}`}
          >
            {item.isArticle ? '𝕏 Article 长文' : item.categoryLabel || meta.label}
          </span>
        </div>

        {/* Title for non-X items */}
        {item.category !== 'x' && (
          <h1 className="mb-6 text-3xl font-black leading-tight tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
            {item.title}
          </h1>
        )}

        {/* Primary Media */}
        {item.youtubeId ? (
          <div className="my-6 overflow-hidden rounded-3xl border border-zinc-200/80 bg-black shadow-2xl dark:border-white/10">
            <div className="aspect-video w-full">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}`}
                title={item.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        ) : item.videoUrl ? (
          <div className="my-6 overflow-hidden rounded-3xl border border-zinc-200/80 bg-black shadow-2xl dark:border-white/10">
            <video
              controls
              playsInline
              poster={item.thumbnail}
              src={item.videoUrl}
              className="max-h-[70vh] w-full"
            />
          </div>
        ) : photos.length > 0 ? (
          <div className="my-6 grid gap-3 sm:grid-cols-2">
            {photos.map((p, idx) => (
              <div
                key={p + idx}
                className={`overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-950/5 shadow-lg dark:border-white/10 dark:bg-black/40 ${
                  photos.length === 1 ? 'sm:col-span-2' : ''
                }`}
              >
                <img
                  src={p}
                  alt={`${item.title} 图片 ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="max-h-[72vh] w-full object-contain"
                />
              </div>
            ))}
          </div>
        ) : item.thumbnail ? (
          <div className="my-6 overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-900 shadow-2xl dark:border-white/10">
            <div className="aspect-[16/8.2] w-full">
              <CoverImage src={item.thumbnail} alt={item.title} category={item.category} />
            </div>
          </div>
        ) : null}

        {/* Full Reading Card */}
        <div className="rounded-3xl border border-zinc-200/80 bg-white/95 p-6 shadow-xl shadow-black/[0.04] backdrop-blur-md dark:border-white/[0.09] dark:bg-[#0d0d14]/90 sm:p-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-4 dark:border-white/[0.08]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {item.isArticle
                  ? 'X 长文完整正文（含内嵌卡片）'
                  : item.category === 'x'
                    ? '完整推文内容'
                    : '站内正文与简介'}
              </span>
            </div>
            {item.isArticle && item.articleReadMinutes && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-500/20 dark:text-indigo-300">
                <Clock className="h-3 w-3" />
                约 {item.articleReadMinutes} 分钟阅读
              </span>
            )}
          </div>

          {item.isArticle && item.content && (
            <div className="mb-6 space-y-3 rounded-2xl border border-zinc-200/70 bg-zinc-50 p-5 text-[16px] leading-8 text-zinc-800 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-zinc-200">
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          )}

          {item.isArticle && item.articleTitle && (
            <h1 className="mb-6 text-3xl font-black leading-tight tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
              {item.articleTitle}
            </h1>
          )}

          {item.isArticle && item.articleMarkdown ? (
            <RichMarkdown
              markdown={item.articleMarkdown}
              embeddedTweets={issue.embeddedTweets}
            />
          ) : (
            <div className="space-y-4 whitespace-pre-line text-[17px] leading-8 text-zinc-800 dark:text-zinc-200">
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          )}

          {item.quote && (
            <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50 p-5 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="mb-1.5 text-sm font-bold text-zinc-900 dark:text-white">
                引用：{item.quote.authorName}{' '}
                <span className="font-normal text-zinc-500">@{item.quote.authorHandle}</span>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                {item.quote.text}
              </p>
            </div>
          )}

          {/* Engagement Metrics */}
          {item.metrics && (
            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-zinc-100 pt-6 dark:border-white/[0.08] sm:grid-cols-5">
              <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.06] p-3.5 text-center">
                <Eye className="mx-auto mb-1 h-4 w-4 text-cyan-500" />
                <div className="text-base font-black">{formatCount(item.metrics.views)}</div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">浏览</div>
              </div>
              <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.06] p-3.5 text-center">
                <Heart className="mx-auto mb-1 h-4 w-4 text-rose-500" />
                <div className="text-base font-black">{formatCount(item.metrics.likes)}</div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">点赞</div>
              </div>
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3.5 text-center">
                <Repeat2 className="mx-auto mb-1 h-4 w-4 text-emerald-500" />
                <div className="text-base font-black">{formatCount(item.metrics.reposts)}</div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">转发</div>
              </div>
              <div className="rounded-2xl border border-zinc-500/20 bg-zinc-500/[0.06] p-3.5 text-center">
                <MessageCircle className="mx-auto mb-1 h-4 w-4 text-zinc-400" />
                <div className="text-base font-black">{formatCount(item.metrics.replies)}</div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">回复</div>
              </div>
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-3.5 text-center">
                <Bookmark className="mx-auto mb-1 h-4 w-4 text-amber-500" />
                <div className="text-base font-black">{formatCount(item.metrics.bookmarks)}</div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">书签</div>
              </div>
            </div>
          )}

          {/* Reference Source */}
          <div className="mt-8 rounded-2xl border border-zinc-200/80 bg-zinc-50 p-5 dark:border-white/[0.08] dark:bg-white/[0.025]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  <ExternalLink className="h-3.5 w-3.5" />
                  参考来源（原始外部链接）
                </p>
                <p className="mt-1 truncate text-xs text-zinc-500 dark:text-zinc-500">{item.url}</p>
              </div>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-white/15 dark:bg-white/[0.05] dark:text-zinc-200 dark:hover:text-indigo-300"
              >
                访问原帖
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 text-xl font-black tracking-tight text-zinc-900 dark:text-white">
              同栏目延伸阅读
            </h2>
            <div className="grid gap-5 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/articles/${issue.id}/${r.id}`}
                  className="group overflow-hidden rounded-2xl border border-zinc-200/80 bg-white transition hover:-translate-y-0.5 hover:border-indigo-400/40 dark:border-white/[0.08] dark:bg-white/[0.03]"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-zinc-900">
                    <CoverImage
                      src={r.thumbnail}
                      alt={r.title}
                      category={r.category}
                      className="transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
                      {r.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {r.authorName || r.creator || r.sourceName || r.source}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
