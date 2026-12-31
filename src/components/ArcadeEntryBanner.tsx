'use client';

import Link from 'next/link';
import { Gamepad2, Play, Rocket, Sparkles, Zap } from 'lucide-react';

export function ArcadeHeaderButton() {
  return (
    <Link
      href="/game"
      className="arcade-border-wrap group inline-flex h-9 shrink-0 rounded-xl shadow-[0_0_24px_rgba(56,189,248,0.35)] transition-transform duration-200 hover:scale-[1.04]"
      aria-label="进入 STAR VIPER 3D 雷电小游戏"
    >
      <span className="arcade-shimmer relative z-10 inline-flex items-center gap-1.5 overflow-hidden rounded-[10.5px] bg-[#070b1a] px-3 text-xs font-extrabold tracking-wide text-white">
        <Rocket className="h-3.5 w-3.5 text-cyan-300 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber-300" />
        <span className="bg-gradient-to-r from-cyan-300 via-indigo-200 to-fuchsia-300 bg-clip-text text-transparent">
          3D 雷电
        </span>
        <span className="h-1.5 w-1.5 animate-ping rounded-full bg-cyan-400" />
      </span>
    </Link>
  );
}

export function ArcadeEntryBanner() {
  return (
    <Link
      href="/game"
      className="arcade-border-wrap group mb-8 block rounded-3xl shadow-[0_0_50px_rgba(99,102,241,0.28)] transition-all duration-300 hover:scale-[1.006] hover:shadow-[0_0_68px_rgba(56,189,248,0.42)]"
    >
      <div className="relative z-10 overflow-hidden rounded-[22.5px] bg-[#060918] px-5 py-4 sm:px-7 sm:py-5">
        {/* Animated Starfield & Grid */}
        <div className="arcade-starfield pointer-events-none absolute inset-0 opacity-60" />
        <div className="arcade-scanline" />
        <div className="pointer-events-none absolute -left-20 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full bg-cyan-500/20 blur-3xl transition-opacity duration-300 group-hover:opacity-100" />
        <div className="pointer-events-none absolute -right-16 top-1/2 h-52 w-52 -translate-y-1/2 rounded-full bg-fuchsia-500/20 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {/* Animated Fighter Core Emblem */}
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/20 via-indigo-500/20 to-fuchsia-500/20 shadow-[0_0_30px_rgba(56,189,248,0.35)] sm:h-16 sm:w-16">
              <div className="arcade-thruster absolute -bottom-1 h-4 w-8 rounded-full bg-cyan-400/70 blur-md" />
              <div className="absolute inset-0 rounded-2xl border border-white/10" />
              <Rocket className="arcade-ship-float relative h-7 w-7 text-cyan-200 drop-shadow-[0_0_12px_rgba(56,189,248,0.95)] sm:h-8 sm:w-8" />
            </div>

            <div className="min-w-0">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.16em] text-cyan-300">
                  <Gamepad2 className="h-3 w-3" />
                  LIVE 3D ARCADE
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-500/15 px-2 py-0.5 text-[10px] font-bold text-fuchsia-300">
                  <Sparkles className="h-2.5 w-2.5" />
                  Three.js 实时渲染
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-2.5">
                <h2 className="bg-gradient-to-r from-white via-cyan-100 to-fuchsia-200 bg-clip-text text-xl font-black tracking-wide text-transparent sm:text-2xl">
                  STAR VIPER 3D · 雷电星际战机
                </h2>
                <span className="hidden items-center gap-1 text-xs font-medium text-cyan-200/80 md:inline-flex">
                  <Zap className="h-3 w-3 text-amber-300" />
                  看资讯累了？来一局无限弹幕肉鸽！
                </span>
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-zinc-400">
                <span>• 6 种敌机 & 巨型 Boss</span>
                <span>• 掉落护盾 / 核弹 / 升级</span>
                <span>• 三选一强化</span>
                <span>• PC / 触屏摇杆</span>
              </div>
            </div>
          </div>

          <div className="arcade-shimmer relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 px-5 py-3 text-sm font-black tracking-wider text-white shadow-[0_0_32px_rgba(99,102,241,0.55)] transition-all duration-200 group-hover:brightness-110 sm:px-6">
            <Play className="h-4 w-4 fill-current" />
            <span>立即出击</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
