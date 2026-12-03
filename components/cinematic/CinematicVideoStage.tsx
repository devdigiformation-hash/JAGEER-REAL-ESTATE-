"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { SceneDefinition } from "@/lib/media/scenes";

interface CinematicVideoStageProps {
  scene: SceneDefinition;
  variant: "hero" | "split-left" | "split-right";
  ctaLabel?: string;
  ctaHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  priority?: boolean;
}

type PlaybackState = "idle" | "playing" | "ended" | "paused" | "reduced-motion" | "error";

const ENTER_VISIBILITY_THRESHOLD = 0.35;
const EXIT_VISIBILITY_THRESHOLD = 0.08;

export function CinematicVideoStage({
  scene,
  variant,
  ctaLabel,
  ctaHref,
  secondaryLabel,
  secondaryHref,
  priority = false,
}: CinematicVideoStageProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const isActiveInViewRef = useRef(false);
  const hasEndedRef = useRef(false);
  const needsResetOnMetadataRef = useRef(false);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [shouldPreload, setShouldPreload] = useState(priority);
  const [videoError, setVideoError] = useState(false);
  const [playbackState, setPlaybackState] = useState<PlaybackState>("idle");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Ensure muted & inline properties are mirrored on DOM for iOS Safari / Chromium autoplay compatibility
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.loop = false;
  }, [reducedMotion, videoError]);

  // Preload deferred off-screen videos only as the visitor scrolls within range
  useEffect(() => {
    if (priority || shouldPreload || reducedMotion) return;
    const target = videoRef.current ?? sectionRef.current;
    if (!target) return;

    const prefetchObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldPreload(true);
          prefetchObserver.disconnect();
        }
      },
      { rootMargin: "450px 0px" },
    );

    prefetchObserver.observe(target);
    return () => prefetchObserver.disconnect();
  }, [priority, shouldPreload, reducedMotion]);

  // Visibility-driven automatic playback (independent of scrolling speed/direction)
  useEffect(() => {
    if (reducedMotion || videoError) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observeTarget = videoRef.current ?? sectionRef.current;
    const video = videoRef.current;
    if (!observeTarget || !video) return;

    let cancelled = false;

    const startFromBeginning = () => {
      if (cancelled) return;
      hasEndedRef.current = false;
      needsResetOnMetadataRef.current = false;
      video.defaultMuted = true;
      video.muted = true;
      video.playbackRate = 1;

      try {
        if (video.readyState >= 1) {
          if (Math.abs(video.currentTime) > 0.05) {
            video.currentTime = 0;
          }
        } else {
          needsResetOnMetadataRef.current = true;
        }
      } catch {
        // Ignore seek errors before metadata readiness
      }

      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (cancelled || !isActiveInViewRef.current) {
              video.pause();
              return;
            }
            setPlaybackState("playing");
          })
          .catch(() => {
            if (!cancelled) {
              setPlaybackState("paused");
            }
          });
      }
    };

    const pauseAndReset = () => {
      if (cancelled) return;
      video.pause();
      hasEndedRef.current = false;
      try {
        if (video.readyState >= 1) {
          video.currentTime = 0;
          needsResetOnMetadataRef.current = false;
        } else {
          needsResetOnMetadataRef.current = true;
        }
      } catch {
        needsResetOnMetadataRef.current = true;
      }
      setPlaybackState("paused");
    };

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        if (cancelled) return;
        for (const entry of entries) {
          const viewportHeight = Math.max(1, window.innerHeight || 900);
          const viewportCoverage = entry.intersectionRect.height / viewportHeight;
          const effectiveVisibility = Math.max(entry.intersectionRatio, viewportCoverage);

          if (!isActiveInViewRef.current) {
            if (entry.isIntersecting && effectiveVisibility >= ENTER_VISIBILITY_THRESHOLD) {
              isActiveInViewRef.current = true;
              setShouldPreload(true);
              startFromBeginning();
            }
          } else if (!entry.isIntersecting || effectiveVisibility < EXIT_VISIBILITY_THRESHOLD) {
            isActiveInViewRef.current = false;
            pauseAndReset();
          }
        }
      },
      { threshold: [0, 0.08, 0.2, 0.35, 0.5, 0.75] },
    );

    visibilityObserver.observe(observeTarget);
    return () => {
      cancelled = true;
      visibilityObserver.disconnect();
    };
  }, [reducedMotion, videoError]);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    if (needsResetOnMetadataRef.current) {
      needsResetOnMetadataRef.current = false;
      try {
        video.currentTime = 0;
      } catch {
        // Ignore if seek unsupported yet
      }
    }
  };

  const handleEnded = () => {
    hasEndedRef.current = true;
    setPlaybackState("ended");
  };

  const renderMedia = (className: string) => {
    if (reducedMotion || videoError) {
      return (
        <img
          src={scene.poster}
          alt={scene.alt}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className={className}
        />
      );
    }

    return (
      <video
        ref={videoRef}
        muted
        playsInline
        preload={shouldPreload ? "auto" : "none"}
        poster={scene.poster}
        aria-label={scene.alt}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onError={() => {
          setVideoError(true);
          setPlaybackState("error");
        }}
        className={className}
      >
        <source src={scene.video} type="video/mp4" />
      </video>
    );
  };

  const effectivePlaybackState: PlaybackState = reducedMotion
    ? "reduced-motion"
    : videoError
      ? "error"
      : playbackState;

  // Hero Variant (Scene 01): Unobstructed auto-playing hero stage with zero scroll trapping or text overlays
  if (variant === "hero") {
    return (
      <section
        ref={sectionRef}
        data-cinematic-scene={scene.id}
        data-playback-state={effectivePlaybackState}
        aria-label={scene.title}
        className="w-full overflow-hidden bg-[#141615]"
      >
        <div className="w-full">
          {renderMedia(
            "aspect-video w-full object-cover lg:aspect-auto lg:h-[min(calc(100svh-72px),920px)] lg:w-full",
          )}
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
      data-playback-state={effectivePlaybackState}
      aria-label={scene.title}
      className="border-b border-[#113222]/10 bg-[#0B2822] py-12 text-[#F7F5EF] sm:py-16 lg:py-20"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-6 px-4 sm:gap-8 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div
          className={`lg:col-span-7 ${isMediaFirst ? "lg:order-1" : "lg:order-2"}`}
        >
          <div className="overflow-hidden rounded-2xl border border-[#C69A51]/35 bg-[#071812] shadow-2xl sm:rounded-3xl">
            {renderMedia("aspect-video w-full object-cover")}
          </div>
        </div>

        <div
          className={`space-y-3 sm:space-y-4 lg:col-span-5 ${
            isMediaFirst ? "lg:order-2" : "lg:order-1"
          }`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DFC186] sm:text-xs">
            {scene.chapter} · {scene.subtitle}
          </p>
          <h2 className="font-display text-2xl font-bold leading-tight text-white sm:text-4xl">
            {scene.title}
          </h2>
          <p className="text-sm leading-relaxed text-[#F7F5EF]/85 sm:text-base">
            {scene.description}
          </p>

          {(ctaLabel || secondaryLabel) && (
            <div className="flex flex-wrap items-center gap-2.5 pt-2 sm:gap-3">
              {ctaLabel && ctaHref && (
                <Link
                  href={ctaHref}
                  className="focus-ring inline-flex items-center gap-2 rounded-full bg-[#C69A51] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#081C16] transition hover:bg-[#DFC186] sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              {secondaryLabel && secondaryHref && (
                <Link
                  href={secondaryHref}
                  className="focus-ring inline-flex items-center gap-2 rounded-full border border-[#F7F5EF]/25 px-4 py-2 text-xs font-semibold text-[#F7F5EF] transition hover:bg-white/10 sm:py-2.5 sm:text-sm"
                >
                  <span>{secondaryLabel}</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
