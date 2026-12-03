"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Play, ChevronDown } from "lucide-react";
import { progressToFrameIndex } from "@/lib/domain/formatters";
import { getSceneFrameUrl, type SceneDefinition } from "@/lib/media/scenes";

interface ScrollSequenceStageProps {
  scene: SceneDefinition;
  variant: "hero" | "split-left" | "split-right";
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  nextSectionId?: string;
  priorityFrames?: boolean;
  children?: React.ReactNode;
}

const MAX_CACHED_FRAMES = 84;
const HEADER_HEIGHT = 72;

export function ScrollSequenceStage({
  scene,
  variant,
  ctaLabel,
  ctaHref,
  secondaryLabel,
  secondaryHref,
  nextSectionId,
  priorityFrames = false,
  children,
}: ScrollSequenceStageProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const cacheRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const loadingRef = useRef<Set<number>>(new Set());
  const posterImgRef = useRef<HTMLImageElement | null>(null);

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const lastDrawnFrameRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [isActiveInView, setIsActiveInView] = useState(priorityFrames);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [displayProgress, setDisplayProgress] = useState(0);
  const [displayFrame, setDisplayFrame] = useState(1);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Load poster image eagerly as crisp zero-flash fallback
  useEffect(() => {
    const img = new Image();
    img.decoding = "async";
    img.src = scene.poster;
    img.onload = () => {
      posterImgRef.current = img;
      drawBestAvailableFrame(displayFrame);
    };
    return () => {
      img.onload = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.poster]);

  // IntersectionObserver activates progressive frame loading near viewport
  useEffect(() => {
    if (priorityFrames || isActiveInView) return;
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsActiveInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "900px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [priorityFrames, isActiveInView]);

  const evictDistantFrames = (centerFrame: number) => {
    const cache = cacheRef.current;
    if (cache.size <= MAX_CACHED_FRAMES) return;
    const keys = Array.from(cache.keys()).sort(
      (a, b) => Math.abs(b - centerFrame) - Math.abs(a - centerFrame),
    );
    while (cache.size > MAX_CACHED_FRAMES && keys.length > 0) {
      const k = keys.shift()!;
      const img = cache.get(k);
      if (img) img.src = "";
      cache.delete(k);
    }
  };

  const requestFrame = (frameIndex: number, centerFrame: number) => {
    if (frameIndex < 1 || frameIndex > scene.frameCount) return;
    const cache = cacheRef.current;
    if (cache.has(frameIndex) || loadingRef.current.has(frameIndex)) return;

    loadingRef.current.add(frameIndex);
    const img = new Image();
    img.decoding = "async";
    img.src = getSceneFrameUrl(scene.id, frameIndex);
    img.onload = () => {
      loadingRef.current.delete(frameIndex);
      cache.set(frameIndex, img);
      evictDistantFrames(centerFrame);
      const currentTargetFrame = progressToFrameIndex(
        currentProgressRef.current,
        scene.frameCount,
      );
      if (Math.abs(currentTargetFrame - frameIndex) <= 2) {
        drawBestAvailableFrame(currentTargetFrame);
      }
    };
    img.onerror = () => {
      loadingRef.current.delete(frameIndex);
    };
  };

  const preloadWindowAround = (centerFrame: number, isSettled = true) => {
    if (!isActiveInView || reducedMotion) return;
    // Keyframes spaced evenly ensure instant scrubbing on jumps (0/25/50/75/100%)
    const keyframes = [1, 30, 60, 90, 120, 150, 180, 210, 240];
    for (const kf of keyframes) {
      if (kf <= scene.frameCount) requestFrame(kf, centerFrame);
    }
    requestFrame(centerFrame, centerFrame);
    const ahead = isSettled ? 12 : 4;
    const behind = isSettled ? 6 : 2;
    for (let offset = 1; offset <= ahead; offset++) {
      if (centerFrame + offset <= scene.frameCount) {
        requestFrame(centerFrame + offset, centerFrame);
      }
      if (offset <= behind && centerFrame - offset >= 1) {
        requestFrame(centerFrame - offset, centerFrame);
      }
    }
  };

  const drawBestAvailableFrame = (targetFrame: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const cache = cacheRef.current;
    let imgToDraw: HTMLImageElement | null = cache.get(targetFrame) ?? null;

    if (!imgToDraw) {
      let bestDist = Infinity;
      for (const [k, v] of cache.entries()) {
        const d = Math.abs(k - targetFrame);
        if (d < bestDist) {
          bestDist = d;
          imgToDraw = v;
        }
      }
    }
    if (!imgToDraw) {
      imgToDraw = posterImgRef.current;
    }
    if (!imgToDraw || !imgToDraw.complete || imgToDraw.naturalWidth === 0) {
      return;
    }

    const iw = imgToDraw.naturalWidth;
    const ih = imgToDraw.naturalHeight;
    const cw = canvas.width;
    const ch = canvas.height;
    const imgAspect = iw / ih;
    const canvasAspect = cw / ch;

    // Cover scaling on desktop hero; clean fit preserving focal center on all 16:9 stages
    let drawW = cw;
    let drawH = ch;
    let offsetX = 0;
    let offsetY = 0;

    if (imgAspect > canvasAspect) {
      drawH = ch;
      drawW = ch * imgAspect;
      offsetX = (cw - drawW) / 2;
    } else {
      drawW = cw;
      drawH = cw / imgAspect;
      offsetY = (ch - drawH) / 2;
    }

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(imgToDraw, offsetX, offsetY, drawW, drawH);
    lastDrawnFrameRef.current = targetFrame;
  };

  useEffect(() => {
    if (!isActiveInView || reducedMotion) return;
    // Load frame 1 immediately; defer sparse keyframes until browser idle or first scroll
    requestFrame(1, 1);
    drawBestAvailableFrame(displayFrame);

    let idleHandle: number | null = null;
    let timerHandle: ReturnType<typeof setTimeout> | null = null;
    const warmKeyframes = () => {
      for (const kf of [30, 60, 90, 120, 150, 180, 210, 240]) {
        if (kf <= scene.frameCount) requestFrame(kf, 1);
      }
    };

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleHandle = window.requestIdleCallback(warmKeyframes, { timeout: 2500 });
    } else {
      timerHandle = setTimeout(warmKeyframes, 1800);
    }

    return () => {
      if (idleHandle !== null && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleHandle);
      }
      if (timerHandle !== null) clearTimeout(timerHandle);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActiveInView, reducedMotion]);

  // Core scroll-to-progress and requestAnimationFrame loop
  useEffect(() => {
    if (reducedMotion) return;

    const updateTargetFromDom = () => {
      const section = sectionRef.current;
      const sticky = stickyRef.current;
      if (!section || !sticky) return;

      const rect = section.getBoundingClientRect();
      const travel = section.offsetHeight - sticky.offsetHeight;
      if (travel <= 0) {
        targetProgressRef.current = 0;
        return;
      }
      const scrolled = HEADER_HEIGHT - rect.top;
      targetProgressRef.current = Math.min(1, Math.max(0, scrolled / travel));
    };

    const tick = () => {
      updateTargetFromDom();
      const target = targetProgressRef.current;
      const current = currentProgressRef.current;
      const diff = target - current;

      const next =
        Math.abs(diff) < 0.002
          ? target
          : Math.abs(diff) > 0.25
            ? current + diff * 0.55
            : current + diff * 0.34;
      currentProgressRef.current = next;

      const frameIdx = progressToFrameIndex(next, scene.frameCount);
      const settled = Math.abs(target - next) < 0.015;
      if (
        frameIdx !== lastDrawnFrameRef.current ||
        Math.abs(next - displayProgress) > 0.003
      ) {
        setDisplayProgress(next);
        setDisplayFrame(frameIdx);
        preloadWindowAround(frameIdx, settled);
        drawBestAvailableFrame(frameIdx);
      }

      if (Math.abs(target - next) >= 0.0005) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    const kickLoop = () => {
      updateTargetFromDom();
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      kickLoop();
      drawBestAvailableFrame(
        progressToFrameIndex(currentProgressRef.current, scene.frameCount),
      );
    };

    kickLoop();
    window.addEventListener("scroll", kickLoop, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", kickLoop);
      window.removeEventListener("resize", onResize);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, scene.frameCount, isActiveInView]);

  // Accessible reduced-motion fallback
  if (reducedMotion) {
    return (
      <section
        ref={sectionRef}
        data-cinematic-scene={scene.id}
        data-scroll-progress="0.0000"
        data-frame-index="1"
        aria-label={scene.title}
        className="border-b border-[#113222]/10 bg-[#0B2822] text-[#F7F5EF]"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-[#C69A51]/30 bg-black shadow-2xl">
              <img
                src={scene.poster}
                alt={scene.alt}
                className="aspect-video w-full object-cover"
              />
            </div>
          </div>
          <div className="space-y-4 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFC186]">
              {scene.chapter} · {scene.label}
            </p>
            <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl">
              {scene.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#F7F5EF]/80 sm:text-base">
              {scene.description}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={ctaHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#C69A51] px-5 py-2.5 text-sm font-semibold text-[#0B2822]"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              {nextSectionId && (
                <a
                  href={`#${nextSectionId}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F5EF]/25 px-4 py-2.5 text-sm text-[#F7F5EF]"
                >
                  <span>Next Section</span>
                  <ChevronDown className="h-4 w-4" />
                </a>
              )}
            </div>
            {children}
          </div>
        </div>
      </section>
    );
  }

  // Hero Variant (Scene 01)
  if (variant === "hero") {
    return (
      <section
        ref={sectionRef}
        data-cinematic-scene={scene.id}
        data-scroll-progress={displayProgress.toFixed(4)}
        data-frame-index={String(displayFrame)}
        aria-label={scene.title}
        className="relative h-[225vh] bg-[#141615] lg:h-[260vh]"
      >
        <div
          ref={stickyRef}
          className="sticky top-[72px] flex h-[calc(100svh-72px)] w-full flex-col justify-between overflow-hidden bg-[#141615]"
        >
          {/* Desktop full-bleed stage; Mobile 16:9 framed stage so storefront logo & interior never crop */}
          <div className="relative w-full shrink-0 lg:absolute lg:inset-0 lg:h-full">
            <img
              src={scene.poster}
              alt={scene.alt}
              fetchPriority="high"
              decoding="async"
              className={`aspect-video w-full object-cover lg:aspect-auto lg:h-full lg:w-full ${
                displayFrame > 2 ? "opacity-0" : "opacity-100"
              } transition-opacity duration-200`}
            />
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 h-full w-full bg-transparent"
            />
          </div>

          {/* Overlay positioned safely at bottom-left on desktop, cleanly below 16:9 stage on mobile */}
          <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-4 pb-5 pt-4 sm:px-6 lg:justify-end lg:px-8 lg:pb-8">
            <div className="hero-glass-card max-w-3xl p-4 text-white backdrop-blur-[2px] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F4D99B] [text-shadow:0_1px_6px_rgba(0,0,0,0.85)]">
                  <Play className="h-3 w-3 fill-current" />
                  {scene.chapter} · {scene.subtitle}
                </span>
                <span className="text-[11px] font-medium text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,0.85)]">
                  Concept Portfolio Showcase
                </span>
              </div>

              <h1 className="mt-3 font-display text-2xl font-bold leading-tight text-white [text-shadow:0_2px_14px_rgba(0,0,0,0.9),0_1px_3px_rgba(0,0,0,0.95)] sm:text-4xl lg:text-[42px]">
                {scene.title}
              </h1>
              <p className="mt-2 hidden text-sm leading-relaxed text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.98),0_1px_3px_rgba(0,0,0,1)] sm:block">
                {scene.description}
              </p>

              <div className="mt-4">{children}</div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  href={ctaHref}
                  className="focus-ring inline-flex items-center gap-2 rounded-full bg-[#C69A51] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#081C16] shadow-md transition hover:bg-[#DFC186] sm:text-sm"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {secondaryLabel && secondaryHref && (
                  <Link
                    href={secondaryHref}
                    className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/35 bg-black/20 px-4 py-2.5 text-xs font-semibold text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.8)] transition hover:bg-white/15 sm:text-sm"
                  >
                    <span>{secondaryLabel}</span>
                  </Link>
                )}
                {nextSectionId && (
                  <a
                    href={`#${nextSectionId}`}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#F4D99B] [text-shadow:0_2px_10px_rgba(0,0,0,0.96),0_1px_3px_rgba(0,0,0,1)] hover:underline"
                  >
                    <span>Scroll Tour</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              {/* Clean chapter progress bar */}
              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full bg-[#C69A51] transition-[width] duration-75"
                  style={{ width: `${Math.max(4, displayProgress * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Split Zigzag Variants (Scene 02 & Scene 03)
  const isMediaFirst = variant === "split-left";

  return (
    <section
      ref={sectionRef}
      data-cinematic-scene={scene.id}
      data-scroll-progress={displayProgress.toFixed(4)}
      data-frame-index={String(displayFrame)}
      aria-label={scene.title}
      className="relative h-[220vh] bg-[#0B2822] text-[#F7F5EF] lg:h-[250vh]"
    >
      <div
        ref={stickyRef}
        className="sticky top-[72px] flex h-[calc(100svh-72px)] w-full items-start overflow-hidden pt-2 lg:items-center lg:pt-0"
      >
        <div className="mx-auto grid w-full max-w-7xl items-center gap-3.5 px-4 py-2 sm:gap-5 sm:px-6 sm:py-4 lg:grid-cols-12 lg:gap-10 lg:px-8">
          <div
            className={`lg:col-span-7 ${isMediaFirst ? "lg:order-1" : "lg:order-2"}`}
          >
            <div className="relative overflow-hidden rounded-2xl border border-[#C69A51]/35 bg-[#071812] shadow-2xl sm:rounded-3xl">
              <canvas
                ref={canvasRef}
                aria-label={scene.alt}
                className="aspect-video w-full"
              />
              <div className="absolute bottom-2.5 left-2.5 rounded-full bg-[#071812]/80 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#DFC186] backdrop-blur-sm">
                {scene.chapter} · {scene.label}
              </div>
            </div>
          </div>

          <div
            className={`space-y-2 sm:space-y-4 lg:col-span-5 ${
              isMediaFirst ? "lg:order-2" : "lg:order-1"
            }`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DFC186] sm:text-xs">
              {scene.chapter} · {scene.subtitle}
            </p>
            <h2 className="font-display text-2xl font-bold leading-tight text-white sm:text-4xl">
              {scene.title}
            </h2>
            <p className="text-xs leading-relaxed text-[#F7F5EF]/85 sm:text-base">
              {scene.description}
            </p>

            {/* Progress Scrub Indicator */}
            <div className="space-y-1 pt-0.5 sm:pt-1">
              <div className="flex items-center justify-between text-[11px] font-medium text-[#DFC186]/90">
                <span>Scroll Walkthrough</span>
                <span>{Math.round(displayProgress * 100)}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full bg-[#C69A51] transition-[width] duration-75"
                  style={{ width: `${Math.max(4, displayProgress * 100)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:gap-3 sm:pt-2">
              <Link
                href={ctaHref}
                className="focus-ring inline-flex items-center gap-2 rounded-full bg-[#C69A51] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#081C16] transition hover:bg-[#DFC186] sm:px-5 sm:py-2.5 sm:text-sm"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              {secondaryLabel && secondaryHref && (
                <Link
                  href={secondaryHref}
                  className="focus-ring inline-flex items-center gap-2 rounded-full border border-[#F7F5EF]/25 px-4 py-2 text-xs font-semibold text-[#F7F5EF] transition hover:bg-white/10 sm:py-2.5 sm:text-sm"
                >
                  <span>{secondaryLabel}</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
