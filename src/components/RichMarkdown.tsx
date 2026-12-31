'use client';

import type { ReactNode } from 'react';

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
    const code = tok.match(/^`([^`]+)`$/);
    if (code) {
      return (
        <code
          key={i}
          className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.9em] text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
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
          className="break-all text-sky-600 underline decoration-sky-300 underline-offset-2 hover:text-sky-700 dark:text-sky-400"
        >
          {tok}
        </a>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

export default function RichMarkdown({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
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
      i++; // skip closing fence
      blocks.push(
        <pre
          key={`code-${i}`}
          className="my-5 overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950 p-5 font-mono text-[13px] leading-relaxed text-zinc-100"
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
        <figure key={`img-${i}`} className="my-6 overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
          <img
            src={imgMatch[2]}
            alt={imgMatch[1] || '文章配图'}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="max-h-[75vh] w-full object-contain"
          />
          {imgMatch[1] && imgMatch[1] !== 'image' && (
            <figcaption className="px-4 py-2 text-center text-xs text-zinc-500">
              {imgMatch[1]}
            </figcaption>
          )}
        </figure>,
      );
      i++;
      continue;
    }

    // Horizontal rule
    if (/^-{3,}$/.test(trimmed)) {
      blocks.push(
        <hr key={`hr-${i}`} className="my-7 border-zinc-200 dark:border-zinc-800" />,
      );
      i++;
      continue;
    }

    // Headings
    if (trimmed.startsWith('# ')) {
      blocks.push(
        <h2
          key={`h1-${i}`}
          className="mt-9 mb-3 font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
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
          className="mt-7 mb-2.5 font-serif text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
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
          className="mt-5 mb-2 text-base font-bold text-zinc-900 dark:text-zinc-100"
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
          className="my-5 rounded-r-xl border-l-4 border-orange-500 bg-orange-50/50 py-3 pl-5 pr-4 text-[15px] italic leading-7 text-zinc-700 dark:bg-orange-950/20 dark:text-zinc-300"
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
        <ul key={`ul-${i}`} className="my-4 space-y-2 pl-5 list-disc marker:text-orange-500">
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
        <ol key={`ol-${i}`} className="my-4 space-y-2 pl-5 list-decimal marker:font-semibold marker:text-orange-600">
          {listItems.map((li, idx) => (
            <li key={idx} className="leading-7 text-zinc-800 dark:text-zinc-200">
              {renderInline(li)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Paragraph
    blocks.push(
      <p key={`p-${i}`} className="my-4 text-[16px] leading-8 text-zinc-800 dark:text-zinc-200">
        {renderInline(trimmed)}
      </p>,
    );
    i++;
  }

  return <div className="max-w-none">{blocks}</div>;
}
