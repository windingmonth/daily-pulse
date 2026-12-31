'use client';

import { useState } from 'react';
import { Clapperboard, Cpu, MessageSquareText, Play } from 'lucide-react';
import type { DigestCategory } from '@/lib/types';

const FALLBACK_STYLES: Record<
  DigestCategory,
  { bg: string; label: string; glyph: string }
> = {
  tech: {
    bg: 'bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900',
    label: 'TECH · AI',
    glyph: 'AI',
  },
  entertainment: {
    bg: 'bg-gradient-to-br from-rose-950 via-pink-900 to-amber-900',
    label: 'CULTURE',
    glyph: '★',
  },
  x: {
    bg: 'bg-gradient-to-br from-zinc-950 via-zinc-900 to-slate-800',
    label: 'SOCIAL',
    glyph: '𝕏',
  },
  youtube: {
    bg: 'bg-gradient-to-br from-neutral-950 via-red-950 to-zinc-900',
    label: 'VIDEO',
    glyph: '▶',
  },
};

function FallbackIcon({ category }: { category: DigestCategory }) {
  const cls = 'h-7 w-7 text-white/80';
  if (category === 'tech') return <Cpu className={cls} />;
  if (category === 'entertainment') return <Clapperboard className={cls} />;
  if (category === 'x') return <MessageSquareText className={cls} />;
  return <Play className={cls} />;
}

export default function CoverImage({
  src,
  alt,
  category,
  className = '',
  compact = false,
}: {
  src?: string;
  alt: string;
  category: DigestCategory;
  className?: string;
  compact?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const style = FALLBACK_STYLES[category];

  if (!src || failed) {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden ${style.bg} ${className}`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.16),transparent_55%)]" />
        <div className="pointer-events-none absolute -bottom-6 -right-3 select-none font-serif text-8xl font-black tracking-tighter text-white/[0.06]">
          {style.glyph}
        </div>
        {compact ? (
          <FallbackIcon category={category} />
        ) : (
          <div className="relative z-10 flex flex-col items-center gap-2 text-center">
            <FallbackIcon category={category} />
            <span className="text-[10px] font-semibold tracking-[0.22em] text-white/65">
              {style.label}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
