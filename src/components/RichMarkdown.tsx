'use client';

import type { ReactNode } from 'react';
import {
  BadgeCheck,
  Bookmark,
  ExternalLink,
  Heart,
  MessageCircle,
  Repeat2,
} from 'lucide-react';
import { formatCount, type EmbeddedTweet } from '@/lib/types';

function extractTweetId(url: string): string | null {
  const m = url.match(/https?:\/\/(?:www\.)?(?:x|twitter)\.com\/(?:i|[A-Za-z0-9_]{1,15})\/status\/(\d+)/i);
  return m ? m[1] : null;
}

function EmbeddedTweetCard({ tweet }: { tweet: EmbeddedTweet }) {
  return (
    <a
      href={tweet.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group my-5 block overflow-hidden rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-sm transition-all duration-300 hover:border-indigo-400/50 hover:shadow-[0_12px_32px_-12px_rgba(99,102,241,0.22)] dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-indigo-400/40 dark:hover:bg-white/[0.05]"
    >
      {/* Embedded author row (X native layout) */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {tweet.authorAvatar ? (
            <img
              src={tweet.authorAvatar}
              alt={tweet.authorName}
              referrerPolicy="no-referrer"
              className="h-9 w-9 shrink-0 rounded-full border border-zinc-200 object-cover dark:border-white/10"
            />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white dark:bg-zinc-800">
              {tweet.authorName.slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                {tweet.authorName}
              </span>
              {tweet.authorVerified && (
                <BadgeCheck className="h-4 w-4 shrink-0 fill-sky-500 text-white" />
              )}
              <span className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                @{tweet.authorHandle}
              </span>
              {tweet.date && (
                <span className="shrink-0 text-xs text-zinc-400 dark:text-zinc-500">
                  · {tweet.date}
                </span>
              )}
            </div>
          </div>
        </div>
        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition group-hover:text-indigo-400" />
      </div>

      {/* Embedded X Article Card (matches X screenshot: dark cover overlay + Article pill + Title + Preview) */}
      {tweet.isArticle ? (
        <div className="overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-950 dark:border-white/10">
          {tweet.coverImage && (
            <div className="relative aspect-[16/8.2] w-full overflow-hidden bg-zinc-900">
              <img
                src={tweet.coverImage}
                alt={tweet.articleTitle || tweet.authorName}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4">
                <span className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                  𝕏 Article
                </span>
              </div>
            </div>
          )}
          <div className="p-4 pt-3">
            {!tweet.coverImage && (
              <span className="mb-2 inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-zinc-200">
                𝕏 Article
              </span>
            )}
            <h4 className="mb-1.5 text-[17px] font-bold leading-snug text-white transition-colors group-hover:text-indigo-300">
              {tweet.articleTitle}
            </h4>
            {tweet.articlePreview && (
              <p className="line-clamp-2 text-[13px] leading-relaxed text-zinc-400">
                {tweet.articlePreview}
              </p>
            )}
          </div>
        </div>
      ) : (
        <div>
          {tweet.text && (
            <p className="mb-3 line-clamp-3 whitespace-pre-line text-[14px] leading-relaxed text-zinc-800 dark:text-zinc-200">
              {tweet.text}
            </p>
          )}
          {tweet.coverImage && (
            <div className="overflow-hidden rounded-xl border border-zinc-200/70 bg-zinc-900 dark:border-white/10">
              <img
                src={tweet.coverImage}
                alt={tweet.authorName}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="max-h-72 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
          )}
        </div>
      )}

      {/* Embedded metrics bar */}
      {tweet.metrics && (
        <div className="mt-3 flex flex-wrap items-center gap-5 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="h-3.5 w-3.5" />
            {formatCount(tweet.metrics.replies)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Repeat2 className="h-3.5 w-3.5" />
            {formatCount(tweet.metrics.reposts)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Heart className="h-3.5 w-3.5 text-rose-500" />
            {formatCount(tweet.metrics.likes)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Bookmark className="h-3.5 w-3.5 text-amber-500" />
            {formatCount(tweet.metrics.bookmarks)}
          </span>
        </div>
      )}
    </a>
  );
}

function renderInline(text: string): ReactNode[] {
  const tokens = text.split(
    /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s<>)\]]+)/g,
  );
  return tokens.map((tok, i) => {
    if (!tok) return null;
    const link = tok.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) {
      return (
        <a
          key={i}
          href={link[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-indigo-600 underline decoration-indigo-300/60 underline-offset-2 hover:text-indigo-500 dark:text-indigo-400 dark:decoration-indigo-500/40"
        >
          {link[1]}
        </a>
      );
    }
    const bold = tok.match(/^\*\*([^*]+)\*\*$/);
    if (bold) {
      return (
        <strong key={i} className="font-semibold text-zinc-900 dark:text-white">
          {bold[1]}
        </strong>
      );
    }
    const code = tok.match(/^`([^`]+)`$/);
    if (code) {
      return (
        <code
          key={i}
          className="rounded-md border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.88em] text-zinc-800 dark:border-white/10 dark:bg-white/[0.06] dark:text-indigo-200"
        >
          {code[1]}
        </code>
      );
    }
    if (/^https?:\/\//.test(tok)) {
      return (
        <a
          key={i}
          href={tok}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all text-sky-600 underline decoration-sky-300/60 underline-offset-2 hover:text-sky-500 dark:text-sky-400 dark:decoration-sky-500/40"
        >
          {tok}
        </a>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

export default function RichMarkdown({
  markdown,
  embeddedTweets,
}: {
  markdown: string;
  embeddedTweets?: Record<string, EmbeddedTweet>;
}) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  const renderedTweetIds = new Set<string>();
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <pre
          key={`code-${i}`}
          className="my-6 overflow-x-auto rounded-2xl border border-white/10 bg-[#0d0d12] p-5 font-mono text-[13px] leading-relaxed text-zinc-100 shadow-inner"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>,
      );
      continue;
    }

    // Standalone markdown image
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/);
    if (imgMatch) {
      blocks.push(
        <figure
          key={`img-${i}`}
          className="my-6 overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 dark:border-white/10 dark:bg-black/40"
        >
          <img
            src={imgMatch[2]}
            alt={imgMatch[1] || '文章配图'}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="max-h-[75vh] w-full object-contain"
          />
        </figure>,
      );
      i++;
      continue;
    }

    // Auto-upgrade embedded tweet blockquote (> 引用推文：[查看原推文](https://x.com/i/status/...))
    const quoteTweetMatch = trimmed.match(/^>\s*引用推文[：:]\s*\[[^\]]+\]\((https?:\/\/[^\s)]+)\)/);
    if (quoteTweetMatch) {
      const tid = extractTweetId(quoteTweetMatch[1]);
      if (tid && embeddedTweets?.[tid] && !renderedTweetIds.has(tid)) {
        renderedTweetIds.add(tid);
        blocks.push(<EmbeddedTweetCard key={`et-${tid}-${i}`} tweet={embeddedTweets[tid]} />);
        i++;
        continue;
      }
    }

    // Auto-upgrade standalone X status URL line into rich X Article / Tweet card
    if (/^https?:\/\/(?:www\.)?(?:x|twitter)\.com\/(?:i|[A-Za-z0-9_]{1,15})\/status\/\d+\/?$/i.test(trimmed)) {
      const tid = extractTweetId(trimmed);
      if (tid && embeddedTweets?.[tid]) {
        renderedTweetIds.add(tid);
        blocks.push(<EmbeddedTweetCard key={`eu-${tid}-${i}`} tweet={embeddedTweets[tid]} />);
        i++;
        continue;
      }
    }

    // Horizontal rule
    if (/^-{3,}$/.test(trimmed)) {
      blocks.push(
        <hr key={`hr-${i}`} className="my-8 border-zinc-200 dark:border-white/[0.08]" />,
      );
      i++;
      continue;
    }

    // Headings
    if (trimmed.startsWith('# ')) {
      blocks.push(
        <h2
          key={`h1-${i}`}
          className="mb-3 mt-10 bg-gradient-to-r from-zinc-900 to-zinc-600 bg-clip-text text-2xl font-bold tracking-tight text-transparent dark:from-white dark:to-zinc-400"
        >
          {renderInline(trimmed.slice(2))}
        </h2>,
      );
      i++;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h3
          key={`h2-${i}`}
          className="mb-2.5 mt-7 text-xl font-bold tracking-tight text-zinc-900 dark:text-white"
        >
          {renderInline(trimmed.slice(3))}
        </h3>,
      );
      i++;
      continue;
    }
    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h4
          key={`h3-${i}`}
          className="mb-2 mt-5 text-base font-semibold text-zinc-900 dark:text-zinc-100"
        >
          {renderInline(trimmed.slice(4))}
        </h4>,
      );
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="my-5 rounded-r-2xl border-l-2 border-indigo-500 bg-indigo-50/50 py-3 pl-5 pr-4 text-[15px] leading-7 text-zinc-700 dark:bg-indigo-500/10 dark:text-zinc-300"
        >
          {quoteLines.map((ql, idx) => (
            <p key={idx}>{renderInline(ql)}</p>
          ))}
        </blockquote>,
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-4 list-disc space-y-2 pl-5 marker:text-indigo-500">
          {listItems.map((li, idx) => (
            <li key={idx} className="leading-7 text-zinc-800 dark:text-zinc-200">
              {renderInline(li)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="my-4 list-decimal space-y-2 pl-5 marker:font-semibold marker:text-indigo-400"
        >
          {listItems.map((li, idx) => (
            <li key={idx} className="leading-7 text-zinc-800 dark:text-zinc-200">
              {renderInline(li)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Normal paragraph — if it contains a Markdown link to an X status tweet, render paragraph + rich embedded card right below it!
    const embeddedInPara: EmbeddedTweet[] = [];
    const linkRe = /https?:\/\/(?:www\.)?(?:x|twitter)\.com\/(?:i|[A-Za-z0-9_]{1,15})\/status\/(\d+)/gi;
    let lm;
    while ((lm = linkRe.exec(trimmed)) !== null) {
      const tid = lm[1];
      if (embeddedTweets?.[tid] && !renderedTweetIds.has(tid)) {
        renderedTweetIds.add(tid);
        embeddedInPara.push(embeddedTweets[tid]);
      }
    }

    blocks.push(
      <p key={`p-${i}`} className="my-4 text-[16px] leading-8 text-zinc-800 dark:text-zinc-200">
        {renderInline(trimmed)}
      </p>,
    );
    embeddedInPara.forEach((et, ei) => {
      blocks.push(<EmbeddedTweetCard key={`ep-${et.id}-${i}-${ei}`} tweet={et} />);
    });
    i++;
  }

  return <div className="max-w-none">{blocks}</div>;
}
