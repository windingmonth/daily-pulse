'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Maximize2, Minimize2, Rocket } from 'lucide-react';

export default function GamePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      /* ignore browser fullscreen denial */
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#04050e] text-white"
    >
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 bg-[#070a18]/90 px-3 backdrop-blur-xl sm:px-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-zinc-200 transition hover:border-cyan-400/50 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>返回 Daily Pulse</span>
        </Link>

        <div className="flex items-center gap-2">
          <Rocket className="h-3.5 w-3.5 text-cyan-400" />
          <span className="text-xs font-black tracking-[0.14em] text-white">
            STAR VIPER <span className="text-cyan-400">3D</span>
          </span>
          <span className="hidden rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-300 sm:inline">
            无限波次 · 雷电
          </span>
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-zinc-200 transition hover:border-cyan-400/50 hover:text-white"
        >
          {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{isFullscreen ? '退出全屏' : '全屏'}</span>
        </button>
      </div>

      <iframe
        src="/raiden/index.html"
        title="STAR VIPER 3D - 雷电星际战机"
        allow="autoplay; fullscreen"
        className="w-full flex-1 border-0 bg-[#04050e]"
      />
    </div>
  );
}
