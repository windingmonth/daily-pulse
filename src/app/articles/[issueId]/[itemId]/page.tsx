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
    <div className="min-h-screen bg-[#f7f6f2] dark:bg-[#09090b]">
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#f7f6f2]/90 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-[#09090b]/90">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-zinc-300 hover:text-orange-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:text-orange-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            返回首页
          </Link>
          <span className="truncate text-xs text-zinc-500 dark:text-zinc-400">
            Daily Pulse · {issue.collectedAt}
          </span>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        {/* Author / Source Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {item.authorAvatar || item.sourceIcon ? (
              <img
                src={item.authorAvatar || item.sourceIcon}
                alt=""
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full border border-zinc-200 object-cover dark:border-zinc-700"
              />
            ) : null}
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold text-zinc-900 dark:text-zinc-50">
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
            {item.categoryLabel || meta.label}
          </span>
        </div>

        {/* Title (non-X posts show big serif headline) */}
        {item.category !== 'x' && (
          <h1 className="mb-6 font-serif text-3xl font-bold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
            {item.title}
          </h1>
        )}

        {/* Primary Media: YouTube embed OR X MP4 video OR X full photo gallery OR cover image */}
        {item.youtubeId ? (
          <div className="my-6 overflow-hidden rounded-3xl border border-zinc-200/80 bg-black shadow-lg dark:border-zinc-800">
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
          <div className="my-6 overflow-hidden rounded-3xl border border-zinc-200/80 bg-black shadow-lg dark:border-zinc-800">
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
                className={`overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 ${
                  photos.length === 1 ? 'sm:col-span-2' : ''
                }`}
              >
                <img
                  src={p}
                  alt={`${item.title} 图片 ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="max-h-[72vh] w-full object-contain bg-zinc-950/5 dark:bg-zinc-950"
                />
              </div>
            ))}
          </div>
        ) : item.thumbnail ? (
          <div className="my-6 overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-900 shadow-lg dark:border-zinc-800">
            <div className="aspect-[16/9] w-full">
              <CoverImage src={item.thumbnail} alt={item.title} category={item.category} />
            </div>
          </div>
        ) : null}

        {/* Full In-Site Text Body */}
        <div className="rounded-3xl border border-zinc-200/80 bg-white p-7 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 sm:p-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3 dark:border-zinc-800">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-orange-600 dark:text-orange-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {item.isArticle
                  ? 'X 长文完整正文（已站内采集）'
                  : item.category === 'x'
                    ? '完整推文内容'
                    : '站内正文与简介'}
              </span>
            </div>
            {item.isArticle && item.articleReadMinutes && (
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-medium text-orange-700 dark:bg-orange-950/50 dark:text-orange-300">
                <Clock className="h-3 w-3" />
                约 {item.articleReadMinutes} 分钟阅读
              </span>
            )}
          </div>

          {/* Intro text when item is an X Article */}
          {item.isArticle && item.content && (
            <div className="mb-6 space-y-3 rounded-2xl bg-zinc-50 p-5 text-[16px] leading-8 text-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200">
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          )}

          {item.isArticle && item.articleTitle && (
            <h1 className="mb-6 font-serif text-3xl font-bold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
              {item.articleTitle}
            </h1>
          )}

          {item.isArticle && item.articleMarkdown ? (
            <RichMarkdown markdown={item.articleMarkdown} />
          ) : (
            <div className="space-y-4 whitespace-pre-line text-[17px] leading-8 text-zinc-800 dark:text-zinc-200">
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          )}

          {/* Quoted Tweet */}
          {item.quote && (
            <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-950/70">
              <div className="mb-1.5 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                引用：{item.quote.authorName}{' '}
                <span className="font-normal text-zinc-500">@{item.quote.authorHandle}</span>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                {item.quote.text}
              </p>
            </div>
          )}

          {/* Real 5-metric engagement dashboard for X */}
          {item.metrics && (
            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-zinc-100 pt-6 sm:grid-cols-5 dark:border-zinc-800">
              <div className="rounded-xl bg-zinc-50 p-3 text-center dark:bg-zinc-950/60">
                <Eye className="mx-auto mb-1 h-4 w-4 text-zinc-500" />
                <div className="text-base font-bold">{formatCount(item.metrics.views)}</div>
                <div className="text-[11px] text-zinc-500">浏览</div>
              </div>
              <div className="rounded-xl bg-rose-50/70 p-3 text-center dark:bg-rose-950/30">
                <Heart className="mx-auto mb-1 h-4 w-4 text-rose-500" />
                <div className="text-base font-bold">{formatCount(item.metrics.likes)}</div>
                <div className="text-[11px] text-zinc-500">点赞</div>
              </div>
              <div className="rounded-xl bg-emerald-50/70 p-3 text-center dark:bg-emerald-950/30">
                <Repeat2 className="mx-auto mb-1 h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <div className="text-base font-bold">{formatCount(item.metrics.reposts)}</div>
                <div className="text-[11px] text-zinc-500">转发</div>
              </div>
              <div className="rounded-xl bg-zinc-50 p-3 text-center dark:bg-zinc-950/60">
                <MessageCircle className="mx-auto mb-1 h-4 w-4 text-zinc-500" />
                <div className="text-base font-bold">{formatCount(item.metrics.replies)}</div>
                <div className="text-[11px] text-zinc-500">回复</div>
              </div>
              <div className="rounded-xl bg-amber-50/70 p-3 text-center dark:bg-amber-950/30">
                <Bookmark className="mx-auto mb-1 h-4 w-4 text-amber-500" />
                <div className="text-base font-bold">{formatCount(item.metrics.bookmarks)}</div>
                <div className="text-[11px] text-zinc-500">书签</div>
              </div>
            </div>
          )}

          {/* Reference citation footer */}
          <div className="mt-8 rounded-2xl border border-zinc-200/80 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-950/60">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  <ExternalLink className="h-3.5 w-3.5" />
                  参考来源（原始外部链接）
                </p>
                <p className="mt-1 truncate text-xs text-zinc-500 dark:text-zinc-400">{item.url}</p>
              </div>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition hover:border-orange-400 hover:text-orange-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:text-orange-400"
              >
                访问原帖
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 font-serif text-xl font-bold text-zinc-900 dark:text-zinc-50">
              同栏目延伸阅读
            </h2>
            <div className="grid gap-5 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/articles/${issue.id}/${r.id}`}
                  className="group overflow-hidden rounded-2xl border border-zinc-200/80 bg-white transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                    <CoverImage
                      src={r.thumbnail}
                      alt={r.title}
                      category={r.category}
                      className="transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-900 group-hover:text-orange-600 dark:text-zinc-100 dark:group-hover:text-orange-400">
                      {r.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-zinc-400">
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
