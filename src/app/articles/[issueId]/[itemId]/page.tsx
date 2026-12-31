import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Clock, ExternalLink, Sparkles } from 'lucide-react';
import CoverImage from '@/components/CoverImage';
import { CATEGORY_META, findArticle, loadAllDigests } from '@/lib/digests';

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
  const paragraphs = item.content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[#f7f6f2] dark:bg-[#09090b]">
      {/* Sticky reader topbar */}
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
            Daily Pulse · {issue.date} 期
          </span>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        {/* Category & metadata */}
        <div className="mb-4 flex flex-wrap items-center gap-2.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ring-inset ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300">
            {item.sourceIcon && (
              <img
                src={item.sourceIcon}
                alt=""
                referrerPolicy="no-referrer"
                className="h-4 w-4 rounded-sm"
              />
            )}
            {item.creator || item.sourceName || item.source}
          </span>
          {item.age && <span>· {item.age}</span>}
          {item.duration && (
            <span className="inline-flex items-center gap-1">
              · <Clock className="h-3 w-3" /> {item.duration}
            </span>
          )}
        </div>

        <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
          {item.title}
        </h1>

        {/* Visual Media: Embedded YouTube player OR Cover Image */}
        <div className="my-8 overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-900 shadow-lg dark:border-zinc-800">
          {item.isVideo && item.youtubeId ? (
            <div className="aspect-video w-full">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}`}
                title={item.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="aspect-[16/9] w-full">
              <CoverImage src={item.thumbnail} alt={item.title} category={item.category} />
            </div>
          )}
        </div>

        {/* Collected in-site reading body */}
        <div className="rounded-3xl border border-zinc-200/80 bg-white p-7 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 sm:p-10">
          <div className="mb-6 flex items-center gap-2 border-b border-zinc-100 pb-4 text-xs font-semibold uppercase tracking-widest text-orange-600 dark:border-zinc-800 dark:text-orange-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>站内采集正文与摘要</span>
          </div>

          <div className="space-y-5 text-[16px] leading-8 text-zinc-800 dark:text-zinc-200">
            {paragraphs.map((p, idx) => (
              <p key={idx} className={idx === 0 ? 'font-medium text-zinc-900 dark:text-zinc-50' : ''}>
                {p}
              </p>
            ))}
          </div>

          {/* Reference citation block (external URL as secondary reference only) */}
          <div className="mt-10 rounded-2xl border border-zinc-200/80 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-950/60">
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
                访问原网页
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Related in-site reading */}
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
                      {r.creator || r.sourceName || r.source}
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
